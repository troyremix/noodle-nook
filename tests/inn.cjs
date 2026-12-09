'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const script=new vm.Script(['estate','menu','events','specials','alley','inn','pottery','ferry','game']
  .map(name=>fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8')).join('\n'));
const copy=x=>JSON.parse(JSON.stringify(x));
function boot(seed){
  let raw=seed?JSON.stringify(seed):null,world;
  function load(){world={localStorage:{getItem:()=>raw,setItem:(_,v)=>{raw=v}}};script.runInNewContext({window:world})}
  load();
  const get=()=>copy(world.NoodleGame.get());
  function act(k,p){const result=world.NoodleGame.act(k,p);assert.ok(result.ok,k+' '+JSON.stringify(p)+' '+result.message);return copy(result.state)}
  const op=(cmd,fields={})=>act('inn',{room:'willow',cmd,...fields});
  function reject(cmd,fields={}){const before=raw;assert.equal(world.NoodleGame.act('inn',{room:'willow',cmd,...fields}).ok,false,cmd);assert.equal(raw,before)}
  function reload(){const before=get();load();assert.deepEqual(get(),before)}
  function prep(room,id){
    const g=world.RiverInn.guests[id];op('place',{room,to:g.spot,item:g.item});op('place',{room,to:(g.spot+1)%4,item:g.extra});
    op('curtain',{room,value:g.light[0]});
  }
  function serve(room){const a=get().inn,r=a.rooms.find(x=>x.id===room);op('tray',{room,id:world.RiverInn.care(a,r,r.stay.guest).tray})}
  return {get,act,op,reject,reload,prep,serve,raw:()=>JSON.parse(raw),catalog:()=>world.RiverInn};
}
const t=boot();
t.act('accept');t.act('cut',2.7);
const noodle=t.get(),ticket=copy(noodle.menuTicket);
t.reject('book',{guest:'painter',length:1});t.op('open');t.reject('open');t.reload();
assert.deepEqual(t.get().inn.rooms[0].slots,[null,null,null,null]);
t.reject('settle',{night:1});t.reject('expand',{id:'bridge'});t.reject('buy',{id:'scope'});
t.reject('place',{to:4,item:'desk'});t.reject('place',{to:0,item:'scope'});
t.op('place',{to:0,item:'desk'});t.op('place',{to:1,item:'lamp'});t.op('place',{from:0,to:1});
assert.deepEqual(t.get().inn.rooms[0].slots,['lamp','desk',null,null]);
t.op('place',{to:0,item:'desk'});assert.deepEqual(t.get().inn.rooms[0].slots,['desk','lamp',null,null]);t.op('place',{to:1,item:null});
t.op('rate',{id:'scenic'});t.reject('book',{guest:'painter',length:1});
t.op('rate',{id:'regular'});t.reject('book',{guest:'painter',length:2});t.op('book',{guest:'rider',length:2});
t.reject('rate',{id:'neighbor'});t.op('cancel');t.op('book',{guest:'painter',length:1});t.reject('book',{guest:'rider',length:1});
t.reject('settle',{night:1});t.reject('extend');t.prep('willow','painter');t.op('tray',{id:'towel'});t.serve('willow');t.reload();
const first=t.op('settle',{night:1}).inn;
assert.deepEqual(first.last,{night:1,total:45,rows:[{room:'willow',guest:'painter',rent:30,tip:15,rep:2,score:5,checkout:true,returning:false}]});
assert.equal(t.get().coins,45);t.reject('settle',{night:1});t.reload();
const firstSave=t.raw();
t.op('rate',{id:'neighbor'});t.op('book',{guest:'binder',length:1});t.prep('willow','binder');t.serve('willow');
t.op('extend');t.reject('extend');t.op('settle',{night:2});
assert.equal(t.get().inn.last.rows[0].checkout,false);assert.equal(t.get().inn.last.rows[0].rep,3);assert.equal(t.get().inn.cards.binder,undefined);
t.reject('cancel');t.reject('settle',{night:2});t.reject('settle',{night:3});t.reload();
assert.ok(!t.catalog().arrivals(t.get().inn).includes('binder'));assert.equal(t.catalog().care(t.get().inn,t.get().inn.rooms[0],'binder').tray,'earplug');
t.op('expand',{id:'bridge'});t.reject('expand',{id:'bridge'});t.reject('expand',{id:'attic'});
t.op('book',{room:'bridge',guest:'photographer',length:1});t.prep('bridge','photographer');t.serve('bridge');
t.reject('settle',{night:3});t.serve('willow');t.reload();t.op('settle',{night:3});
assert.equal(t.get().inn.last.rows.length,2);assert.ok(t.get().inn.cards.binder);assert.ok(t.get().album.some(m=>m.id==='inn-lantern'));
assert.equal(t.get().inn.night,4);assert.equal(t.get().inn.roomNights,4);
t.op('buy',{id:'screen'});t.reject('buy',{id:'screen'});t.op('place',{room:'bridge',to:1,item:'screen'});
const net=t.get().coins;
t.op('rate',{id:'scenic'});t.op('book',{guest:'painter',length:1});t.prep('willow','painter');t.serve('willow');
t.op('book',{room:'bridge',guest:'rider',length:1});t.prep('bridge','rider');t.serve('bridge');t.op('settle',{night:4});
assert.equal(t.get().inn.last.rows[0].tip,18);assert.equal(t.get().inn.last.rows[0].rent,38);
assert.equal(t.get().coins-net,t.get().inn.last.total);assert.equal(t.get().inn.cards.painter.night,1);
t.op('buy',{id:'scope'});
const seen=new Set();
for(let iteration=0;Object.keys(t.get().inn.cards).length<6&&iteration<5;iteration++){
  const a=t.get().inn,missing=t.catalog().arrivals(a).filter(id=>!a.cards[id]);
  const ids=missing.length?missing:t.catalog().arrivals(a).slice(0,2);
  for(const [i,id] of ids.slice(0,a.rooms.length).entries()){
    const room=a.rooms[i].id;t.op('rate',{room,id:'regular'});t.op('book',{room,guest:id,length:1});t.prep(room,id);t.serve(room);seen.add(id);
  }
  t.op('settle',{night:a.night});
}
assert.ok(seen.has('birder')&&seen.has('musician'));assert.equal(Object.keys(t.get().inn.cards).length,6);
if(t.get().coins<148){const a=t.get().inn,id=t.catalog().arrivals(a)[0];t.op('book',{guest:id,length:1});t.serve('willow');t.op('settle',{night:a.night})}
t.op('expand',{id:'attic'});t.reject('expand',{id:'attic'});t.reload();
const final=t.get();assert.equal(final.inn.rooms.length,3);assert.ok(final.album.some(m=>m.id==='inn-six'));
assert.equal(final.day,noodle.day);assert.equal(final.servedToday,noodle.servedToday);assert.equal(final.earnedToday,noodle.earnedToday);
assert.deepEqual(final.kitchen,noodle.kitchen);assert.deepEqual(final.menuTicket,ticket);assert.deepEqual(final.eventLedger,noodle.eventLedger);
const old=t.raw();delete old.inn;const moved=boot(old);assert.equal(moved.get().inn.open,false);
assert.equal(moved.get().coins,final.coins);assert.deepEqual(moved.get().kitchen,noodle.kitchen);moved.op('open');moved.reload();
const broken=t.raw();broken.inn.rooms[0].slots=['scope','scope','bogus','screen'];broken.inn.rooms[0].curtain=400;broken.inn.rooms[0].stay={guest:'x'};
const fixed=boot(broken).get();assert.deepEqual(fixed.inn.rooms[0].slots,['scope',null,null,'screen']);assert.equal(fixed.inn.rooms[0].curtain,50);
assert.equal(fixed.inn.rooms[0].stay,null);assert.deepEqual(fixed.kitchen,noodle.kitchen);
const advance=boot(firstSave);
advance.reject('reserve',{guest:'photographer',rate:'regular',night:8});
advance.reject('reserve',{guest:'photographer',rate:'scenic',night:3});
advance.op('reserve',{guest:'photographer',rate:'neighbor',night:3});advance.reload();
advance.reject('reserve',{guest:'musician',rate:'regular',night:3});advance.op('unreserve',{night:3});advance.reject('unreserve',{night:3});
advance.op('reserve',{guest:'photographer',rate:'regular',night:3});
advance.reject('book',{guest:'binder',length:2});advance.op('book',{guest:'binder',length:1});
advance.prep('willow','binder');advance.serve('willow');advance.reject('extend');advance.op('settle',{night:2});
assert.equal(advance.get().inn.rooms[0].stay.guest,'photographer');assert.equal(advance.get().inn.rooms[0].stay.rate,'regular');
assert.equal(advance.get().inn.rooms[0].hold,null);advance.reject('cancel');advance.reject('settle',{night:2});advance.reload();
advance.op('expand',{id:'bridge'});advance.op('reserve',{room:'bridge',guest:'painter',rate:'scenic',night:4});
advance.reject('reserve',{room:'willow',guest:'painter',rate:'regular',night:4});
advance.prep('willow','photographer');advance.serve('willow');advance.op('extend');advance.reject('reserve',{guest:'rider',rate:'regular',night:4});
advance.op('settle',{night:3});assert.equal(advance.get().inn.last.rows[0].reserved,true);
advance.serve('willow');advance.serve('bridge');advance.op('settle',{night:4});advance.reload();
assert.equal(advance.get().inn.last.rows[0].reserved,undefined);assert.equal(advance.get().inn.last.rows[1].reserved,true);
const calendar=boot(firstSave);
for(let night=2;night<=17;night++){
  const a=calendar.get().inn,id=calendar.catalog().arrivals(a)[0];
  calendar.op('book',{guest:id,length:1});calendar.op('tray',{id:'earplug'});const s=calendar.op('settle',{night});
  assert.ok(s.inn.last.total>=30);
}
assert.deepEqual(calendar.get().inn.past.map(b=>b.night),Array.from({length:13},(_,i)=>i+4));
assert.equal(calendar.get().inn.cards.painter.night,1);calendar.reload();
console.log('Riverside inn passed independent nights, room swaps, pricing and budgets, service and return tips, multi-room settlement, repeat-charge guards, six real awards, all expansions, mid-stay saves, and older restaurant saves.');
