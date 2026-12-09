const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {prepareSides}=require('./helpers.cjs');
const gamePath = path.join(__dirname, '../src/game.js');
const text = ['estate.js','menu.js','events.js','specials.js','alley.js','inn.js','pottery.js','ferry.js','game.js'].map(f=>fs.readFileSync(path.join(path.dirname(gamePath),f),'utf8')).join('\n');
const key = 'xiangkou.noodle-house.v1';
const json = x => JSON.parse(JSON.stringify(x));
const nearly = (a,b,eps=.1) => assert.ok(Math.abs(a-b)<=eps, `${a} differs from ${b}`);

function machine(seed, blocked=false) {
  let data = seed ? JSON.stringify(seed) : null;
  const storage = {
    getItem: () => { if(blocked) throw Error('storage unavailable'); return data; },
    setItem: (_key,value) => { if(blocked) throw Error('storage unavailable'); data=value; }
  };
  let game;
  const boot = () => {
    const context = {window:{localStorage:storage}};
    vm.runInNewContext(text, context, {filename:gamePath});
    game = context.window.NoodleGame;
  };
  boot();
  return {
    get game(){return game}, state:()=>json(game.get()), boot,
    ok(action,arg){const result=game.act(action,arg);assert.equal(result.ok,true,`${action}(${JSON.stringify(arg)}) rejected: ${result.message}`);return json(result.state);},
    no(action,arg){const before=json(game.get());assert.equal(game.act(action,arg).ok,false,`${action} unexpectedly allowed`);assert.deepEqual(json(game.get()),before);},
    saved:()=>JSON.parse(data||'null'),
    checkReload(){const before=json(game.get());boot();assert.deepEqual(json(game.get()),before);}
  };
}
const legacy = (phase='order', overrides={}) => ({
  version:1,day:2,phase,step:phase==='cooking'?2:0,servedToday:phase==='served'?1:0,
  coins:46,earnedToday:phase==='served'?18:0,totalServed:phase==='served'?4:3,
  lastReward:phase==='served'?18:0,upgrades:['lamp'],lampLit:true,extraSoup:false,
  completed:false,seatedOrder:false,eggOrder:false,
  album:[{id:'open',day:1,title:'第一次开门',text:'第一天的门帘',upgrades:[],lampLit:false}],...overrides
});
function simmer(m,seconds){
  for(let left=seconds;left>.00001;left-=Math.min(1,left))m.ok('boil',Math.min(1,left));
}
function cook(m,variant='ideal'){
  if(m.state().phase==='order')m.ok('accept');
  let s=m.state();
  const altWidth=s.preference.width>2.5?.8:5;
  const altHeat=s.preference.heat>=3?1:5;
  if(s.kitchen.stage==='cut'){
    for(let i=s.kitchen.cuts.length;i<4;i++)m.ok('cut',['width','bad'].includes(variant)?altWidth:s.preference.width);
    m.ok('drop');s=m.state();
  }
  if(s.kitchen.stage==='boil'){
    const heat=['heat','bad'].includes(variant)?altHeat:s.preference.heat;
    m.ok('heat',heat);
    simmer(m,['raw','bad'].includes(variant)?1.1:variant==='over'?s.preference.idealDose/m.game.heatRate(heat)*2.8:Math.max(1,(s.preference.idealDose-s.kitchen.dose)/m.game.heatRate(heat)));
    m.ok('lift');s=m.state();
  }
  const {salt,oil,stock}=s.preference;
  m.ok('season',{
    salt:['salt','bad'].includes(variant)?(salt>=3?0:6):salt,
    oil:['oil','bad'].includes(variant)?(oil>=5?0:10):oil,
    stock:['stock','bad'].includes(variant)?(stock>=50?0:100):stock
  });
  prepareSides(m.ok,s);
  return m.ok('serve');
}
function main(){
  const original=machine();
  original.no('serve');original.ok('accept');original.no('drop');original.no('serve');
  original.ok('cut',1);original.ok('cut',2);original.ok('cut',4);
  original.checkReload();original.ok('uncut');
  assert.deepEqual(original.state().kitchen.cuts,[1,2]);
  original.ok('cut',3);original.ok('drop');original.no('serve');
  let d=original.ok('heat',1).kitchen.dose;
  simmer(original,2);const slow=original.state().kitchen.dose-d;
  d=original.ok('heat',5).kitchen.dose;simmer(original,2);const fast=original.state().kitchen.dose-d;
  assert.ok(fast>slow,'higher flame must cook quicker');
  nearly(original.state().kitchen.elapsed,4);
  original.checkReload();original.ok('lift');
  original.ok('season',{salt:4.5,oil:2,stock:65});original.checkReload();
  original.no('serve');prepareSides(original.ok,original.state());
  const scored=original.ok('serve');assert.equal(scored.phase,'served');
  const restored=machine(original.saved());assert.deepEqual(restored.state(),scored);
  original.no('serve');assert.equal(scored.earnedToday,scored.receipt.total);
  assert.equal(scored.coins,scored.receipt.total);
  original.ok('next');assert.equal(original.state().servedToday,1);
  original.ok('accept');assert.equal(original.state().kitchen.cuts.length,0);
  const results={};
  for(const variant of ['ideal','width','raw','over','heat','salt','oil','stock','bad']){
    const m=machine();const s=cook(m,variant),b=s.receipt;
    for(const key of ['width','elapsed','dose','heat','salt','oil','stock','texture','cutCount'])assert.ok(Object.hasOwn(b.recipe,key),key+' missing from receipt');
    assert.equal(b.total,b.base+b.tip-b.discount);assert.equal(s.lastReward,b.total);
    assert.ok(b.comment.length);assert.ok(b.total>=0);assert.equal(s.receipts[0].guestId,'post');m.checkReload();
    results[variant]={kind:b.kind,score:b.score,payment:b.total,tip:b.tip,discount:b.discount,comment:b.comment};
  }
  assert.equal(results.ideal.kind,'tip');assert.ok(results.ideal.tip>0);assert.ok(results.ideal.payment>=15);
  assert.equal(results.bad.kind,'complaint');assert.ok(results.bad.discount>0);
  assert.ok(results.bad.payment>0);assert.notEqual(results.ideal.comment,results.bad.comment);
  for(const variant of ['width','raw','over','heat','salt','oil','stock'])assert.ok(results.ideal.score>results[variant].score,'No score impact from '+variant);
  const sameBowl=[];
  for(let order=0;order<3;order++){
    const m=machine(legacy('order',{day:1,servedToday:order,totalServed:order}));
    m.ok('accept');for(let i=0;i<3;i++)m.ok('cut',2.5);m.ok('drop');m.ok('heat',3);
    simmer(m,10.2);m.ok('lift');m.ok('season',{salt:2,oil:3,stock:50});
    prepareSides(m.ok,m.state());
    const r=m.ok('serve').receipt;sameBowl.push({guest:r.guestName,texture:r.recipe.texture,score:r.lines[0].score});
  }
  assert.equal(new Set(sameBowl.map(b=>b.texture)).size,1,'same production parameters yield different physical texture per guest: '+JSON.stringify(sameBowl));
  assert.ok(new Set(sameBowl.map(b=>b.score)).size>1,'guest preference had no effect');
  let old;
  for(const phase of ['order','cooking','served','summary','ending']){
    const overrides=phase==='summary'?{servedToday:3,totalServed:6}:phase==='ending'?{day:7,servedToday:3,totalServed:21,completed:true}:{};
    old=machine(legacy(phase,overrides));assert.equal(old.state().phase,phase);
    assert.deepEqual(old.state().upgrades,['lamp']);assert.equal(old.state().coins,46);
    if(phase==='cooking'){assert.equal(cook(old).phase,'served');old.checkReload();}
    if(phase==='served')assert.equal(old.ok('next').phase,'order');
    if(phase==='summary')assert.equal(old.ok('nextDay').day,3);
    if(phase==='ending')assert.equal(old.ok('continue').day,8);
  }
  const week=machine();
  const kinds=new Set(),days=[];
  for(let day=1;day<=7;day++){
    for(let meal=0;meal<3;meal++){
      const pre=week.state();
      const variant=meal===0?'ideal':meal===1?'salt':'bad';
      if(day===3){week.ok('accept');week.ok('soup');}
      const s=cook(week,variant);kinds.add(s.receipt.kind);
      assert.equal(s.coins,pre.coins+s.receipt.total);
      assert.equal(s.servedToday,meal+1);assert.equal(s.totalServed,(day-1)*3+meal+1);
      week.no('serve');week.checkReload();
      if(day===1&&meal===0){week.ok('buy','lamp');week.ok('light');}
      if(day===4&&meal===0)week.ok('buy','table');
      week.ok('next');
    }
    assert.equal(week.state().phase,'summary');week.checkReload();
    days.push(week.state().earnedToday);week.ok('nextDay');
  }
  const ending=week.state();
  assert.equal(ending.phase,'ending');assert.equal(ending.totalServed,21);
  assert.ok(ending.album.some(m=>m.id==='window-seat'));
  assert.ok(ending.album.some(m=>m.id==='rain-soup'));
  assert.ok(ending.album.some(m=>m.id==='first-week'));
  assert.equal(ending.receipts.length,6);assert.ok(ending.receipts[0].day>=ending.receipts[5].day);
  week.checkReload();assert.equal(week.ok('continue').day,8);
  const denied=machine(null,true);assert.equal(cook(denied).phase,'served');
  assert.equal(denied.state().storageOK,false);
  console.log(JSON.stringify({tested:'kitchen, replay, reload, v1 migration, cash, tips, complaints, six individual controls, seven-day ending and continue',results,days,kinds:Array.from(kinds)},null,2));
}
main();
