// A small DOM/clock fixture for the input controller. Real browser checks are separate.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=filename=>fs.readFileSync(path.join(__dirname,'../src', filename),'utf8');
class Node {
  constructor(){this.listeners={};this.nodes=new Map();this.style={};this.dataset={};this.isConnected=true;this.value='';this.classList={add(){},remove(){}};}
  addEventListener(name,fn,options={}){(this.listeners[name]??=[]).push({fn,signal:options.signal})}
  emit(name,target,options={}){const e={target,button:0,pointerId:1,pointerType:'touch',detail:1,preventDefault(){},...options};for(const l of this.listeners[name]||[])if(!l.signal?.aborted)l.fn(e);}
  closest(sel){return sel==='[data-pour]'&&this.dataset.pour ||sel==='[data-nk]'&&this.dataset.nk?this:null}
  hasAttribute(){return false}
  getBoundingClientRect(){return {left:3,top:7,width:452,height:160}}
  focus(){} setPointerCapture(){}
  getContext(){return new Proxy({}, {get:()=>()=>{},set:()=>true})}
  set innerHTML(text){
    for(const n of this.nodes.values())n.isConnected=false;
    this.nodes=new Map();
    for(const tag of text.matchAll(/<[a-z][a-z0-9]*\b([^>]*)>/gi)){
      const attrs=tag[1], node=new Node();
      for(const a of attrs.matchAll(/(data-[\w-]+|id|class|value)="([^"]*)"/g)){
        const [,key,value]=a;
        if(key==='class')value.split(' ').forEach(c=>this.nodes.set('.'+c,node));
        if(key==='id')this.nodes.set('#'+value,node);
        if(key==='value')node.value=value;
        if(key.startsWith('data-')){node.dataset[key.slice(5)]=value;this.nodes.set('['+key+'="'+value+'"]',node)}
      }
    }
  }
  querySelector(q){
    if(q==='small'){if(!this.nodes.has(q))this.nodes.set(q,new Node());return this.nodes.get(q)}
    return this.nodes.get(q)||this.nodes.get(q.split(' ').at(-1))||null;
  }
  querySelectorAll(){return []}
}
let time=1000, serial=0;
const frames=new Map(), repeats=new Map();
const document=new Node();document.createElement=()=>new Node();document.hidden=false;
const window=new Node();let store=null;window.localStorage={getItem:()=>store,setItem:(k,v)=>{store=v}};
window.drawPlatedBowl=()=>{};
const env={window,document,performance:{now:()=>time},matchMedia:()=>({matches:false}),AbortController,
 requestAnimationFrame:fn=>{frames.set(++serial,fn);return serial},cancelAnimationFrame:id=>frames.delete(id),
 setInterval:(fn,ms)=>{repeats.set(++serial,{fn,ms,due:time+ms});return serial},clearInterval:id=>repeats.delete(id)};
