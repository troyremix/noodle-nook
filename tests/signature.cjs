'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {prepareBar,prepareSides} = require('./helpers.cjs');
const files = ['estate','menu','events','specials','alley','inn','pottery','ferry','game'];
const source = files.map(name=>fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8')).join('\n');
const program = new vm.Script(source);
const plain = value => JSON.parse(JSON.stringify(value));
function machine(seed) {
  let raw=seed?JSON.stringify(seed):null,game;
  function reload() {
    const window={localStorage:{getItem:()=>raw,setItem:(_key,v)=>{raw=v}}};
    program.runInNewContext({window});game=window.NoodleGame;
  }
  reload();
  const get=()=>plain(game.get());
  const act=(name,value)=>{
    const result=game.act(name,value);assert.ok(result.ok,name+' '+result.message);return result.state;
  };
  const reject=(name,value)=>{const before=raw;assert.equal(game.act(name,value).ok,false);assert.equal(raw,before)};
  function tick(name,duration) {
    for(let left=duration;left>.0001;left-=Math.min(5,left))act(name,Math.min(5,left));
  }
  function bowl(custom=false,near=false) {
    if(get().phase==='order')act('accept');
    const s=get(),card=s.houseSpecials.cards.find(c=>c.id===s.signatureOrderId),r=card?.recipe;
    const width=custom?4.8:r?r.width+(near?-.2:0):s.preference.width;
    for(let i=0;i<4;i++)act('cut',width);
    const target=act('drop').preference;
    if(custom){act('heat',2);tick('boil',5);act('heat',4);tick('boil',8)}
    else if(r?.heatSeconds){r.heatSeconds.forEach((time,i)=>{if(time){act('heat',i+1);tick('boil',time+(near?.1:0))}})}
    else{const heat=Math.round(target.heat);act('heat',heat);tick('boil',target.idealDose/game.heatRate(heat))}
    act('lift');
    act('season',custom?{salt:4,oil:7,stock:85}:{salt:target.salt,oil:target.oil,stock:target.stock-(near?5:0)});
    if(custom) {
      act('wokHeat',4);act('wokAdd','tomato');tick('wokTick',1.5);
      act('wokAdd','egg');act('wokToss');tick('wokTick',3.5);act('wokFinish');
      if(s.order.drink)prepareBar(act,s.order.drink);
    }else prepareSides(act,get());
    return plain(act('serve').receipt);
  }
  function next() {
    act('next');
    if(get().phase==='summary'){act('nextDay');if(get().phase==='ending')act('continue')}
    return get();
  }
  return {get,act,reject,bowl,next,reload,raw:()=>JSON.parse(raw)};
}

const m=machine();
const first=m.bowl(true);
const oldSave=m.raw();
delete oldSave.houseSpecials;delete oldSave.signatureOrderId;
delete oldSave.receipts[0].saleNumber;delete oldSave.receipts[0].recipe.heatSeconds;
delete oldSave.receipts[0].recipe.topping.secondAt;
const legacy=machine(oldSave);
assert.equal(legacy.get().totalServed,1);
const migrated=legacy.act('writeSpecial',{index:0,name:'老小票上的面'});
assert.equal(migrated.houseSpecials.cards[0].recipe.topping.id,'tomato');
assert.equal(migrated.coins,m.get().coins);

for(const name of ['  ','一二三四五六七八九十一二三'])m.reject('writeSpecial',{index:0,name});
const name='雨巷番茄面';
const posted=m.act('writeSpecial',{index:0,name});
const id=posted.houseSpecials.activeId,recipe=plain(posted.houseSpecials.cards[0].recipe);
assert.equal(posted.streetBoard.name,name);assert.equal(recipe.width,first.recipe.width);
assert.deepEqual(recipe.heatSeconds,[0,5,0,8,0]);assert.equal(recipe.heat,3.2);
assert.deepEqual(recipe.topping.ingredients,['tomato','egg']);assert.equal(recipe.topping.tosses,1);
assert.equal(recipe.salt,4);assert.equal(recipe.stock,85);assert.equal(recipe.oil,7);assert.equal(recipe.elapsed,13);
m.act('writeSpecial',{index:0,name});assert.equal(m.get().houseSpecials.cards.length,1);
m.reject('hangPlaque',id);
for(let i=0;i<2;i++){assert.equal(m.next().signatureOrderId,null);m.bowl()}
const arrival=m.next();assert.equal(arrival.day,2);assert.equal(arrival.guest.id,'carver');
assert.equal(arrival.signatureOrderId,id);assert.ok(arrival.guest.quote.includes(name));
assert.equal(arrival.dish.name,name);assert.equal(arrival.order.topping.id,'tomato');
const dayTwo=m.raw();
const mid=m.act('accept');assert.equal(mid.kitchen.cuts.length,0);
const other=m.act('writeSpecial',{index:0,name:'窗边清汤面'}).houseSpecials.activeId;
assert.notEqual(id,other);assert.equal(m.get().dish.name,name);
m.reload();assert.equal(m.get().signatureOrderId,id);assert.equal(m.get().dish.name,name);
const receipt=m.bowl(false,true);
assert.equal(receipt.signature.first,true);assert.equal(receipt.lines[0].name,name);
assert.equal(receipt.lines[0].grade,'tip');assert.equal(receipt.lines[1].grade,'tip');
assert.equal(m.get().houseSpecials.cards.find(c=>c.id===other).sales,0);
m.reject('serve');m.reload();assert.equal(m.get().houseSpecials.cards[0].sales,1);
assert.equal(m.get().houseSpecials.cards[0].firstReceipt.saleNumber,receipt.saleNumber);
m.act('postSpecial',id);

const conflict=plain(dayTwo);
conflict.eventLedger.current={id:'lantern',status:'active',day:2,progress:0,deadline:5,deadlineSlot:5};
const errand=machine(conflict);
assert.equal(errand.get().order.topping.id,'tomato');
assert.match(errand.get().guest.quote,/委托留给下一桌/);
const deferred=errand.bowl();assert.equal(deferred.event.deferred,true);
assert.equal(errand.get().events.current.remaining,2);
assert.equal(errand.next().order.topping.id,'pork');
assert.equal(errand.bowl().event.status,'completed');

let lastSale,moreTables=0;
while(m.get().houseSpecials.cards[0].sales<10){
  assert.ok(++moreTables<=36,'No returning customer appeared');
  m.next();lastSale=m.bowl();
}
assert.equal(lastSale.signature.awarded,true);
assert.equal(m.get().houseSpecials.cards[0].firstReceipt.saleNumber,receipt.saleNumber);
assert.ok(m.get().receipts.every(r=>r.saleNumber!==receipt.saleNumber));
assert.equal(m.get().streetBoard.plaque,'');
m.act('hangPlaque',id);m.reload();
assert.equal(m.get().streetBoard.plaque,name);
assert.ok(m.get().album.some(entry=>entry.id==='signature-plaque-'+id));
m.act('postSpecial',other);assert.equal(m.get().streetBoard.plaque,name);
assert.equal(m.get().houseSpecials.cards[0].sales,10);
console.log('Signature recipes passed old-save migration, real measurements, frozen tickets, next-day orders, forgiving reproduction, commission deferral, ten sales, permanent first receipts and hanging a plaque after reload.');
