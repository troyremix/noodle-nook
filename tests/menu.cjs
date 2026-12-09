'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {prepareWok,prepareBar,prepareSides}=require('./helpers.cjs');
const js=['estate.js','menu.js','events.js','specials.js','alley.js','inn.js','pottery.js','ferry.js','game.js'].map(file=>fs.readFileSync(path.join(__dirname,'..','src',file),'utf8')).join('\n');
const plain=value=>JSON.parse(JSON.stringify(value));

function machine(seed) {
  let raw=seed?JSON.stringify(seed):null;
  let game;
  const boot=()=>{
    const context={window:{localStorage:{getItem:()=>raw,setItem:(_k,v)=>raw=v}}};
    vm.runInNewContext(js,context);
    game=context.window.NoodleGame;
  };
  boot();
  const state=()=>plain(game.get());
  const ok=(name,input)=>{
    const r=game.act(name,input);assert.ok(r.ok,name+' — '+r.message);return plain(r.state);
  };
  const deny=(name,input)=>{
    const before=state(),beforeRaw=raw;
    assert.equal(game.act(name,input).ok,false,name+' should reject');
    assert.deepEqual(state(),before);assert.equal(raw,beforeRaw);
  };
  const reload=()=>{const before=state();boot();assert.deepEqual(state(),before);};
  return {state,ok,deny,reload,snapshot:()=>JSON.parse(raw),heatRate:h=>game.heatRate(h)};
}
function noodles(m) {
  const p=m.state().preference;
  for(let i=0;i<3;i++)m.ok('cut',p.width);
  const k=m.ok('drop').preference;
  m.ok('heat',k.heat);
  for(let sec=k.idealDose/m.heatRate(k.heat);sec>.0001;sec-=Math.min(sec,5))m.ok('boil',Math.min(sec,5));
  m.ok('lift');m.ok('season',k);
}
const first=machine(),q=first.state().order;
assert.equal(q.topping.id,'tomato');assert.equal(q.drink.id,'citrus');assert.equal(q.total,31);
first.deny('wokAdd','egg');first.deny('barFinish');first.deny('recommend',{kind:'drink',id:'rum'});
first.ok('recommend',{kind:'topping',id:'pork'});first.ok('recommend',{kind:'drink',id:'spritz'});
assert.equal(first.state().order.topping.id,'pork');assert.equal(first.state().order.drink.id,'citrus');
first.ok('recommend',{kind:'topping',id:null});
first.ok('accept');first.ok('recommend',{kind:'drink',id:'plum'});first.ok('recommend',{kind:'topping',id:'tofu'});
assert.deepEqual(first.state().order,q);first.reload();
first.deny('wokAdd','tofu');first.deny('wokTick',1);first.deny('wokFinish');
first.deny('wokHeat',7);first.deny('barPour',{id:'whisky',ml:5});first.deny('barMix');
first.deny('barFinish');first.deny('barIce',6);
first.ok('wokAdd','egg');first.deny('wokAdd','egg');first.ok('wokTick',1.25);first.ok('wokToss');
first.ok('barPour',{id:'soda',ml:200});first.deny('barPour',{id:'kumquat',ml:5});
first.ok('barPour',{id:'soda',ml:-45});first.ok('barPour',{id:'kumquat',ml:25});
first.ok('barIce',2);first.ok('barMix');first.reload();
assert.equal(first.state().wok.elapsed,1.25);assert.equal(first.state().bar.volumes.soda,155);
noodles(first);first.deny('serve');
first.ok('wokReset');first.ok('barReset');prepareWok(first.ok,q.topping);first.deny('serve');
first.deny('wokReset');first.deny('wokTick',1);prepareBar(first.ok,q.drink);first.deny('barReset');
first.reload();
const sold=first.ok('serve'),b=sold.receipt;
assert.equal(b.lines.length,3);assert.equal(b.toppingId,'tomato');assert.equal(b.drinkId,'citrus');
assert.equal(b.recipe.topping.tosses,3);assert.equal(b.recipe.drink.volumes.kumquat,30);
assert.ok(b.lines.every(l=>l.grade==='tip'&&l.score===100));
for(const column of ['base','total','tip','discount'])assert.equal(b[column],b.lines.reduce((s,l)=>s+l[column],0));
assert.equal(b.base,31);assert.equal(sold.coins,b.total);assert.equal(sold.earnedToday,b.total);
assert.deepEqual(b.lines.map(l=>l.firstMastery),[undefined,true,true]);
first.deny('serve');first.deny('barFinish');first.reload();
const next=first.ok('next');assert.equal(next.order.topping.id,'tofu');assert.equal(next.order.drink.id,'plum');

