'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const files=['estate','menu','events','specials','alley','inn','pottery','ferry','game'];
const script=new vm.Script(files.map(f=>fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8')).join('\n'));
const copy=value=>JSON.parse(JSON.stringify(value));
function boot(store={}){
  let world;
  function reload(){
    world={localStorage:{getItem:()=>store.raw??null,setItem:(_,v)=>{store.raw=v}}};
    script.runInNewContext({window:world});
  }
  reload();
  const state=()=>copy(world.NoodleGame.get());
  const run=(cmd,fields={})=>world.NoodleGame.act('inn',{at:state().inn.night,room:'willow',cmd,...fields});
  function op(cmd,fields){const result=run(cmd,fields);assert.ok(result.ok,cmd+' '+result.message);return state()}
  function reject(cmd,fields){
    const before=store.raw;assert.equal(run(cmd,fields).ok,false,cmd);assert.equal(store.raw,before,'changed rejected action');
  }
  function round(job,fields={}){
    const w=state().inn.flood.active;
    return op('floodMove',{turn:w.moves.length,job,...fields});
  }
  function stable(){const before=state();reload();assert.deepEqual(state(),before,'reload changed watch')}
  return {state,op,reject,round,stable,store,world:()=>world};
}
function end(t){
  const a=t.state().inn;
  assert.equal(a.flood.active,null);
  return copy(t.world().RiverInn.flood.view(a.flood.marks.at(-1)));
}
function perfectAim(t){
  const w=t.state().inn.flood.active,{ring,drift}=t.world().RiverInn.flood.mooring(w,w.moves.length,null);
  return ring-drift;
}
const initial=boot();
initial.world().NoodleGame.act('accept');initial.world().NoodleGame.act('cut',2.7);
initial.op('open');
const base=JSON.parse(initial.store.raw);
delete base.inn.flood;
const old=boot({raw:JSON.stringify(base)});
const kitchen=old.state().kitchen;
old.op('floodStart');old.stable();
old.reject('floodStart');old.reject('settle',{night:1});
old.reject('floodMove',{turn:0,job:'pier'});old.reject('floodMove',{turn:0,job:'hall',help:'room'});
old.reject('floodMove',{turn:0,job:'room',box:'bad'});old.reject('floodMove',{turn:0,job:'room',aim:20});
old.round('room',{box:'keepsake'});old.stable();
old.reject('floodMove',{turn:0,job:'hall'});old.reject('floodMove',{turn:1,job:'room',box:'keepsake'});
const luggage=boot({raw:old.store.raw});
luggage.round('room',{box:'quilt'});luggage.round('pier',{aim:perfectAim(luggage)});luggage.round('pier');
const trunks=end(luggage);assert.equal(trunks.dry,2);assert.equal(trunks.sleep,1);assert.equal(trunks.wet,4);
old.round('pier',{aim:perfectAim(old)});old.stable();
old.round('hall');
const beforeLast=old.store.raw;
const secondTab=boot(old.store);
old.round('pier');
secondTab.reject('floodMove',{at:1,turn:3,job:'pier'});
const balanced=end(old),finished=old.state();
assert.equal(balanced.roof,4);assert.equal(balanced.sleep,2);assert.equal(balanced.wet,1);
assert.equal(balanced.damaged,1);assert.equal(balanced.aid,24);
assert.deepEqual(finished.inn.last,{night:1,total:24,rows:[],floodAid:24});
assert.deepEqual(finished.kitchen,kitchen);assert.equal(finished.inn.night,2);
assert.equal(finished.coins,24);assert.equal(finished.inn.reputation,1);old.stable();
old.reject('floodStart');old.reject('floodMove',{at:1,turn:3,job:'pier'});
old.op('floodBuild',{id:'cots'});assert.equal(old.state().coins,2);old.reject('floodBuild',{id:'cots'});
old.reject('floodBuild',{id:'sill'});old.stable();
const bedding=boot({raw:JSON.stringify(base)});bedding.op('floodStart');
bedding.round('hall');bedding.round('pier',{aim:100});bedding.round('hall');bedding.round('pier');
const berths=end(bedding);assert.equal(berths.sleep,4);assert.equal(berths.dry,0);assert.equal(berths.wet,2);
const damaged=JSON.parse(beforeLast);
damaged.inn.flood.active.moves[0].help='room';
const recovered=boot({raw:JSON.stringify(damaged)});
assert.equal(recovered.state().inn.flood.active,null);assert.deepEqual(recovered.state().kitchen,kitchen);

// The next two ordinary nights turn a forecast, a hold and a rider's remembered bike rack into real storm state.
old.op('rate',{id:'scenic'});old.op('place',{to:2,item:'lamp'});old.op('place',{to:3,item:'desk'});
old.op('book',{guest:'binder',length:1});old.op('tray',{id:'tea'});old.op('settle',{night:2});
old.op('floodBuild',{id:'sill'});
old.op('reserve',{guest:'rider',night:4,rate:'regular'});
old.op('rate',{id:'regular'});
old.op('book',{guest:'photographer',length:1});old.op('tray',{id:'towel'});old.op('settle',{night:3});
assert.equal(old.state().inn.rooms[0].stay.guest,'rider');
old.op('place',{to:1,item:'rack'});
old.op('expand',{id:'bridge'});old.op('book',{room:'bridge',guest:'painter',length:1});
old.op('reserve',{room:'bridge',guest:'birder',night:5,rate:'neighbor'});
old.op('floodStart');let w=old.state().inn.flood.active;
assert.equal(w.profile,1);assert.equal(w.room,'bridge');assert.equal(w.guest,'painter');assert.equal(w.rider,false);
assert.ok(w.sill&&w.cots);old.round('hall');old.round('pier',{aim:perfectAim(old)});
w=old.state().inn.flood.active;
assert.equal(old.world().RiverInn.flood.view(w).damaged,0,'raised sill buys a watch');
old.round('room',{box:'keepsake'});old.round('pier');
const stormBill=old.state().inn.last;
assert.equal(stormBill.rows.length,2);assert.equal(stormBill.total,stormBill.floodAid+stormBill.rows.reduce((n,r)=>n+r.rent+r.tip,0));
assert.ok(stormBill.rows.find(r=>r.guest==='rider').reserved);
assert.equal(old.state().inn.rooms[1].stay.guest,'birder');
assert.equal(old.state().inn.flood.riderFriend,true);old.stable();
function ordinary(t){
  const a=t.state().inn,I=t.world().RiverInn;
  if(!a.rooms.some(r=>r.stay))t.op('book',{guest:I.arrivals(a)[0],length:1});
  for(const r of t.state().inn.rooms.filter(r=>r.stay))t.op('tray',{room:r.id,id:'towel'});
  t.op('settle',{night:a.night});
}
ordinary(old);ordinary(old);
old.op('book',{guest:'rider',length:1});old.op('floodStart');
assert.ok(old.state().inn.flood.active.rider);assert.equal(old.state().inn.flood.active.profile,2);
old.round('room',{box:'quilt',help:'hall'});old.stable();
old.reject('floodMove',{turn:1,job:'room',help:'hall'});
old.round('room',{box:'keepsake'});old.round('pier',{aim:perfectAim(old)});old.round('pier');
const team=end(old);
assert.equal(team.dry,2);assert.equal(team.sleep,4);assert.equal(team.helped,true);
assert.equal(old.state().inn.flood.count,3);old.stable();
console.log('Flood watches passed three tides, distinct outcomes, boat drift, cargo, both repairs, guest trust, old saves, mid-watch reloads, reserved rooms and duplicate settlement.');
