'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {prepareSides}=require('./helpers.cjs');
const script=new vm.Script(['estate','menu','events','specials','alley','inn','pottery','ferry','game'].map(n=>
  fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8')).join('\n'));
const copy=x=>JSON.parse(JSON.stringify(x));
let raw=null,w;
function boot(){w={localStorage:{getItem:()=>raw,setItem:(_,value)=>{raw=value}}};script.runInNewContext({window:w})}
boot();
const state=()=>copy(w.NoodleGame.get()),pot=()=>state().pottery,draft=()=>pot().draft;
function act(name,param){const res=w.NoodleGame.act(name,param);assert.ok(res.ok,name+' '+JSON.stringify(param)+' '+res.message);return copy(res.state)}
const op=(cmd,args={})=>act('pottery',{...args,cmd});
const ticket=()=>({id:draft().piece.id,rev:draft().rev});
const work=(cmd,args={})=>op(cmd,{...ticket(),...args});
function reject(cmd,args={}){const before=raw;assert.equal(w.NoodleGame.act('pottery',{cmd,...args}).ok,false,cmd);assert.equal(raw,before)}
function reload(){const before=state();boot();assert.deepEqual(state(),before)}
function start(client=null,form='bowl',clay='buff'){return op('start',{client,form,clay,serial:pot().serial})}
function shape(){
  const d=draft(),t=w.Pottery.guide(d.piece.form,d.client);work('speed',{value:1});
  for(const [i,v] of t.profile.entries())work('shape',{band:i,value:v,height:t.height});
  assert.deepEqual(draft().piece.profile,Array.from(t.profile));work('glazing');
}
function paint(){
  const d=draft(),c=w.Pottery.clients[d.client];
  work('color',{value:c?.glaze||'plum'});const y=c?[18,50,80][c.zone]:54;
  work('paint',{tool:c?.tool||'line',ink:'cream',points:[{x:34,y},{x:54,y:y-2},{x:65,y}]});
  work('load');
}
function fire(){
  for(let i=draft().kiln.readings.length;i<3;i++){
    const d=draft(),[lo,hi]=w.Pottery.target(d.piece.clay,i,pot().upgrades.includes('vent'));
    const middle=(lo+hi)/2;
    for(let j=0;j<16;j++){
      const k=draft().kiln;if(k.heat>=lo&&k.heat<=hi&&k.adjusted)break;
      const pump=k.heat<middle,rate=pump?9+k.air*.23:8+k.air*.17;
      work(pump?'pump':'cool',{value:Math.max(1,Math.min(100,Math.round(100*Math.abs(k.heat-middle)/rate)))});
    }
    work('hold');assert.equal(draft().kiln.readings[i].score,100);
  }
  assert.equal(draft().piece.firing,100);
}
function make(client,form,route,name){
  start(client,form);shape();paint();fire();const id=draft().piece.id;work('finish',{route,name});return id;
}
act('inn',{cmd:'open'});act('accept');act('cut',2.4);
const restaurant=state();const old=JSON.parse(raw);delete old.pottery;raw=JSON.stringify(old);boot();
assert.equal(pot().open,false);assert.deepEqual(state().kitchen,restaurant.kitchen);
reject('start',{serial:0,client:null,form:'vase',clay:'buff'});op('open');reject('open');
reject('upgrade',{id:'vent'});reject('start',{serial:0,client:'musician',form:'cup',clay:'buff'});
start('post');reject('start',{serial:0,client:null,form:'cup',clay:'buff'});
reject('glazing',ticket());const stale=ticket();
work('speed',{value:3});reject('shape',{...stale,band:4,value:66,height:40});
const before=draft().piece;work('shape',{band:4,value:80,height:40});assert.ok(draft().piece.profile[3]>before.profile[3]);
assert.equal(draft().piece.profile[2],before.profile[2]);reject('shape',{...ticket(),band:5,value:50,height:8});
shape();reject('paint',{...ticket(),tool:'leaf',ink:'iron',points:[{x:10,y:24}]});
work('paint',{tool:'line',ink:'cobalt',points:[{x:5,y:23},{x:19,y:37}]});
work('paint',{tool:'dot',ink:'iron',points:[{x:90,y:21}]});work('undo');assert.equal(draft().piece.marks.length,2);
work('undo');assert.equal(draft().piece.marks.length,0);work('back');work('glazing');paint();
reject('hold',ticket());work('air',{value:55});work('pump',{value:100});work('hold');reload();
assert.equal(draft().kiln.readings.length,1);reject('hold',ticket());fire();
assert.ok(state().album.some(m=>m.id==='pottery-first'));assert.equal(w.Pottery.report(draft()).fit,100);
const first=copy(draft().piece),price=w.Pottery.report(draft());assert.ok(price.pattern);
work('sign',{name:'春水碗'});reload();assert.equal(draft().piece.name,'春水碗');
reject('finish',{...ticket(),route:'deliver',name:'甲'.repeat(17)});
const once=ticket();work('finish',{route:'deliver',name:'春水碗'});reject('finish',{...once,route:'deliver',name:'春水碗'});
assert.equal(state().coins,restaurant.coins+price.base+price.bonus);
assert.deepEqual(pot().seals.post.first,{...first,name:'春水碗'});
for(let i=0;i<15&&Object.keys(pot().seals).length<6;i++){
  const offers=Array.from(w.Pottery.offers(pot())),id=offers.find(k=>!pot().seals[k])||offers[0];
  make(id,null,'deliver',w.Pottery.clients[id].who+'的陶器');
}
assert.equal(Object.keys(pot().seals).length,6);assert.ok(state().album.some(m=>m.id==='pottery-six'));
const repeat=w.Pottery.offers(pot())[0],record=pot().seals[repeat];start(repeat);shape();paint();fire();
const repeatPay=w.Pottery.report(draft()),wallet=state().coins;
work('finish',{route:'deliver',name:'再订一件'});assert.deepEqual(pot().seals[repeat].first,record.first);
assert.equal(pot().seals[repeat].times,record.times+1);assert.equal(state().coins-wallet,repeatPay.base+repeatPay.bonus+3);
op('upgrade',{id:'stamp'});reject('upgrade',{id:'stamp'});op('upgrade',{id:'vent'});
assert.deepEqual(Array.from(w.Pottery.target('white',1,true)),[69,93]);
const bowl=make(null,'bowl','keep','<春&瓷>'),vase=make(null,'vase','keep','枝影瓶'),cup=make(null,'cup','keep','夜渡杯');
op('rack',{id:bowl});op('rack',{id:vase});reject('rack',{id:cup});
op('upgrade',{id:'shelf'});op('rack',{id:cup});assert.equal(pot().rack.length,3);
op('mount',{id:bowl});reject('sellStored',{id:bowl});op('mount',{id:cup});op('mount',{id:vase});
start(null,'planter','red');shape();work('paint',{ink:'iron',tool:'leaf',points:[{x:0,y:100}]});work('load');
for(let i=0;i<3;i++){work('cool',{value:10});work('hold')};assert.ok(draft().piece.firing<65);
const planter=draft().piece.id;work('finish',{route:'keep',name:'叶印花盆'});op('mount',{id:planter});reload();
assert.deepEqual(pot().mounted,{bowl,cup,vase,planter});assert.deepEqual(pot().rack,[]);
assert.deepEqual(state().inn,restaurant.inn);assert.equal(state().day,restaurant.day);
assert.deepEqual(state().kitchen,restaurant.kitchen);assert.deepEqual(state().menuTicket,restaurant.menuTicket);assert.deepEqual(state().eventLedger,restaurant.eventLedger);
for(let i=1;i<4;i++)act('cut',2.4);const preference=act('drop').preference;act('heat',3);act('boil',5);act('boil',3);act('lift');
act('season',{salt:preference.salt,oil:preference.oil,stock:preference.stock});prepareSides(act,state());
const served=act('serve').receipt,ceramic=pot().owned.find(p=>p.id===bowl);assert.deepEqual(served.recipe.ceramic,ceramic);
act('writeSpecial',{index:0,name:'春水面'});op('store',{id:bowl});op('sellStored',{id:bowl});reject('sellStored',{id:bowl});reload();
assert.deepEqual(state().receipts[0].recipe.ceramic,ceramic);assert.deepEqual(state().houseSpecials.cards[0].recipe.ceramic,ceramic);
start(null,'bowl');shape();paint();fire();const base=w.Pottery.market(draft().piece);const earlier=state().coins;
reject('finish',{...ticket(),route:'deliver'});work('finish',{route:'sell'});assert.equal(state().coins,earlier+base);
const corrupted=JSON.parse(raw);corrupted.pottery.rack=[cup,vase,planter,999];corrupted.pottery.mounted.bowl=999;
raw=JSON.stringify(corrupted);boot();assert.deepEqual(pot().rack,[]);assert.equal(pot().mounted.bowl,null);assert.deepEqual(state().receipts[0].recipe.ceramic,ceramic);
console.log('Pottery passed shaping, glazing, three-stage kiln, imperfect firing, six commissions, return rewards, upgrades, storage and real noodle bowl receipts across reloads.');
