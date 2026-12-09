'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {prepareSides}=require('./helpers.cjs');
const program=new vm.Script(['estate','menu','events','specials','alley','inn','pottery','ferry','game'].map(n=>fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8')).join('\n'));
const copy=x=>JSON.parse(JSON.stringify(x));
function boot(seed){
  let raw=seed?JSON.stringify(seed):null,world;
  const load=()=>{
    world={localStorage:{getItem:()=>raw,setItem:(_k,v)=>{raw=v}}};program.runInNewContext({window:world});
  };
  load();
  const get=()=>copy(world.NoodleGame.get());
  const act=(key,param)=>{
    const x=world.NoodleGame.act(key,param);assert.ok(x.ok,key+' '+JSON.stringify(param)+' '+x.message);return copy(x.state);
  };
  const deny=(key,param)=>{const before=raw;assert.equal(world.NoodleGame.act(key,param).ok,false,key);assert.equal(raw,before)};
  const op=(key,cmd,value)=>act(key,{cmd,value});
  const reject=(key,cmd,value)=>deny(key,{cmd,value});
  function prep(){
    if(get().phase==='order')act('accept');
    if(get().kitchen.stage!=='cut')return;
    const p=get().preference;
    for(let i=0;i<4;i++)act('cut',p.width);
    const target=act('drop').preference,heat=Math.round(target.heat);act('heat',heat);
    for(let left=target.idealDose/world.NoodleGame.heatRate(heat);left>.0001;left-=Math.min(5,left))act('boil',Math.min(5,left));
    act('lift');act('season',{salt:p.salt,oil:p.oil,stock:p.stock});
  }
  function cook(){
    prep();prepareSides(act,get());const before=get(),after=act('serve'),r=after.receipt;
    assert.equal(after.coins-before.coins,r.total+(r.event?.reward||0)+(r.riderBonus||0));return r;
  }
  const next=()=>act('next');
  function morning(){assert.equal(get().phase,'summary');act('nextDay');if(get().phase==='ending')act('continue')}
  function closeDay(){for(let limit=0;get().phase!=='summary'&&limit<4;limit++){if(get().phase!=='served')cook();next()}assert.equal(get().phase,'summary')}
  function reload(){const before=get();load();assert.deepEqual(get(),before)}
  return {get,act,op,reject,deny,prep,cook,next,morning,closeDay,reload,raw:()=>JSON.parse(raw)};
}
const m=boot();
m.reject('garden','sow',{pot:0,kind:'mint'});m.reject('parking','reserve','farmer');m.reject('night','wall','west');
m.cook();m.next();m.cook();m.act('buy','parking');
m.op('parking','reserve','farmer');m.op('parking','receive','shiso');
m.reject('parking','receive','shiso');m.reject('parking','reserve','potter');
assert.equal(m.get().alley.stock.shiso,3);
m.next();m.prep();m.act('garnish',{target:'noodle',kind:'shiso'});m.act('garnish',{target:'drink',kind:'shiso'});
m.reload();assert.equal(m.get().alley.stock.shiso,3);
const seasoned=m.cook();
assert.deepEqual(seasoned.garnishes,{noodle:'shiso',drink:'shiso'});
assert.equal(seasoned.recipe.drink.herb,'shiso');assert.equal(m.get().alley.stock.shiso,1);
m.deny('serve');m.next();m.morning();
m.op('parking','reserve','potter');m.op('parking','receive','blue');
m.prep();m.act('garnish',{target:'noodle',kind:'shiso'});m.deny('garnish',{target:'drink',kind:'shiso'});
m.act('garnish',{target:'noodle',kind:null});
assert.equal(m.cook().recipe.glaze,'blue');m.closeDay();m.morning();
m.act('buy','loft');m.act('buy','balcony');
m.op('garden','sow',{pot:0,kind:'mint'});m.op('garden','sow',{pot:1,kind:'scallion'});
m.op('garden','move',{pot:0,to:2});m.reject('garden','move',{pot:2,to:1});
m.op('garden','water',{pot:2});m.reject('garden','harvest',{pot:2});m.reject('garden','water',{pot:2});
m.reload();m.act('accept');const original=copy(m.get().menuTicket);
m.op('parking','reserve','riders');m.op('parking','receive','tofu');assert.deepEqual(m.get().menuTicket,original);
m.cook();m.op('garden','harvest',{pot:2});m.reject('garden','harvest',{pot:2});m.reject('garden','harvest',{pot:1});
assert.equal(m.get().alley.stock.mint,2);
m.next();assert.equal(m.get().order.topping.id,'tofu');assert.equal(m.get().order.drink.id,'plum');
m.act('accept');assert.equal(m.get().menuTicket.rider,true);m.reload();
const route=m.cook();assert.equal(route.riderBonus,10);assert.equal(m.get().alley.job,null);
m.op('garden','harvest',{pot:1});assert.equal(m.get().alley.stock.scallion,2);
m.op('night','wall','east');m.op('night','seat',0);m.op('night','seat',1);m.op('night','seat',3);
m.op('night','seat',3);m.op('night','seat',2);m.op('night','focus',50);m.op('night','food','broth');m.op('night','drink','plum');
m.reject('night','start');m.reject('night','film','lantern');
m.closeDay();m.reload();m.op('night','start');
m.reject('night','serve',{seat:0,tray:'drink'});m.op('night','serve',{seat:0,tray:'food'});
m.reject('night','serve',{seat:0,tray:'food'});m.reject('night','finish');m.reload();
m.op('night','serve',{seat:1,tray:'drink'});m.op('night','serve',{seat:2,tray:'food'});
const coins=m.get().coins,finished=m.op('night','finish');
const photo=finished.album.find(e=>e.screening).screening;
assert.deepEqual(photo.seats,[0,1,2]);assert.equal(photo.wall,'east');
assert.equal(photo.fans,2);assert.equal(photo.focusBonus,4);assert.equal(photo.pay,30);
assert.equal(finished.coins-coins,photo.pay);m.reject('night','finish');m.reload();
m.morning();assert.equal(m.get().alley.market.stage,'plan');assert.equal(m.get().alley.riderToday,0);
assert.deepEqual(m.get().alley.glazes,['blue']);assert.equal(m.get().album.filter(e=>e.screening).length,1);
m.op('night','wall','west');m.op('night','seat',0);m.op('night','seat',2);m.closeDay();m.op('night','start');
m.op('night','serve',{seat:0,tray:'food'});m.morning();assert.equal(m.get().alley.market.stage,'break');
m.reject('night','start');m.closeDay();m.op('night','start');m.op('night','serve',{seat:2,tray:'food'});m.op('night','finish');
assert.equal(m.get().alley.nights,2);
const old=m.raw();delete old.alley;
const migrated=boot(old).get();assert.equal(migrated.totalServed,old.totalServed);assert.equal(migrated.coins,old.coins);
assert.deepEqual(migrated.alley.pots,[null,null,null]);
const early=m.raw();early.day=2;early.eventLedger.souvenirs.push({id:'cinema',day:1});early.alley.market.stage='plan';
const invited=boot(early);invited.op('night','film','lantern');assert.equal(invited.get().alley.market.film,'lantern');
const conflict=boot();conflict.cook();conflict.next();conflict.cook();conflict.act('buy','parking');
conflict.op('parking','reserve','riders');conflict.op('parking','receive','tofu');conflict.next();
const raw=conflict.raw();raw.eventLedger.current={id:'lantern',status:'active',day:1,progress:0,deadline:5,deadlineSlot:5};
const withErrand=boot(raw);assert.equal(withErrand.get().order.topping.id,'pork');assert.equal(withErrand.get().alley.job,'tofu');
raw.eventLedger.current.status='offered';const simultaneous=boot(raw);
simultaneous.act('accept');simultaneous.act('eventAccept');const racing=simultaneous.cook();
assert.equal(racing.riderBonus,10);assert.equal(racing.event.deferred,true);
console.log('Balcony, reservations and movie night passed actual table progression, inventory accounting, locked tickets, commissions, persistent glaze, focus, correct deliveries, pause/resume, photos, migration and duplicate-payment checks.');
