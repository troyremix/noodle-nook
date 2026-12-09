'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const names=['estate','menu','events','specials','alley','inn','pottery','ferry','game'];
const script=new vm.Script(names.map(n=>fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8')).join('\n'));
const copy=x=>JSON.parse(JSON.stringify(x));
function boot(store={}){
  let w;
  function reload(){w={localStorage:{getItem:()=>store.raw??null,setItem:(_,v)=>{store.raw=v}}};script.runInNewContext({window:w})}
  reload();
  const state=()=>copy(w.NoodleGame.get()),ferry=()=>state().ferry;
  const act=(cmd,p={})=>w.NoodleGame.act('ferry',{rev:ferry().rev,...p,cmd});
  function doIt(cmd,p){const r=act(cmd,p);assert.ok(r.ok,cmd+' '+r.message);return copy(r.state)}
  function reject(cmd,p){const before=store.raw;assert.equal(act(cmd,p).ok,false,cmd);assert.equal(store.raw,before,'no failed mutation '+cmd)}
  function stable(){const before=state();reload();assert.deepEqual(state(),before)}
  function inn(cmd,p){const r=w.NoodleGame.act('inn',{cmd,room:'willow',...p});assert.ok(r.ok,cmd+' '+r.message);return copy(r.state)}
  function steer(accurate=true,pace='fast'){
    const f=ferry(),q=w.RiverFerry.pilot(w.RiverFerry.boat(f),f.voyage),ideal=q.gate-q.drift;
    return doIt('steer',{helm:accurate?ideal:ideal>50?0:100,pace});
  }
  function finish(squall='wait',accurate=true){
    while(ferry().voyage.moves.length<w.RiverFerry.routes[ferry().voyage.route].time){
      if(w.RiverFerry.atSquall(ferry().voyage))doIt('squall',{kind:squall});
      else steer(accurate);
    }
    return doIt('dock').ferry.log.at(-1);
  }
  return {state,ferry,doIt,reject,inn,steer,finish,stable,store,get w(){return w}};
}
const t=boot(),first=t.state();
const contract={to:'willow',route:'reed',pax:2,freight:1};
t.reject('depart',{...contract,pax:0,freight:0});
t.reject('depart',{...contract,pax:9});t.reject('depart',{...contract,to:'market'});
t.reject('fit',{kind:'chest',x:2,y:0,vertical:false});t.reject('buyBoat');
t.doIt('depart',contract);t.stable();
assert.equal(t.ferry().voyage.guest,'painter');
t.inn('open');assert.ok(!t.w.RiverInn.arrivals(t.state().inn).includes('painter'));
t.reject('dock');t.reject('upgrade',{kind:'keel'});t.reject('startRepair',{part:'hull',kit:'scrap'});
t.reject('steer',{helm:101,pace:'fast'});
t.steer();t.stable();t.steer();t.stable();
const rev=t.ferry().rev,secondTab=boot(t.store);
const docked=t.doIt('dock'),bill=docked.ferry.log[0];
assert.equal(bill.total,43);assert.equal(bill.loss,0);assert.equal(bill.mishaps,0);
secondTab.reject('dock',{rev});t.reject('dock');t.stable();
assert.equal(t.state().coins,43);assert.equal(t.state().inn.ferryGuests.painter,1);
assert.equal(t.state().day,first.day);assert.equal(t.state().inn.night,1);
assert.equal(t.state().album.filter(m=>m.id==='ferry-first').length,1);
t.inn('book',{guest:'painter',length:1});t.stable();assert.equal(t.state().inn.rooms[0].stay.ferryTrip,1);
t.inn('cancel');assert.equal(t.state().inn.ferryGuests.painter,1);
t.inn('book',{guest:'painter',length:1});t.inn('tray',{id:'tea'});t.inn('settle',{night:1});
assert.equal(t.state().inn.ferryGuests.painter,undefined);
t.reject('fit',{kind:'rack',x:2,y:0,vertical:false});t.reject('fit',{kind:'rack',x:1,y:0,vertical:true});
t.doIt('fit',{kind:'chest',x:2,y:0,vertical:false});assert.equal(t.state().coins,docked.coins+t.state().inn.last.total-24);
const money=t.state().coins;
t.doIt('fit',{index:2,x:2,y:1,vertical:true});t.stable();
assert.equal(t.ferry().boats.skiff.layout[2].y,1);assert.equal(t.state().coins,money);
t.doIt('remove',{index:2});assert.equal(t.ferry().boats.skiff.stock.chest,1);
t.doIt('fit',{kind:'chest',x:2,y:0,vertical:false});assert.equal(t.state().coins,money);
t.reject('upgrade',{kind:'unknown'});t.reject('fit',{kind:'__proto__',x:2,y:1,vertical:false});
const repair=t.doIt('startRepair',{part:'hull',kit:'new'});
assert.equal(repair.coins,money-9);
t.reject('repairStep',{aim:1});t.reject('depart',{...contract,to:'market'});
t.doIt('repairStep',{aim:45});t.stable();t.doIt('stopRepair');
assert.equal(t.state().coins,money);t.reject('stopRepair');assert.equal(t.ferry().boats.skiff.parts.hull,95);
for(const part of ['hull','rudder','canvas']){
  const kit=part==='rudder'?'new':'scrap',before=t.state().coins;
  t.doIt('startRepair',{part,kit});
  for(const aim of t.w.RiverFerry.repairTargets(part)){t.doIt('repairStep',{aim});t.stable()}
  assert.equal(t.ferry().boats.skiff.parts[part],100);t.reject('repairStep',{aim:73});
  assert.equal(t.state().coins,before-(kit==='new'?9:0));
}
// Compare alternate boats, cargos, storm choices and incorrect helms from identical dock saves.
function fixture(trips,port='market',changes={}){
  const seed=copy(first);
  seed.coins=350;seed.ferry.trips=trips;seed.ferry.boats.skiff.port=port;
  Object.assign(seed.ferry.boats.skiff,changes);return boot({raw:JSON.stringify(seed)});
}
const shallow=fixture(2);
shallow.reject('depart',{...contract,freight:2});shallow.doIt('upgrade',{kind:'keel'});shallow.reject('upgrade',{kind:'keel'});
shallow.doIt('depart',{...contract,freight:2});assert.equal(shallow.finish().wear.hull,3);
const refit=fixture(0);const cap=()=>refit.w.RiverFerry.capacity(refit.w.RiverFerry.boat(refit.ferry()));
refit.doIt('upgrade',{kind:'length'});assert.equal(cap().load,6);
refit.doIt('fit',{kind:'rack',x:3,y:0,vertical:true});assert.equal(cap().cargo,5);
refit.doIt('upgrade',{kind:'tiller'});refit.doIt('buyBoat');assert.equal(cap().load,7);refit.reject('buyBoat');
refit.reject('depart',contract);refit.doIt('depart',{...contract,pax:1});refit.finish();refit.stable();
refit.doIt('switch',{kind:'skiff'});assert.equal(refit.ferry().boats.skiff.port,'market');
assert.equal(refit.ferry().boats.barge.port,'willow');assert.equal(cap().cargo,5);
const v=refit.doIt('depart',contract).ferry.voyage;
assert.equal(refit.w.RiverFerry.pilot(refit.ferry().boats.skiff,v).tolerance,12);
const stormRuns={};
for(const choice of ['wait','lash','run']){
  const test=fixture(3,'kiln',{parts:{hull:100,rudder:100,canvas:30}});
  test.doIt('depart',{to:'willow',route:'channel',pax:1,freight:2});
  test.reject('squall',{kind:choice});test.steer();test.stable();
  test.reject('steer',{helm:55,pace:'slow'});test.reject('dock');test.reject('squall',{kind:'invented'});
  test.doIt('squall',{kind:choice});test.stable();test.reject('squall',{kind:choice});
  test.steer();test.stable();stormRuns[choice]=test.finish();test.stable();
}
assert.ok(stormRuns.run.loss>stormRuns.lash.loss);assert.ok(stormRuns.wait.time>stormRuns.lash.time);
assert.ok(stormRuns.run.wear.canvas>stormRuns.wait.wear.canvas);assert.equal(stormRuns.lash.squall,'lash');
const noRack=fixture(3);noRack.doIt('remove',{index:1});noRack.doIt('depart',contract);noRack.steer();noRack.reject('squall',{kind:'lash'});
const fish=fixture(0),ice=fixture(0);
ice.doIt('fit',{kind:'chest',x:2,y:0,vertical:false});
for(const g of [fish,ice])g.doIt('depart',contract);
assert.equal(ice.finish().total-fish.finish().total,4);
const gentle=fixture(1,'kiln'),bumps=fixture(1,'kiln');
for(const g of [gentle,bumps])g.doIt('depart',contract);
const nice=gentle.finish(),bad=bumps.finish('wait',false);
assert.ok(nice.total>bad.total);assert.ok(bad.wear.hull>nice.wear.hull);assert.equal(nice.cargoBonus,3);
const dry=fixture(0,'market',{parts:{hull:1,rudder:1,canvas:1}});
const broke=dry.state();broke.coins=0;
const stranded=boot({raw:JSON.stringify(broke)});
stranded.reject('depart',contract);for(const part of ['hull','rudder']){
  stranded.doIt('startRepair',{part,kit:'scrap'});for(const aim of stranded.w.RiverFerry.repairTargets(part))stranded.doIt('repairStep',{aim});
}
stranded.doIt('depart',contract);assert.ok(stranded.finish().total>0);
const old=copy(first);delete old.ferry;delete old.inn.ferryGuests;delete old.inn.ferryAway;old.coins=77;old.day=3;
const migrated=boot({raw:JSON.stringify(old)});assert.equal(migrated.state().coins,77);assert.equal(migrated.state().day,3);
assert.equal(migrated.ferry().boats.skiff.port,'market');migrated.doIt('depart',contract);migrated.finish();migrated.stable();
assert.equal(migrated.state().inn.open,false);assert.equal(migrated.state().inn.ferryGuests.painter,1);
const malformed=migrated.state();malformed.ferry.voyage={id:77};malformed.ferry.log.push({id:77});
malformed.ferry.boats.skiff.layout.push({kind:'toString',x:1,y:0,vertical:true});malformed.ferry.repair={part:'other',kit:'cheap',step:7};
const cleaned=boot({raw:JSON.stringify(malformed)});assert.equal(cleaned.ferry().log.length,1);assert.equal(cleaned.ferry().repair,null);assert.equal(cleaned.ferry().voyage,null);
assert.equal(cleaned.state().coins,migrated.state().coins);
const workshop=fixture(0,'kiln');
function pot(cmd,opts={}){
  const a=workshop.state().pottery,d=a.draft;
  const res=workshop.w.NoodleGame.act('pottery',{cmd,serial:a.serial,id:d?.piece.id,rev:d?.rev,...opts});
  assert.ok(res.ok,cmd+' '+res.message);
}
pot('open');pot('start',{client:null,form:'cup',clay:'buff'});pot('shape',{band:2,value:62,height:50});
pot('glazing');pot('load');
for(let i=0;i<3;i++){pot('pump',{value:100});pot('hold');}
pot('finish',{route:'keep',name:'过河茶盏'});
const piece=workshop.state().pottery.owned[0],market=workshop.w.Pottery.market(piece);
pot('mount',{id:piece.id});workshop.reject('depart',{...contract,pieceId:piece.id});
pot('store',{id:piece.id});workshop.reject('depart',{...contract,freight:0,pieceId:piece.id});
workshop.doIt('depart',{...contract,pieceId:piece.id});workshop.stable();
for(const cmd of ['rack','mount','sellStored'])assert.equal(workshop.w.NoodleGame.act('pottery',{cmd,id:piece.id}).ok,false);
const cash=workshop.state().coins,sold=workshop.finish();
assert.equal(sold.sold.name,'过河茶盏');assert.equal(sold.sold.price,market+8);assert.equal(workshop.state().pottery.sales,1);
assert.equal(workshop.state().coins,cash+sold.total+market+8);assert.equal(workshop.ferry().earned,sold.total);
assert.equal(workshop.state().pottery.owned.length,0);workshop.reject('dock');workshop.stable();
console.log('Ferry passed real voyages, guest check-in and cancellation, shared cash, fleet, fit and rotate, all upgrades, repairs, low water, storm choices, cargo quality, reloads, migration and duplicate settlement.');
