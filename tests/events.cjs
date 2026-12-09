'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {prepareSides}=require('./helpers.cjs');
const src=['estate.js','menu.js','events.js','specials.js','alley.js','inn.js','pottery.js','ferry.js','game.js'].map(f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8')).join('\n');
const js=new vm.Script(src);
function machine(seed){
  let raw=seed&&JSON.stringify(seed),game;
  function boot(){
    const window={localStorage:{getItem:()=>raw,setItem:(_k,v)=>{raw=v}}};
    js.runInNewContext({window});game=window.NoodleGame;
  }
  boot();
  const get=()=>JSON.parse(JSON.stringify(game.get()));
  const act=(name,value)=>{
    const res=game.act(name,value);assert.ok(res.ok,name+' '+res.message);return res.state;
  };
  function cook(options={}){
    if(get().phase==='order')act('accept');
    const s=get(),p=s.preference;
    for(let i=0;i<(options.cuts??4);i++)act('cut',p.width);
    const afterDrop=act('drop').preference;
    act('heat',p.heat);
    for(let sec=afterDrop.idealDose/game.heatRate(p.heat);sec>.001;sec-=Math.min(5,sec))act('boil',Math.min(sec,5));
    act('lift');act('season',{salt:2,stock:65,oil:p.oil});
    prepareSides(act,get());
    const before=get();
    act('serve');const after=get(),bonus=after.receipt.event?.reward||0;
    assert.equal(after.coins-before.coins,after.receipt.total+bonus);
    assert.equal(after.earnedToday-before.earnedToday,after.receipt.total);
    assert.equal(after.events.bonusToday-before.events.bonusToday,bonus);
    return after;
  }
  function next(){
    act('next');
    if(get().phase==='summary'){
      act('nextDay');if(get().phase==='ending')act('continue');
      assert.equal(get().events.bonusToday,0);
    }
  }
  function reload(){const old=get();boot();assert.deepEqual(get(),old)}
  function deny(name){const old=raw;assert.equal(game.act(name).ok,false);assert.equal(raw,old)}
  return {act,next,cook,get,reload,deny,save:()=>JSON.parse(raw)};
}
const first=machine();
assert.equal(first.get().events.current.id,'postcard');assert.equal(first.get().events.current.deadlineTable,2);
first.act('recommend',{kind:'topping',id:'tofu'});first.act('accept');
const locked=first.get().order;first.act('eventAccept');first.deny('eventAccept');first.deny('eventDecline');
assert.deepEqual(first.get().order,locked);first.reload();assert.equal(first.get().events.current.remaining,2);
const miss=first.cook();assert.equal(miss.receipt.event.advanced,false);assert.equal(miss.receipt.event.remaining,1);
first.deny('serve');first.reload();first.next();assert.equal(first.get().order.topping.id,'tomato');
const got=first.cook();assert.equal(got.receipt.event.reward,12);assert.equal(got.receipt.event.souvenir,'巷口开张邮票');
assert.equal(got.events.current.status,'completed');assert.equal(got.events.current.remaining,0);
assert.equal(got.events.history[0].endDay,1);assert.equal(got.events.souvenirs[0].id,'postcard');first.reload();
first.next();assert.equal(first.get().order.topping.id,'tofu');assert.equal(first.get().events.history.length,1);

const ignored=machine();ignored.cook();assert.equal(ignored.get().events.current.status,'offered');ignored.next();ignored.cook();
assert.equal(ignored.get().events.current.status,'expired');assert.equal(ignored.get().events.history.length,1);ignored.reload();
const declined=machine();declined.act('eventDecline');declined.deny('eventDecline');assert.equal(declined.get().events.history[0].status,'declined');
declined.cook();assert.equal(declined.get().coins,declined.get().receipt.total);declined.reload();

const oldSave=machine();oldSave.act('accept');const old=oldSave.save();delete old.eventLedger;
const migrated=machine(old);assert.deepEqual(migrated.get().order,oldSave.get().order);assert.equal(migrated.get().events.current,null);
migrated.cook();migrated.next();assert.equal(migrated.get().events.current.status,'offered');

const cycle=machine(),completed=new Set();let duplicate=false,firstCinema=false,failed=false,late=false,prevId=null,lastFinished=-20;
for(let i=0;i<135;i++){
  const state=cycle.get(),q=state.events.current;
  if(q.status==='offered'){
    assert.ok(i-lastFinished>=2,'no quiet tables');
    assert.notEqual(q.id,prevId);prevId=q.id;
    if(q.id==='raincoat')assert.equal(state.weather.id,'rain');
    cycle.act('eventAccept');
    if(q.id==='cinema')firstCinema=true;
  }
  const before=cycle.get().events.current;
  const challenge=before.status==='active';
  if(challenge&&before.deadlineDay>state.day)late=true;
  const served=cycle.cook({cuts:challenge&&before.id==='radio'&&!failed?3:4});
  const receipt=served.receipt,event=receipt.event;
  if(challenge){
    assert.ok(event);
    if(event.status==='completed'){
      assert.equal(event.reward,before.reward);
      if(completed.has(event.id)&&before.souvenir){
        assert.equal(event.souvenir,null);duplicate=true;
      }
      else assert.equal(event.souvenir,before.souvenir);
      completed.add(event.id);lastFinished=i;
    }else if(event.status==='expired'){assert.equal(event.id,'radio');failed=true;lastFinished=i}
    else if(event.id==='cinema'){
      assert.ok(event.advanced);assert.equal(event.progress,1);assert.equal(receipt.toppingId,'tofu');
    }
  }else assert.equal(event,undefined);
  if(i%4===0)cycle.reload();
  cycle.next();
  if(completed.size===6&&duplicate&&failed&&late&&firstCinema)break;
}
assert.equal(completed.size,6);assert.ok(duplicate&&failed&&late&&firstCinema);
assert.equal(cycle.get().events.souvenirs.length,4);
console.log('Six recurring neighborhood storylines passed; verified all objectives, two-table staged handoff, weather, calendar deadlines, mid-cook consent, expiry, history, migration, separate bonus accounting and one-time mementos.');