// Replay a funded-customer day through the original migration path. Older kitchen
// orders stay plain and can be completed, with all new sides available next order.
const baseline=machine();baseline.ok('accept');noodles(baseline);
const old=baseline.snapshot();
for(const key of ['menuTicket','recommendations','wok','bar'])delete old[key];
const migrant=machine(old);assert.equal(migrant.state().order.topping,null);assert.equal(migrant.state().order.drink,null);
const plainSale=migrant.ok('serve');assert.equal(plainSale.receipt.lines.length,1);
const priorReceipt=migrant.snapshot();
for(const r of [priorReceipt.receipt,...priorReceipt.receipts]) {
  delete r.lines;delete r.toppingId;delete r.drinkId;
}
const historical=machine(priorReceipt);
assert.equal(historical.state().receipt.total,plainSale.receipt.total);
assert.equal(historical.state().receipt.lines,undefined);
assert.equal(historical.ok('next').order.drink.id,'highball');

const bad=machine();bad.ok('accept');
bad.ok('wokHeat',1);bad.ok('wokAdd','tomato');bad.ok('wokAdd','egg');bad.ok('wokTick',1);
bad.ok('wokFinish');bad.ok('barPour',{id:'kumquat',ml:5});bad.ok('barFinish');noodles(bad);
const poor=bad.ok('serve').receipt,sideLines=poor.lines.slice(1);
assert.ok(sideLines.every(l=>l.grade==='complaint'&&l.total>0&&l.discount>0));
assert.equal(poor.kind,'complaint');assert.ok(poor.total>0&&poor.total<b.total);
assert.ok(!bad.state().album.some(e=>e.id.startsWith('mastery-')));
assert.equal(bad.state().coins,poor.total);bad.deny('serve');

function wokScore(change) {
  const m=machine(),r=m.ok('accept').order.topping;
  if(change==='heat')r.heat=1;
  if(change==='order')r.ingredients.reverse();
  if(change==='timing')r.secondAt=.85;
  if(change==='toss')r.tosses=1;
  if(change==='doneness')r.targetDose*=.65;
  prepareWok(m.ok,r);
  return m.state().wok.result.score;
}
for(const key of ['heat','order','timing','toss','doneness'])assert.ok(wokScore(key)<100,key+' had no effect');
function drinkScore(change) {
  const m=machine(),r=m.ok('accept').order.drink;
  if(change==='ratio'){
    r.components[0].ml-=15;r.components[2].ml+=15;
  }
  if(change==='ice')r.ice=0;
  if(change==='mix')r.mix=0;
  prepareBar(m.ok,r);
  return m.state().bar.result.score;
}
for(const key of ['ratio','ice','mix'])assert.ok(drinkScore(key)<100,key+' had no effect');

const damaged=bad.snapshot();
damaged.receipt.lines={};damaged.receipts[0].recipe.topping={};
const repaired=machine(damaged).state();
assert.equal(repaired.receipt.total,poor.total);assert.equal(repaired.receipt.lines,undefined);
assert.equal(repaired.receipts[0].recipe.topping,undefined);

const week=machine(),marks=new Set(),toppings=new Set(),drinks=new Set();
let drinkless=0,upgradeGain=false;
for(let day=1;day<=7;day++){
  for(let guest=0;guest<3;guest++){
    const before=week.state();
    if (day===1 && guest===1){
      week.ok('recommend',{kind:'drink',id:'spritz'});assert.equal(week.state().order.drink.id,'spritz');
      week.ok('recommend',{kind:'drink',id:null});assert.equal(week.state().order.drink.id,'highball');
    }
    if(day===1 && guest===2) {
      week.ok('recommend',{kind:'drink',id:'spritz'});assert.equal(week.state().order.drink.alcohol,false);
      week.ok('recommend',{kind:'drink',id:null});
    }
    const s=week.ok('accept'),menu=s.order;
    if (menu.drink?.alcohol)assert.equal(s.guest.adult,true);
    if (menu.drink)drinks.add(menu.drink.id);else drinkless++;
    toppings.add(menu.topping.id);prepareSides(week.ok,s);noodles(week);
    const r=week.ok('serve').receipt;
    if(!menu.drink)assert.equal(r.lines.length,2);
    for(const line of r.lines.slice(1)){
      const mark='mastery-'+line.kind+'-'+line.id;
      assert.equal(!!line.firstMastery,!marks.has(mark));marks.add(mark);
      assert.equal(line.score,100);
    }
    assert.equal(week.state().coins,before.coins+r.total);
    if(day===1 && guest===1){
      const coins=week.state().coins;assert.ok(coins>=65);
      assert.equal(week.ok('buy','stove').coins,coins-65);
    }
    if(day===1 && guest===2)upgradeGain=r.recipe.egg&&r.lines[0].base===20;
    week.ok('next');
  }
  week.ok('nextDay');
}
assert.ok(upgradeGain);assert.ok(drinkless>0);assert.equal(marks.size,8);
assert.equal(week.state().album.filter(e=>e.id.startsWith('mastery-')).length,8);
assert.equal(toppings.size,4);assert.equal(drinks.size,4);assert.equal(week.state().phase,'ending');
week.reload();assert.equal(week.ok('continue').day,8);
console.log('Passed kitchen, menu recommendations, migration, station controls, receipts, all eight mastery stamps, seven days and continued play.');