const context=vm.createContext(env);for(const f of ['estate.js','menu.js','events.js','specials.js','alley.js','inn.js','pottery.js','ferry.js','game.js','wok.js','kitchen.js'])vm.runInContext(src(f),context,{filename:f});
let bar;
window.NoodleBar={mount(options){bar=options},unmount(){bar=null}};
const g=window.NoodleGame,ui=window.NoodleKitchen,host=new Node();let receipt;
const open=()=>ui.open({host,game:g,onServe:r=>receipt=r.state.receipt,onClose:()=>ui.suspend()});
const advance=ms=>{for(let spent=0;spent<ms;spent+=Math.min(50,ms-spent)){
 time+=Math.min(50,ms-spent);
 for(const [i,t] of [...repeats])if(t.due<=time&&repeats.has(i)){t.due+=t.ms;t.fn()}
 const callbacks=[...frames.values()];frames.clear();for(const fn of callbacks)fn(time);
}};
const node=sel=>{const result=host.querySelector(sel);assert.ok(result,sel);return result};
const cmd=name=>node('[data-nk="'+name+'"]');
const click=name=>host.emit('click',cmd(name));
const change=(name,v)=>{const slider=node('[data-range="'+name+'"]');slider.value=String(v);host.emit('input',slider);};
function point(x,y){
 const b=node('.nk-scene').getBoundingClientRect(),scale=Math.min(b.width/336,b.height/172);
 return {clientX:b.left+(b.width-336*scale)/2+x*scale,clientY:b.top+(b.height-172*scale)/2+y*scale};
}
function stroke(name,x,y1,y2,cancel=false){
 const canvas=node('.nk-scene');
 host.emit('pointerdown',canvas,point(x,y1));
 host.emit('pointermove',canvas,point(x,y2));
 host.emit(cancel?'pointercancel':'pointerup',canvas,point(x,y2));
}
g.act('accept');open();
const board=node('.nk-scene');
host.emit('pointerdown',board,point(88+31*1,44));host.emit('pointermove',board,point(88+31*1.7,45));host.emit('pointermove',board,point(88+31*1.7,80));host.emit('pointerup',board,point(88+31*1.7,91));
assert.deepEqual([...g.get().kitchen.cuts],[1.7]);
ui.suspend();open();assert.equal(Number(node('#nkWidth').value),1.7,'last width not restored');
stroke('cut',88+31*4.1,50,90,true);assert.equal(g.get().kitchen.cuts.length,1,'cancelled stroke committed');
change('width',3.0);host.emit('keydown',node('.nk-scene'),{key:'ArrowRight'});host.emit('keydown',node('.nk-scene'),{key:'Enter'});
assert.deepEqual([...g.get().kitchen.cuts],[1.7,3.1]);click('slice');assert.equal(g.get().kitchen.cuts.length,3);
click('drop');change('heat',1);advance(2000);change('heat',5);advance(2000);
document.hidden=true;document.emit('visibilitychange',document);
const k=g.get().kitchen;assert.equal(k.elapsed,4);assert.deepEqual([...k.heatSeconds],[2,0,0,0,2]);
advance(60000);document.hidden=false;document.emit('visibilitychange',document);advance(500);assert.equal(g.get().kitchen.elapsed,4);
click('pause');advance(1700);ui.suspend();assert.equal(g.get().kitchen.elapsed,5.7);advance(10000);
open();advance(500);assert.equal(g.get().kitchen.elapsed,5.7);
click('pause');change('heat',3);click('station-wok');change('wok-heat',3);
const drag=(from,to,cancel=false)=>{
  const scene=node('.nk-scene');host.emit('pointerdown',scene,point(...from));
  host.emit('pointermove',scene,point(...to));host.emit(cancel?'pointercancel':'pointerup',scene,point(...to));
};
drag([31,83],[157,83],true);assert.equal(g.get().wok.ingredients.length,0,'cancelled ingredient drop');
drag([31,83],[157,83]);assert.deepEqual([...g.get().wok.ingredients],['egg']);
advance(1000);drag([120,85],[178,82],true);drag([120,85],[178,82]);
assert.equal(g.get().wok.tosses,1,'one swipe produced exactly one toss');
click('station-bar');advance(600);assert.equal(g.get().wok.elapsed,1.6);assert.equal(g.get().kitchen.elapsed,7.3);
click('pot-pause');advance(400);assert.equal(g.get().kitchen.elapsed,7.3);assert.equal(g.get().wok.elapsed,2);
const r=g.get().order.drink;const barAct=(name,param)=>{const t=g.act(name,param);assert.ok(t.ok,t.message);bar.onChange(t.state)};
r.components.forEach(c=>{for(let ml=0;ml<c.ml;ml+=5)barAct('barPour',{id:c.id,ml:5})});
barAct('barIce',r.ice);for(let i=0;i<r.mix;i++)barAct('barMix');
barAct('barFinish');bar.onDone(g.get());assert.equal(bar,null,'bar was unmounted by completion callback');
click('station-wok');drag([304,83],[154,82]);assert.deepEqual([...g.get().wok.ingredients],['egg','tomato']);
advance(500);window.emit('blur',window);assert.equal(g.get().wok.elapsed,2.5);
advance(10000);assert.equal(g.get().wok.elapsed,2.5,'wok gained heat in background');
click('wok-pause');advance(500);ui.suspend();assert.equal(frames.size,0);
advance(10000);open();advance(1000);assert.equal(g.get().wok.elapsed,3,'closed or restored station cooked food');
node('.nk-wok-scene');click('wok-pause');host.emit('keydown',node('.nk-scene'),{key:' '});
click('station-noodles');advance(1900);click('station-wok');click('wok-toss');advance(2100);click('wok-finish');
assert.equal(g.get().wok.elapsed,7);assert.equal(g.get().wok.tosses,3);assert.ok(g.get().wok.result.score>=82);
assert.equal(g.get().kitchen.elapsed,7.3,'paused noodle pot heated during another station');click('wok-next');
stroke('lift',196,64,28);assert.equal(g.get().kitchen.stage,'mix');
change('salt',1);let salt=cmd('salt');host.emit('pointerdown',salt);advance(760);host.emit('pointerup',salt);
assert.equal(g.get().kitchen.salt,3,'press and hold did not dispense 4 half portions');advance(1000);assert.equal(g.get().kitchen.salt,3);
host.emit('click',cmd('oil'),{detail:0});assert.equal(g.get().kitchen.oil,4,'keyboard dose');
change('stock',75);host.emit('click',cmd('water'),{detail:0});assert.equal(g.get().kitchen.stock,70);
click('serve');assert.ok(receipt);assert.equal(receipt.recipe.cutCount,3);assert.equal(receipt.recipe.stock,70);
assert.equal(frames.size,0,'animation kept running after serve');assert.equal(repeats.size,0,'pouring timer survived kitchen close');
g.act('next');g.act('accept');open();click('slice');click('slice');click('slice');click('drop');click('station-wok');
advance(1200);click('pot-lift');assert.equal(g.get().kitchen.stage,'mix','noodle pot could not be lifted from wok');
assert.ok(node('.nk-wok-scene'));ui.suspend();assert.equal(frames.size,0);
console.log('PASS: cutter gestures, noodle flame, spatula and tray drags, duplicate/cancelled input, exact simultaneous clocks, pause/reopen and visibility freezes, formula-driven wok success, bar callbacks, direct cross-station noodle lift, held seasoning and complete serving.');
