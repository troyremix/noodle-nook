(() => {
  'use strict';
  const F=window.RiverFerry,A=window.FerryArt;
  const ui={tab:'dock',to:'willow',route:'channel',pax:1,freight:1,pieceId:null,helm:50,pace:'slow',
    kind:'bench',index:null,cell:null,vertical:false,part:'hull',kit:'scrap',aim:50,log:null};
  let ctx,state,frame=0,last=0,phase=0,drawScene,seenTrip='',seenBoat='',repairKey='',seenRepair=false;
  const host=()=>ctx.host,find=q=>host().querySelector(q);
  const pad=n=>String(n).padStart(2,'0'),amt=n=>n+' 枚';
  const escapeName=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button=(act,label,value='',opts={})=>`<button type="button" data-fr="${act}" data-v="${value}"${opts.on==null?'':' aria-pressed="'+opts.on+'"'}${opts.off?' disabled':''}${opts.cls?' class="'+opts.cls+'"':''}>${label}</button>`;
  const choice=(act,key,name,body,active)=>button(act,`<b>${name}</b><small>${body}</small>`,key,{on:active});
  const head=(name,meta='')=>`<div class="fr-head"><h2>${name}</h2>${meta?'<small>'+meta+'</small>':''}</div>`;
  const tabNames={dock:'码头',cabin:'造船舱',yard:'修船坞',log:'航行簿'};
  const tabs=()=>`<nav class="fr-tabs" aria-label="船行事务">${Object.entries(tabNames).map(([k,n])=>button('tab',n,k,{on:k===ui.tab,off:k!=='dock'&&k!=='log'&&!!state.ferry.voyage})).join('')}</nav>`;
  function pause(){cancelAnimationFrame(frame);frame=0;drawScene=null}
  function animate(now){
    if(!drawScene||document.hidden||host().hidden){frame=0;return}
    if(now-last>235){drawScene(++phase);last=now}
    frame=requestAnimationFrame(animate);
  }
  function wake(){
    if(drawScene&&!frame&&ctx.motion&&!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(animate);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else if(ctx)wake()});
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);frame=0});
  window.addEventListener('pageshow',()=>{if(ctx)wake()});
  function resetGrid(){ui.index=null;ui.cell=null;ui.vertical=false}
  function hero(b,sky,v){
    const loc=v?F.ports[v.from].short+' → '+F.ports[v.to].short:F.ports[b.port].name;
    return `<figure class="fr-figure"><div class="fr-waterside"><canvas data-fr-scene role="img" aria-label="${F.skies[sky].name}中的${F.ports[b.port].name}和${F.hulls[b.type].name}"></canvas><span class="fr-weather"><i data-icon="${sky==='rain'?'rain':sky==='mist'?'cloud':'sun'}"></i>${F.skies[sky].name}</span></div>
      <figcaption><div><small>${v?'正在行船':'当前停泊'}</small><strong>${loc}</strong></div><div class="fr-capname"><i></i>${F.hulls[b.type].name}</div></figcaption></figure>`;
  }
  function summary(b){
    const c=F.capacity(b),f=state.ferry;
    return `<div class="fr-rackinfo"><span><b>${c.seats}</b> 客位</span><span><b>${c.cargo}</b> 货位</span><span><b>${c.load}</b> 总载重</span><span><b>${f.trips}</b> 已行航次</span></div>`;
  }
  function reportLine(a){return `${F.ports[a.from].short} → ${F.ports[a.to].short} · ${a.pax} 客 / ${a.boxes} 货`;}
  function lastTrip(f){
    const a=f.log.at(-1);
    if(!a)return '';
    const guest=a.guest&&state.inn.ferryGuests[a.guest]===a.id;
    return `<div class="fr-arrived"><div><small>上班到埠 · 第 ${pad(a.id)} 班</small><p>${reportLine(a)}，入账 <b>${amt(a.total)}</b>。</p>${guest?'<p>'+F.guestName(a.guest)+'拿着这班船票，在河畔客栈等房。</p>':''}</div>${guest?'<button class="fr-text" data-nav="inn">去前台接客 ↗</button>':button('receipt','看这张水单',a.id,{cls:'fr-text'})}</div>`;
  }
  function selector(label,act,quantity,max,note){
    return `<div class="fr-loadrow"><div><strong>${label}</strong><small>${note}</small></div><div class="fr-stepper"><button type="button" data-fr="amount" data-v="${act}:-1" aria-label="减少${label}" ${quantity===0?'disabled':''}>−</button><output aria-label="${label}数量">${quantity}</output><button type="button" data-fr="amount" data-v="${act}:1" aria-label="增加${label}" ${quantity>=max?'disabled':''}>＋</button></div></div>`;
  }
  function sailingTicket(b,f){
    const o=F.order(state,ui.to),c=F.capacity(b),p=F.ports[b.port];
    const reason=F.restriction(state,ui.to,ui.route,ui.pax,ui.freight);
    const pot=window.Pottery,stock=b.port==='kiln'?state.pottery.owned.filter(item=>pot.inStorage(state.pottery,item)):[];
    if(!ui.freight||!stock.some(item=>item.id===ui.pieceId))ui.pieceId=null;
    const sale=stock.length&&ui.freight?`<label class="fr-consign">随船代售 <select data-fr-piece><option value="">只运码头的货物</option>${stock.map(item=>'<option value="'+item.id+'" '+(item.id===ui.pieceId?'selected':'')+'>'+escapeName(item.name)+'</option>').join('')}</select></label>`:'';
    const piece=stock.find(item=>item.id===ui.pieceId);
    return `<article class="fr-ticket"><div class="fr-tickethead"><div><small>${F.ports[b.port].name} · 发船</small><h2>配这一班船</h2></div><span class="fr-serial">№ ${pad(f.trips+1)}</span></div>
    <fieldset><legend>要去哪里</legend><div class="fr-choices">${Object.entries(F.ports).filter(([k])=>k!==b.port).map(([k,v])=>button('to',v.name,k,{on:k===ui.to})).join('')}</div></fieldset>
    <fieldset><legend>选水路</legend><div class="fr-choices">${Object.entries(F.routes).map(([k,v])=>choice('route',k,v.name,v.time+' 段水路'+(k==='reed'?' · 近而窄':' · 宽而稳'),k===ui.route)).join('')}</div></fieldset>
    <div class="fr-loading"><div class="fr-minihead"><b>配载</b><small>已用 ${ui.pax+ui.freight} / ${c.load} 载重</small></div>
    ${selector('旅客','pax',ui.pax,Math.min(o.people,c.seats,c.load-ui.freight),(o.guest?F.guestName(o.guest)+'等':'赶集街坊')+' · 每位 '+amt(o.peopleFare))}
    ${selector(p.cargo,'freight',ui.freight,Math.min(o.freight,c.cargo,c.load-ui.pax),'每'+p.unit+' '+amt(o.cargoFare)+' · 码头有 '+o.freight+' '+p.unit)}</div>
    ${sale||''}${piece?'<p class="fr-smallnote">占本班一格货位，到埠出售这件作品。陶坊另收 '+amt(pot.market(piece))+'，平稳交货再加 8 枚。</p>':''}
    <div class="fr-fare"><span>约定船钱</span><b>${amt(o.peopleFare*ui.pax+o.cargoFare*ui.freight)}</b></div>
    ${reason?'<p class="fr-alert">'+reason+'</p>':''}${button('depart','解缆开船 →','',{cls:'fr-primary',off:!!reason})}</article>`;
  }
  function harbor(b,f){
    const sky=F.weather(f);
    return `<div class="fr-columns"><div class="fr-left">${hero(b,sky,null)}${summary(b)}
      <div class="fr-notice"><i data-icon="pin"></i><div><strong>今班水情 · ${F.skies[sky].name}</strong><p>${F.skies[sky].note}</p></div></div>
      ${lastTrip(f)}</div>${sailingTicket(b,f)}</div>`;
  }
  function crossing(b,v){
    const i=v.moves.length,n=F.routes[v.route].time,done=i===n;
    const storm=F.atSquall(v);
    const total=done?F.bill(b,v):null,q=done?null:F.pilot(b,v);
    const lastMove=v.moves.at(-1);
    const piece=window.Pottery.pieceById(state.pottery,v.pieceId);
    return `<div class="fr-columns fr-cross${storm?' fr-squall':''}"><div class="fr-left">${hero(b,v.sky,v)}
      <div class="fr-passage"><h3>${F.routes[v.route].name}</h3><ol>${F.routes[v.route].marks.map((m,j)=>'<li class="'+(j<i?'passed':j===i?'next':'')+'"><i></i>'+m+(j<i?(v.moves[j].safe?' · 稳过':' · 擦浅'):'')+'</li>').join('')}</ol></div></div>
      <article class="fr-ticket"><div class="fr-tickethead"><div><small>第 ${pad(v.id)} 班 · ${F.ports[v.to].name}</small><h2>${done?'到埠交船':storm?'白雨封河':q.mark}</h2></div><span class="fr-serial">${done?'到埠':(i+1)+' / '+n}</span></div>
      ${done?`<p>船已到系缆桩。船上有 ${v.pax} 位旅客、${v.freight} 件货。</p>${moneyRows(total)}${piece?'<p class="fr-smallnote">买家等着签收「'+escapeName(piece.name)+'」，陶款另计 '+amt(window.Pottery.market(piece)+(total.mishaps?2:8))+'。</p>':''}${button('dock','系缆收船钱 · '+amt(total.total),'',{cls:'fr-primary'})}`:
      storm?`<p>对岸的灯被雨吞没了。船上有 ${v.pax} 位客、${v.freight} 件货，篷布还剩 ${b.parts.canvas}% 完好。</p><div class="fr-stormchoices">${Object.entries(F.squalls).map(([k,o])=>button('squall','<b>'+o.name+'</b><small>'+o.note+'</small>',k,{off:k==='lash'&&!b.layout.some(m=>m.kind==='rack')})).join('')}</div>`:
      `<p>把船头对向两支红浮标之间。虚线是水流推过后的航迹。</p><div class="fr-pilot"><canvas data-fr-chart aria-label="航道预览，可点按或拖动改变舵位"></canvas></div>
      <div class="fr-current"><span>横流${q.drift>=0?'向右 →':'向左 ←'} ${Math.abs(q.drift)} 格</span><small>河标在 ${q.gate} 格</small></div>
      <label class="fr-range">舵位 <output data-helm-out>${ui.helm}</output><input data-fr-helm type="range" min="0" max="100" step="1" value="${ui.helm}"></label>
      <fieldset><legend>桨速</legend><div class="fr-choices">${choice('pace','slow','慢桨','多花一刻，容易过标',ui.pace==='slow')}${choice('pace','fast','快桨','省一刻，掌准再过',ui.pace==='fast')}</div></fieldset>
      ${lastMove?'<p class="fr-smallnote">'+(lastMove.safe?'上一段稳稳过了河标。':'上一段擦了浅滩，这段可以提前纠舵。')+'</p>':''}
      ${button('steer','划过'+q.mark+' →','',{cls:'fr-primary'})}`}</article></div>`;
  }
  function deckMap(b){
    const n=F.cols(b),moving=ui.index!=null?b.layout[ui.index]:null,ghost=ui.cell&&{kind:ui.kind,...ui.cell,vertical:ui.vertical};
    const valid=ghost&&F.fits(b,ghost,ui.index??-1);
    const buttons=Array.from({length:n*2},(_,i)=>{
      const x=i%n,y=Math.floor(i/n),item=b.layout.findIndex(m=>F.cells(m).some(([a,c])=>a===x&&c===y));
      const hit=ghost&&F.cells(ghost).some(([a,c])=>a===x&&c===y),sel=moving&&item===ui.index;
      const label=(y?'右舷':'左舷')+'第 '+(x+1)+' 格 · '+(item<0?'空格':F.fittings[b.layout[item].kind].name);
      return `<button type="button" data-fr="cell" data-v="${x},${y}" class="${hit?(valid?'good':'bad'):sel?'selected':''}" aria-label="${label}" title="${label}">${hit?(valid?'✓':'×'):''}</button>`;
    }).join('');
    return `<div class="fr-deck"><canvas data-fr-deck role="img" aria-label="俯视甲板和已安装的舱具"></canvas><div class="fr-grid" style="--cols:${n}">${buttons}</div></div>`;
  }
  function cabin(b){
    const f=state.ferry,c=F.capacity(b),m=ui.index==null?null:b.layout[ui.index];
    const kind=F.fittings[ui.kind],price=m||b.stock[ui.kind]?0:kind.price;
    const ghost=ui.cell&&{kind:ui.kind,...ui.cell,vertical:ui.vertical},valid=ghost&&F.fits(b,ghost,ui.index??-1);
    const other=Object.keys(f.boats).find(id=>id!==b.type);
    const under=ui.cell?ui.cell.y?'右舷':'左舷':'';
    return `<div class="fr-columns fr-cabin"><div class="fr-left"><article class="fr-panel">${head('船舱图',F.hulls[b.type].name)}${deckMap(b)}${summary(b)}
      <p class="fr-smallnote">上排左舷，下排右舷。点舱格试摆；要移动已装的舱具，先在下面点它。</p>
      <div class="fr-inventory">${b.layout.map((m,i)=>button('installed',F.fittings[m.kind].name+' · '+(m.y?'右':'左')+(m.x+1),i,{on:i===ui.index})).join('')}</div>
      <p class="fr-trim">配重${c.trim===0?'两侧均衡':c.trim>0?'偏右舷 '+c.trim+' 份':'偏左舷 '+Math.abs(c.trim)+' 份'}，会影响横流中的航迹。</p></article>
      <article class="fr-panel">${head('改船与添船')}<div class="fr-upgrades">${Object.entries(F.upgrades).map(([k,u])=>`<div><span><b>${u.name}</b><small>${u.note}</small></span>${button('upgrade',b.up.includes(k)?'已装':amt(u.price),k,{off:b.up.includes(k)||state.coins<u.price||!!f.repair})}</div>`).join('')}
      <div><span><b>${other?F.hulls[other].name:'双舱货驳'}</b><small>${other?'停在'+F.ports[f.boats[other].port].name:'四列甲板，初始能载 7 份客货。'}</small></span>${other?button('switch','换船',other,{off:!!f.repair}):button('buyBoat','购置 · 104 枚','',{off:state.coins<104||!!f.repair})}</div></div></article></div>
      <article class="fr-ticket"><div class="fr-tickethead"><div><small>船木作坊</small><h2>${m?'挪动舱具':'挑一张图纸'}</h2></div></div>
      <div class="fr-plans">${Object.entries(F.fittings).map(([k,o])=>button('plan',`<i style="--swatch:${o.color}"></i><span><b>${o.name}</b><small>${o.note} · 占 ${o.size} 格</small></span><em>${b.stock[k]?'库中 '+b.stock[k]:amt(o.price)}</em>`,k,{on:!m&&ui.kind===k})).join('')}</div>
      <div class="fr-fit"><b>${kind.name}</b><p>${m?'正在移动原件。':b.stock[ui.kind]?'从库房领用。':'新造需 '+amt(price)+'。'}${ui.cell?under+'第 '+(ui.cell.x+1)+' 格'+(valid?'可以安装。':'放不下。'):'点甲板选一个位置。'}</p>
      ${kind.size>1?button('rotate','转向 · '+(ui.vertical?'纵放 ↕':'横放 ↔')):''}${m?button('remove','拆回库房') : ''}</div>
      ${button('fit',m?'固定在新位置':price?'打造并安装 · '+amt(price):'装回船舱','',{cls:'fr-primary',off:!valid||state.coins<price||!!f.repair})}</article></div>`;
  }
  function yard(b){
    const j=state.ferry.repair,part=j?.part||ui.part,info=F.parts[part],val=b.parts[part],stage=j?.step||0;
    const targets=F.repairTargets(part),target=targets[stage];
    const condition=val===100?'这一处完好。下次靠岸，可以再来验船。':val<info.warnAt?info.symptom:'有轻微磨损，还能照常行船。完好度低于 '+info.warnAt+'% 就会影响航行。';
    const job=j&&`<div class="fr-workbench"><canvas data-fr-work role="img" aria-label="${info.name}修理台"></canvas>${stage?info.marks.map((mark,i)=>`<button type="button" class="fr-pin" data-fr="pin" data-v="${mark}" style="left:${6+mark*.88}%" aria-label="${info.steps[i+1]}">${i+1}</button>`).join(''):`<i class="fr-target" style="left:${6+target*.88}%"></i><i class="fr-guide" style="left:${6+ui.aim*.88}%"></i>`}</div>`;
    return `<div class="fr-columns"><div class="fr-left"><article class="fr-panel">${head('验船',F.hulls[b.type].name)}
      <div class="fr-diagnostics">${Object.entries(F.parts).map(([k,o])=>button('part',`<span><b>${o.name}</b><em>${b.parts[k]} / 100</em></span><i><i style="width:${b.parts[k]}%"></i></i>`,k,{on:k===part,off:!!j})).join('')}</div>
      ${j?job:hero(b,F.weather(state.ferry),null)}</article></div><article class="fr-ticket"><div class="fr-tickethead"><div><small>船坞木匠台</small><h2>${j?info.steps[stage]:'修一修'+info.name}</h2></div><span class="fr-serial">${j?(stage+1)+' / 3':val+'%'}</span></div>
      ${j?`<p>${stage===0?'移动铜色指针，和白色刻线重合。':'在修理台点第 '+stage+' 处标记，'+info.steps[stage]+'。'}</p>
      ${stage===0?`<label class="fr-range">对齐刻线 <output data-aim-out>${ui.aim}</output><input data-fr-aim type="range" min="0" max="100" step="1" value="${ui.aim}"></label><p class="fr-smallnote">白线在 ${target} 格。</p>${button('align','压住固定','',{cls:'fr-primary'})}`:''}
      ${button('stopRepair','收工退料','',{cls:'fr-text'})}`:
      `<p>${condition}</p><fieldset><legend>选修船材料</legend><div class="fr-choices">${choice('kit','scrap','回收旧料','免费 · 修复 24 点',ui.kit==='scrap')}${choice('kit','new','上好新料','9 枚 · 修复 58 点',ui.kit==='new')}</div></fieldset>
      ${button('startRepair','铺开工具','',{cls:'fr-primary',off:val===100||ui.kit==='new'&&state.coins<9})}`}</article></div>`;
  }
  function moneyRows(a){
    const rows=[['客票',a.travel],['运费',a.freight],['准点加赏',a.timely],['掌舵与茶钱',a.service],['货品成色',a.cargoBonus],['货损',-a.loss]];
    return `<dl class="fr-money">${rows.filter(([,v])=>v!==0).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+amt(v)+'</dd></div>').join('')}<div><dt>实收</dt><dd>${amt(a.total)}</dd></div></dl>`;
  }
  function logbook(f,b){
    const a=f.log.find(a=>a.id===ui.log)||f.log.at(-1);
    if(!a)return `<div class="fr-columns"><div>${hero(b,F.weather(f),null)}</div><article class="fr-ticket">${head('第一张航行水单')}<p>靠岸以后，这里会记下客货、船钱和磨损。往后可以翻看最近十六班。</p>${button('tab','去码头配船 →','dock',{cls:'fr-primary'})}</article></div>`;
    return `<div class="fr-columns"><article class="fr-panel">${head('往来航次','合计 '+f.trips+' 班 · 入账 '+amt(f.earned))}
      <div class="fr-loglist">${f.log.slice().reverse().map(q=>button('receipt',`<span>№ ${pad(q.id)}</span><div><b>${F.ports[q.from].short} → ${F.ports[q.to].short}</b><small>${q.pax} 客 / ${q.boxes} 货 · ${F.skies[q.sky].name}</small></div><em>+${q.total}</em>`,q.id,{on:q.id===a.id})).join('')}</div></article>
      <article class="fr-ticket"><div class="fr-tickethead"><div><small>第 ${pad(a.id)} 班 · ${F.hulls[a.boat].name}</small><h2>航行水单</h2></div><span class="fr-stamp">到埠</span></div>
      <p>${reportLine(a)}。行了 ${a.time} 刻，${a.mishaps?'擦浅 '+a.mishaps+' 次':'全程平安'}。${a.squall?'途中遇雨，'+F.squalls[a.squall].name+'。':''}${a.guest?F.guestName(a.guest)+'在客栈下船。':''}</p>${moneyRows(a)}
      ${a.sold?'<p>另收陶款 '+amt(a.sold.price)+'，买家签收了「'+escapeName(a.sold.name)+'」。这笔钱已记入陶坊。</p>':''}
      <p class="fr-smallnote">本班磨损 · 船底 −${a.wear.hull}　船舵 −${a.wear.rudder}　篷布 −${a.wear.canvas}</p></article></div>`;
  }
  function refresh(){
    const oldFocus=host().contains(document.activeElement)?document.activeElement:null;
    const focusKey=oldFocus?.dataset.fr,focusValue=oldFocus?.dataset.v;
    pause();state=ctx.game.get();const f=state.ferry,b=F.boat(f),v=f.voyage;
    if(seenBoat!==b.type){seenBoat=b.type;resetGrid()}
    if(ui.index!=null&&!b.layout[ui.index])resetGrid();
    if(!F.ports[ui.to]||ui.to===b.port)ui.to=b.port==='willow'?'kiln':'willow';
    const o=F.order(state,ui.to),c=F.capacity(b);
    ui.pax=Math.min(ui.pax,o.people,c.seats,c.load);ui.freight=Math.min(ui.freight,o.freight,c.cargo,c.load-ui.pax);
    if(v&&seenTrip!==v.id+':'+v.moves.length){seenTrip=v.id+':'+v.moves.length;ui.helm=50;}
    if(v&&['yard','cabin'].includes(ui.tab))ui.tab='dock';
    if(f.repair&&!seenRepair)ui.tab='yard';
    seenRepair=!!f.repair;
    if(f.repair&&repairKey!==f.repair.part+f.repair.step){repairKey=f.repair.part+f.repair.step;ui.aim=20}
    if(!f.repair)repairKey='';
    let content=ui.tab==='cabin'?cabin(b):ui.tab==='yard'?yard(b):ui.tab==='log'?logbook(f,b):v?crossing(b,v):harbor(b,f);
    host().innerHTML=tabs()+content;
    const canvas=find('[data-fr-scene]');
    if(canvas){drawScene=A.landscape(canvas,b,v?.sky||F.weather(f),v);drawScene(0);wake()}
    if(find('[data-fr-chart]'))A.chart(find('[data-fr-chart]'),b,v,ui.helm,ui.pace);
    if(find('[data-fr-deck]'))A.deck(find('[data-fr-deck]'),b);
    if(find('[data-fr-work]'))A.workbench(find('[data-fr-work]'),f.repair.part,f.repair.step);
    window.paintAssets?.(host());
    if(focusKey)Array.from(host().querySelectorAll('button[data-fr]')).find(el=>!el.disabled&&el.dataset.fr===focusKey&&el.dataset.v===focusValue)?.focus({preventScroll:true});
  }
  function command(cmd,props={}){
    const res=ctx.game.act('ferry',{cmd,...props,rev:state.ferry.rev});
    ctx.toast(res.message);if(res.ok){ctx.chime(cmd==='depart'||cmd==='dock'?'ferryBell':cmd==='steer'?'ebb':cmd==='squall'?'watch':'light');ctx.onChange()}
    return res.ok;
  }
  function setHelm(n){
    ui.helm=Math.max(0,Math.min(100,Math.round(n)));
    find('[data-fr-helm]').value=ui.helm;find('[data-helm-out]').value=ui.helm;
    A.chart(find('[data-fr-chart]'),F.boat(state.ferry),state.ferry.voyage,ui.helm,ui.pace);
  }
  function handle(e){
    const el=e.target.closest('button[data-fr]');if(!el||el.disabled)return;
    const act=el.dataset.fr,v=el.dataset.v,b=F.boat(state.ferry);
    switch(act){
      case 'tab':ui.tab=v;break;
      case 'to':ui.to=v;break;
      case 'route':ui.route=v;break;
      case 'pace':ui.pace=v;break;
      case 'kit':ui.kit=v;break;
      case 'part':ui.part=v;break;
      case 'amount':{const [key,d]=v.split(':');ui[key]+=Number(d);break}
      case 'depart':command(act,{to:ui.to,route:ui.route,pax:ui.pax,freight:ui.freight,guest:F.order(state,ui.to).guest,pieceId:ui.pieceId});break;
      case 'squall':command(act,{kind:v});break;
      case 'steer':command(act,{helm:ui.helm,pace:ui.pace});break;
      case 'dock':command(act);break;
      case 'receipt':ui.tab='log';ui.log=Number(v);break;
      case 'plan':resetGrid();ui.kind=v;break;
      case 'installed':{const m=b.layout[Number(v)];ui.index=Number(v);ui.kind=m.kind;ui.vertical=m.vertical;ui.cell={x:m.x,y:m.y};break}
      case 'rotate':ui.vertical=!ui.vertical;break;
      case 'cell':{const [x,y]=v.split(',').map(Number);ui.cell={x,y};break}
      case 'fit':if(command(act,{kind:ui.kind,index:ui.index,vertical:ui.vertical,...ui.cell}))resetGrid();break;
      case 'remove':if(command(act,{index:ui.index}))resetGrid();break;
      case 'upgrade':case 'switch':case 'buyBoat':command(act,{kind:v});break;
      case 'startRepair':command(act,{part:ui.part,kit:ui.kit});break;
      case 'stopRepair':command(act);break;
      case 'pin':case 'align':command('repairStep',{aim:act==='pin'?Number(v):ui.aim});break;
      default:return;
    }
    refresh();
  }
  function render(options){
    ctx=options;const h=host();
    h.onclick=handle;
    h.onchange=e=>{if(e.target.hasAttribute('data-fr-piece')){ui.pieceId=Number(e.target.value)||null;refresh();find('[data-fr-piece]')?.focus({preventScroll:true})}};
    h.oninput=e=>{
      if(e.target.hasAttribute('data-fr-helm'))setHelm(Number(e.target.value));
      if(e.target.hasAttribute('data-fr-aim')){
        ui.aim=Number(e.target.value);find('[data-aim-out]').value=ui.aim;find('.fr-guide').style.left=(6+ui.aim*.88)+'%';
      }
    };
    const point=(canvas,e)=>{const box=canvas.getBoundingClientRect();setHelm(((e.clientX-box.left)/box.width*480-43)/3.94)};
    h.onpointerdown=e=>{const c=e.target.closest('[data-fr-chart]');if(!c)return;e.preventDefault();c.setPointerCapture(e.pointerId);point(c,e)};
    h.onpointermove=e=>{const c=e.target.closest('[data-fr-chart]');if(c?.hasPointerCapture(e.pointerId))point(c,e)};
    refresh();
  }
  window.FerryUI={render,pause};
})();
