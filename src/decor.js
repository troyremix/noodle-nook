(() => {
  'use strict';
  const tabs = {
    front: {name:'门面陈设', shelf:'陈设样本', icon:'leaf'},
    build: {name:'建筑扩建', shelf:'建筑图册', icon:'hammer'},
    home: {name:'二楼起居', shelf:'房间家具', icon:'store'},
    neighbors: {name:'街坊往来', shelf:'巷口街坊', icon:'guest'}
  };
  const neighbors = {
    florist:{name:'隔壁花店', person:'小林', sprite:'guest-lin',x:.08,y:.70},
    post:{name:'巷口邮局',person:'周伯',sprite:'guest-zhou',x:.91,y:.70}
  };
  const washes={front:'#e8e9d5',build:'#eedfcb',home:'#e7e4d7'};
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon=n=>'<i data-icon="'+n+'" aria-hidden="true"></i>';
  const option=(name,value)=>' data-de-'+name+'="'+esc(value)+'"';
  const findItem=id=>window.ShopEstate.items.find(i=>i.id===id);
  const thumb=(i,variant=0)=>'<span class="de-thumb" style="--wash:'+washes[i.category]+'"><canvas data-de-art="'+esc(i.id)+'" data-variant="'+variant+'" aria-hidden="true"></canvas></span>';
  let live=null;

  function paint(root){
    if(window.paintAssets)window.paintAssets(root);
    root.querySelectorAll('[data-de-art]').forEach(c=>window.drawDecorSprite(c,c.dataset.deArt,Number(c.dataset.variant)||0));
  }
  function tabItems(a){return window.ShopEstate.items.filter(i=>i.category===a.tab)}
  function item(a){return findItem(a.selected[a.tab])}
  function placement(s,id){return s.estate?.placements?.[id]}
  function choose(a,id){
    const i=findItem(id);
    if(!i)return;
    const existing=placement(a.state,i.id);
    a.tab=i.category;a.room=false;a.selected[a.tab]=i.id;
    a.draft={id:i.id,slot:existing?.slot||i.slots[0].id,variant:existing?.variant||0};
    a.before=false;
  }
  function openTab(a,tab){
    if(!tabs[tab])return;
    a.tab=tab;a.before=false;a.zoom=false;a.room=tab==='home';
    if(tab!=='neighbors'&&!a.room)choose(a,a.selected[tab]||tabItems(a)[0]?.id);
    show(a);
  }
  function persisted(a){return a.state.upgrades?.includes(a.draft?.id)}
  function delta(a){
    if(a.tab==='neighbors'||a.room)return false;
    const old=placement(a.state,a.draft.id);
    return !old||old.slot!==a.draft.slot||old.variant!==a.draft.variant;
  }
  function canCompare(a){
    if(a.tab==='neighbors'||a.room)return false;
    if(delta(a))return true;
    return a.lastChange?.id===a.draft.id;
  }
  function renderWorld(canvas,s,view){
    const evening=['summary','ending'].includes(s.phase);
    window.drawShop(canvas,{
      ...s,view,weather:s.weather?.id||s.weather||'clear',evening,
      guest:evening?'':(s.guest?.id||'')
    });
  }
  function artSnapshot(a){
    if(a.tab==='neighbors'||a.room)return a.state;
    if(a.before)return !delta(a)&&a.lastChange?.id===a.draft.id?a.lastChange.previous:a.state;
    return delta(a)?window.ShopEstate.preview(a.state,a.draft):a.state;
  }
  function iconOnMap(s,active,neighbor=false){
    return '<button type="button" class="de-pin '+(active?'active':'')+'" style="left:'+s.x*100+'%;top:'+s.y*100+'%"'+option(neighbor?'neighbor':'slot',s.id)+' aria-label="'+esc(s.name)+'" title="'+esc(s.name)+'" aria-pressed="'+!!active+'"><span></span></button>';
  }
  function updateStage(a){
    const neighborhood=a.tab==='neighbors',i=neighborhood||a.room?null:item(a),s=a.state;
    const view=a.room||i?.view==='home'?'home':'street';
    const selected=i?.slots.find(p=>p.id===a.draft.slot)||(neighborhood?neighbors[a.neighbor]:null);
    const points=i?.slots||(neighborhood?Object.entries(neighbors).map(([id,v])=>({id,...v})):[]);
    const scene=a.root.querySelector('.de-camera'),layer=scene.querySelector('.de-layer');
    const compare=canCompare(a);
    const title=neighborhood?'巷口街坊':view==='home'?(s.upgrades.includes('loft')?'二楼起居室':'二楼规划图'):'小馆街景';
    a.root.querySelector('[data-de-title]').textContent=title;
    const b=a.root.querySelector('[data-de-action=compare]');
    b.disabled=!compare;b.setAttribute('aria-pressed',String(a.before));b.textContent=a.before?'看布置后':'看布置前';b.hidden=neighborhood||a.room;
    const zoom=a.root.querySelector('[data-de-action=zoom]');
    zoom.textContent=a.zoom?'看全景':'看近景';zoom.setAttribute('aria-pressed',String(a.zoom));
    scene.classList.toggle('movable',!!(i?.slots.length>1)&&!a.before);
    scene.dataset.compare=String(a.before);
    layer.classList.toggle('zoom',a.zoom);
    // Keep the framing on the chosen spot for both sides of a comparison.
    layer.style.setProperty('--cx',(selected?.x??.5)*100+'%');
    layer.style.setProperty('--cy',(selected?.y??.5)*100+'%');
    renderWorld(layer.querySelector('canvas'),artSnapshot(a),view);
    const movable=neighborhood||points.length>1;
    layer.querySelector('.de-spots').innerHTML=movable?points.map(p=>iconOnMap(p,p.id===(neighborhood?a.neighbor:a.draft.slot),neighborhood)).join(''):'';
    const badge=a.root.querySelector('.de-scene-badge');
    badge.textContent=a.before?'布置前':neighborhood?'街区现状':a.room?(s.upgrades.includes('loft')?'我的住家':'住家预览'):delta(a)?'试摆预览':'已布置';
    const foot=a.root.querySelector('.de-scene-foot');
    const hint=a.before?'与试摆使用同一视角':neighborhood?'点选街坊，查看今天能办的事':a.room?'从房间家具中选一件试摆':movable?'拖动物件到圆点，或点选位置':i.category==='build'?'选择建筑样式，确认后动工':'可切换样式查看效果';
    foot.innerHTML='<span>'+esc(hint)+'</span><b>'+esc(selected?.name||'')+'</b>';
  }
  function buildCatalog(a){
    if(a.tab==='neighbors'){
      return Object.entries(neighbors).map(([id,n])=>{
        const visits=a.state.estate?.neighbors?.[id]?.count||0;
        return '<button class="de-sample de-neighbor-card"'+option('neighbor',id)+' aria-pressed="'+(id===a.neighbor)+'"><span class="de-thumb"><canvas data-sprite="'+n.sprite+'" aria-hidden="true"></canvas></span><span><b>'+n.name+'</b><small>'+n.person+' · 已往来 '+visits+' 次</small></span>'+icon('arrow')+'</button>';
      }).join('');
    }
    return tabItems(a).map(i=>{
      const old=placement(a.state,i.id);
      const owned=a.state.upgrades.includes(i.id);
      const cost=owned?'已添置':i.price===0?'开张赠礼':i.price+' 枚';
      return '<button class="de-sample"'+option('item',i.id)+' aria-pressed="'+(!a.room&&i.id===a.draft?.id)+'" title="'+esc(i.name)+'">'+thumb(i,old?.variant||0)+'<span><b>'+esc(i.name)+'</b><small class="'+(owned?'owned':'')+'">'+esc(cost)+'</small></span></button>';
    }).join('');
  }
  function field(label,key,options,current,artId){
    if(options.length<2)return '';
    return '<div class="de-field"><span>'+label+'</span><div class="de-chips">'+options.map(p=>'<button class="de-chip'+(artId?' de-style-chip':'')+'"'+option(key,p.id)+' aria-pressed="'+(p.id===current)+'">'+(artId?'<canvas data-de-art="'+esc(artId)+'" data-variant="'+p.id+'" aria-hidden="true"></canvas>':'')+esc(p.name)+'</button>').join('')+'</div></div>';
  }
  function buildControl(a){
    const s=a.state,E=window.ShopEstate;
    if(a.room){
      const owned=s.upgrades.includes('loft'),r=E.stayStatus(s);
      return '<div class="de-headrow">'+thumb(findItem('loft'),placement(s,'loft')?.variant||0)+'<div><h3>'+(owned?'店主的住家':'二楼住家规划')+'</h3><p>'+esc(owned?'已添置 '+r.comfort+' 件家具，在家歇过 '+r.stays+' 晚。':'加盖二楼后，店主就能住在小馆楼上。先看看房间或挑家具试摆。')+'</p></div></div><div class="de-commands"><span class="de-msg" role="status">'+esc(r.ok?r.description:r.message)+'</span>'+(owned?'<button class="de-primary" data-de-action="stay" '+(r.ok?'':'disabled')+'>'+esc(r.label)+'</button>':'<button class="de-primary" data-de-item="loft">看二楼加建图</button>')+'</div>';
    }
    if(a.tab==='neighbors'){
      const n=neighbors[a.neighbor],r=E.neighborStatus(s,a.neighbor);
      const need=r.ok||r.done?null:findItem(a.neighbor==='florist'?'plant':'parking');
      return '<div class="de-headrow"><span class="de-thumb"><canvas data-sprite="'+n.sprite+'" aria-hidden="true"></canvas></span><div><h3>'+n.name+' · '+n.person+'</h3><p>'+esc(r.description)+'</p></div></div><div class="de-commands"><span class="de-msg">'+esc(r.ok?'今天可以帮忙。':r.message)+'</span>'+(need?'<button class="de-req"'+option('item',need.id)+'>查看'+esc(need.name)+'</button>':'')+'<button class="de-primary" data-de-action="visit" '+(r.ok?'':'disabled')+'>'+esc(r.label||'拜访街坊')+'</button></div>';
    }
    const i=item(a),d=a.draft,q=E.quote(s,d),owned=persisted(a),changed=delta(a),ready=q.ok&&changed&&!a.before;
    const unmet=(i.requires||[]).find(id=>!s.upgrades.includes(id));
    const name=i.category==='build'?'按图动工':owned?'保存布置':'摆在这里';
    const label=!changed?'已布置':owned?name+' · 免费':name+(q.cost?' · '+q.cost+' 枚':' · 免费');
    let text=a.before?'正在查看布置前的样子。':!changed?'已经摆好，可换位置或样式。':!q.ok?q.message:owned?'挪位置、换样式都免费。':q.cost<i.price?'已抵扣住宿节省的 '+(i.price-q.cost)+' 枚。':q.cost?'确认后从钱包扣除 '+q.cost+' 枚。':'这件开张赠礼可以免费摆放。';
    let extra='';
    if(i.id==='lamp'&&owned){
      extra='<div class="de-special"><div><b>门前灯绳</b><small>'+(s.lampLit?'暖灯亮着':'暖灯熄着')+'</small></div><button class="de-btn" data-de-action="light">'+(s.lampLit?'拉灭门灯':'拉亮门灯')+'</button></div>';
    }else if(a.tab==='home'){
      extra='<div class="de-special"><div><b>店主起居</b><small>收起试摆，回房看看已经添置的家具。</small></div><button class="de-btn" data-de-tab="home">回到房间</button></div>';
    }else if(i.id==='loft'&&owned){
      extra='<div class="de-special"><div><b>店主的二楼</b><small>进屋看看房间，把新添的家具摆好。</small></div><button class="de-btn" data-de-tab="home">上楼回家</button></div>';
    }else if(i.id==='parking'&&owned){
      extra='<div class="de-special"><div><b>车位预约</b><small>挑一位街坊来停靠，也可以去邮局交接邮包。</small></div><button class="de-btn" data-alley="parking">翻预约牌</button><button class="de-btn" data-de-route="post">去邮局找周伯</button></div>';
    }else if(i.id==='balcony'&&owned){
      extra='<div class="de-special"><div><b>阳台香草园</b><small>移盆、浇水、剪叶，送去后厨。</small></div><button class="de-btn" data-alley="garden">照看花盆</button></div>';
    }else if((i.id==='plant'||i.id==='flowerbox')&&owned){
      extra='<div class="de-special"><div><b>街坊来往</b><small>花铺的小林请你一起照料花苗。</small></div><button class="de-btn" data-de-route="florist">去花铺找小林</button></div>';
    }
    return '<div class="de-headrow">'+thumb(i,d.variant)+'<div><h3>'+esc(i.name)+'</h3><p>'+esc(i.description)+'</p></div></div>'+
      field('位置','slot',i.slots,d.slot)+field('样式','variant',i.variants.map((name,id)=>({name,id})),d.variant,i.id)+
      '<div class="de-commands"><span class="de-msg" role="status">'+esc(text)+'</span>'+(unmet?'<button class="de-req"'+option('item',unmet)+'>查看'+esc(findItem(unmet)?.name)+'</button>':'')+
      '<button class="de-primary" data-de-action="commit" '+(ready?'':'disabled')+'>'+esc(label)+'</button></div>'+extra;
  }
  function updateControls(a){
    const box=a.root.querySelector('.de-control');
    box.innerHTML=buildControl(a);paint(box);
  }
  function show(a){
    const scroller=a.root.querySelector('.de-samples');
    const offset=scroller?.scrollLeft||0;
    const tab=tabs[a.tab],count=a.tab==='neighbors'?Object.keys(neighbors).length:tabItems(a).length;
    a.root.innerHTML='<div class="de-tabs" role="group" aria-label="布置类别">'+Object.entries(tabs).map(([key,t])=>'<button'+option('tab',key)+' aria-pressed="'+(key===a.tab)+'">'+icon(t.icon)+esc(t.name)+'</button>').join('')+'</div>'+
      '<div class="de-grid"><section class="de-stage"><div class="de-toolbar"><h2>'+icon('pin')+'<span data-de-title></span></h2><div><button class="de-btn" data-de-action="compare"></button><button class="de-btn" data-de-action="zoom"></button></div></div><div class="de-camera"><div class="de-layer"><canvas role="img" aria-label="布置实景预览"></canvas><div class="de-spots"></div></div><span class="de-scene-badge"></span></div><div class="de-scene-foot"></div></section>'+
      '<aside class="de-catalog"><div class="de-catalog-head"><h2>'+tab.shelf+'</h2><span>'+count+(a.tab==='neighbors'?' 户':' 款')+'</span></div><div class="de-samples">'+buildCatalog(a)+'</div></aside><section class="de-control" aria-label="布置详情">'+buildControl(a)+'</section></div>';
    paint(a.root);updateStage(a);
    a.root.querySelector('.de-samples').scrollLeft=offset;
  }
  function edit(a,key,value){
    if(a.tab==='neighbors')return;
    const i=item(a);
    if(key==='slot'&&!i.slots.some(p=>p.id===value))return;
    if(key==='variant'&&(!Number.isInteger(value)||value<0||value>=i.variants.length))return;
    if(a.draft[key]===value&&!a.before)return;
    a.before=false;a.draft[key]=value;updateStage(a);updateControls(a);
  }
  function apply(a,action,param){
    const old=a.state,result=a.game.act(action,param);
    if(!result.ok){a.toast?.(result.message);return}
    a.state=result.state||a.game.get();a.before=false;
    if(action==='place')a.lastChange={id:a.draft.id,previous:old};
    a.chime?.(action==='place'?'buy':action==='light'?'light':'day');
    show(a);a.onChange?.();a.toast?.(result.message||'已保存');
    if(action==='place')a.root.querySelector('.de-stage')?.classList.add('de-place-flash');
  }
  function picked(a,target){
    if(target.dataset.deRoute&&neighbors[target.dataset.deRoute]){a.neighbor=target.dataset.deRoute;openTab(a,'neighbors');return}
    if(target.dataset.deTab){openTab(a,target.dataset.deTab);return}
    if(target.dataset.deItem){choose(a,target.dataset.deItem);show(a);return}
    if(target.dataset.deNeighbor){a.neighbor=target.dataset.deNeighbor;show(a);return}
    if(target.dataset.deSlot){edit(a,'slot',target.dataset.deSlot);return}
    if(target.dataset.deVariant!=null){edit(a,'variant',Number(target.dataset.deVariant));return}
    switch(target.dataset.deAction){
      case 'compare': if(canCompare(a)){a.before=!a.before;updateStage(a);updateControls(a)}break;
      case 'zoom': a.zoom=!a.zoom;updateStage(a);break;
      case 'commit': if(!a.before&&delta(a))apply(a,'place',{...a.draft});break;
      case 'light':apply(a,'light');break;
      case 'visit':apply(a,'visit',a.neighbor);break;
      case 'stay':apply(a,'stay');break;
    }
  }
  function slotAt(a,e){
    const c=a.root.querySelector('.de-camera'),v=c.getBoundingClientRect();
    if(e.clientX<v.left||e.clientX>v.right||e.clientY<v.top||e.clientY>v.bottom)return null;
    const b=c.querySelector('.de-layer').getBoundingClientRect();
    let best=null,distance=Infinity;
    for(const p of item(a).slots){
      const dx=e.clientX-(b.left+p.x*b.width),dy=e.clientY-(b.top+p.y*b.height);
      const n=dx*dx+dy*dy;
      if(n<distance){best=p;distance=n}
    }
    return best;
  }
  function ownedAt(a,e){
    if(e.target.closest('.de-pin')||a.before)return null;
    const layer=a.root.querySelector('.de-layer').getBoundingClientRect();
    const x=(e.clientX-layer.left)*560/layer.width,y=(e.clientY-layer.top)*294/layer.height;
    const view=a.tab==='home'?'home':'street';
    const picture=window.ShopEstate.layout(artSnapshot(a));
    let best=null,bestDistance=Infinity;
    for(const p of picture){
      if(p.view!==view||!a.state.upgrades.includes(p.id))continue;
      const dx=x-p.x*560,dy=y-p.y*294+8;
      const d=dx*dx+dy*dy;
      if(Math.abs(dx)<=13&&Math.abs(dy)<=13&&d<bestDistance){best=p.id;bestDistance=d}
    }
    return best;
  }
  function setupPointer(a){
    const root=a.root,signal=a.abort.signal;
    const ghost=document.createElement('div');ghost.className='de-pointer-ghost';document.body.append(ghost);a.ghost=ghost;
    const clear=()=>{a.drag=null;ghost.style.display='none';root.querySelector('.de-camera')?.classList.remove('dragging')};
    root.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary||a.tab==='neighbors')return;
      const card=e.target.closest('.de-sample[data-de-item]'),canvas=e.target.closest('.de-camera');
      const hit=canvas?ownedAt(a,e):null;
      if(!card&&!hit&&(!canvas||a.room||a.before||item(a).slots.length<2))return;
      a.drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,id:card?.dataset.deItem||hit||a.draft.id,hit,source:card?'card':'world',active:false,original:{...a.draft},wasRoom:a.room,wasBefore:a.before};
    },{signal});
    window.addEventListener('pointermove',e=>{
      const d=a.drag;if(!d||e.pointerId!==d.pointer)return;
      if(!d.active){
        if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;
        d.active=true;
        if((d.source==='card'||d.hit)&&(a.room||a.draft?.id!==d.id)){choose(a,d.id);show(a)}
        root.setPointerCapture?.(e.pointerId);root.querySelector('.de-camera')?.classList.add('dragging');
        ghost.textContent=item(a).name;ghost.style.display='block';
      }
      ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
      const slot=slotAt(a,e);if(slot)edit(a,'slot',slot.id);
    },{signal});
    window.addEventListener('pointerup',e=>{
      const d=a.drag;if(!d||e.pointerId!==d.pointer)return;
      if(d.active){
        const slot=slotAt(a,e);
        if(slot)edit(a,'slot',slot.id);
        else if(d.wasRoom)openTab(a,'home');
        else{choose(a,d.original.id);a.draft=d.original;a.before=d.wasBefore;show(a)}
        a.suppressClick=performance.now()+250;
        if(root.hasPointerCapture?.(e.pointerId))root.releasePointerCapture(e.pointerId);
      }else if(d.hit&&(a.room||d.hit!==a.draft?.id)){choose(a,d.hit);show(a)}
      clear();
    },{signal});
    window.addEventListener('pointercancel',e=>{
      const d=a.drag;if(!d||d.pointer!==e.pointerId)return;
      if(d.active&&d.wasRoom)openTab(a,'home');
      else if(d.active){choose(a,d.original.id);a.draft=d.original;a.before=d.wasBefore;show(a)}
      clear()
    },{signal});
  }
  function destroy(){
    if(!live)return;
    live.abort.abort();live.ghost?.remove();live.root.remove();live=null;
  }
  function render(options){
    const {host,game}=options;if(!host||!game)return;
    if(live&&live.host===host){
      const a=live;Object.assign(a,options);a.state=game.get();
      if(neighbors[options.initialNeighbor])a.neighbor=options.initialNeighbor;
      if(options.initialItem&&findItem(options.initialItem))choose(a,options.initialItem);
      else if(tabs[options.initialTab]&&options.initialTab!==a.tab){openTab(a,options.initialTab);return}
      show(a);return;
    }
    destroy();
    const root=document.createElement('div');root.className='de-editor';host.append(root);
    const a={...options,root,abort:new AbortController(),state:game.get(),selected:{},tab:'front',neighbor:neighbors[options.initialNeighbor]?options.initialNeighbor:'florist',before:false,zoom:false,suppressClick:0};live=a;
    root.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b||b.disabled||performance.now()<a.suppressClick)return;
      const keyboard=e.detail===0;
      const attr=Array.from(b.attributes).find(attribute=>attribute.name.startsWith('data-de-'));
      picked(a,b);
      if(keyboard&&attr&&!b.isConnected){
        const next=Array.from(root.querySelectorAll('button')).find(node=>!node.disabled&&node.getAttribute(attr.name)===attr.value);
        (next||root.querySelector('.de-tabs [aria-pressed=true]'))?.focus({preventScroll:true});
      }
    },{signal:a.abort.signal});
    setupPointer(a);
    const initial=findItem(options.initialItem||options.selectId);
    if(initial){choose(a,initial.id);show(a)}
    else openTab(a,tabs[options.initialTab]?options.initialTab:options.initialView==='home'?'home':'front');
  }
  window.DecorEditor={render,destroy};
})();
