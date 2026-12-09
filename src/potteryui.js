(() => {
  'use strict';
  const P=window.Pottery, A=window.ClayArt;
  const steps={shape:'拉坯',glaze:'施釉',kiln:'烧窑',ready:'出窑'};
  const tabs={bench:'制陶台',gallery:'作品与回笺',upgrades:'窑院添置'};
  const glazeSwatches={jade:'#76a992',indigo:'#406c99',honey:'#d79a4d',plum:'#ab718a',ash:'#dedfce'};
  const inkSwatches={cream:'#faf0cf',cobalt:'#315783',iron:'#783e30'};
  const ui={tab:'bench',client:null,freeForm:'bowl',clay:'buff',band:4,ink:'cream',tool:'dot',owned:null,seal:null,
    page:0,turn:0,name:'',nameId:null,notice:''};
  let bound,shown,gesture,preview,kilnPreview,frame=0;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const amt=n=>n+' 枚';
  function btn(action,label,id='',o={}){
    return '<button type="button" class="pt-btn '+(o.cls||'')+'" data-pot="'+action+'" data-id="'+esc(id)+'"'+
      (o.active===undefined?'':' aria-pressed="'+o.active+'"')+(o.disabled?' disabled':'')+'>'+label+'</button>';
  }
  function swatch(color,label){return '<i class="pt-swatch" style="--sample:'+color+'"></i>'+label}
  function field(title,body){return '<fieldset class="pt-field"><legend>'+title+'</legend><div class="pt-options">'+body+'</div></fieldset>'}
  function thumb(type,id,name){return '<canvas class="pt-thumb" data-pt-thumb="'+type+'" data-id="'+esc(id)+'" role="img" aria-label="'+esc(name)+'"></canvas>'}
  function scene(kind,title,caption,interactive=false){
    return '<figure class="pt-photo"><canvas width="480" height="264" data-pot-scene="'+kind+'"'+(interactive?' class="pt-hand" tabindex="0" aria-describedby="pt-instruction"':'')+
      ' role="img" aria-label="'+title+'"></canvas><figcaption><strong>'+title+'</strong><span>'+caption+'</span></figcaption></figure>';
  }
  function toolbar(a){
    return '<div class="pt-toolbar"><div class="pt-tabs" aria-label="工坊区域">'+Object.entries(tabs).map(([id,n])=>btn('tab',n,id,{active:ui.tab===id})).join('')+
      '</div><div class="pt-totals">出窑 <b>'+a.fired+'</b> 件<span>·</span>陶器入账 <b>'+a.income+'</b> 枚</div></div>';
  }
  function welcome(){
    return '<div class="pt-grid pt-welcome">'+scene('studio','河湾窑院','河岸西头 · 阿禾的陶器工坊')+
      '<article class="pt-card pt-letter"><div class="pt-chop" aria-hidden="true">阿<br>禾</div><h2>来，坐到陶轮前</h2>'+
      '<blockquote>我以前赶集，总给你的小馆捎碗。这回，把手放到泥上吧。你第一只碗想拉多宽，就拉多宽。<cite>制陶人　阿禾</cite></blockquote>'+
      '<p>河泥和窑火都备好了。第一窑可以留给自己，也可以接下街坊的订货。</p>'+btn('open','推开陶坊的门','',{cls:'pt-main'})+'</article></div>';
  }
  function currentClient(a){
    const ids=P.offers(a);
    if(ui.client!=='free'&&!ids.includes(ui.client))ui.client=ids[0];
    return ui.client==='free'?null:ui.client;
  }
  function orderNote(client){
    const c=P.clients[client];
    return c?'<div class="pt-order-note"><b>'+c.who+'的订货笺</b><span>'+P.forms[c.form].name+' · '+P.glazes[c.glaze]+' · '+P.zones[c.zone]+P.tools[c.tool]+'</span></div>':'';
  }
  function board(a){
    const client=currentClient(a),c=P.clients[client],form=c?.form||ui.freeForm;
    const choices=P.offers(a).map(id=>btn('client',P.clients[id].who+'<small>'+P.forms[P.clients[id].form].name+'</small>',id,{active:client===id})).join('')+
      btn('client','自己设计<small>自由制陶</small>','free',{active:!c});
    return '<div class="pt-grid"><div>'+scene('studio','河湾窑院','展架 '+a.rack.length+' / '+P.capacity(a)+' · 点击「作品与回笺」可摆放自己的器物')+
      '<div class="pt-paper">'+(c?'<div class="pt-paperhead"><b>'+c.title+'</b><small>'+c.who+' 来信</small></div><p>“'+c.quote+'”</p>':
        '<div class="pt-paperhead"><b>留给自己的一件陶器</b></div><p>这只'+P.forms[form].name+'可以送到'+P.forms[form].home+'，也可以摆进窑院让来客瞧瞧。</p>')+'</div></div>'+
      '<article class="pt-card"><h2>挑一张订货笺</h2><div class="pt-clients">'+choices+'</div>'+
      (!c?field('器类',Object.entries(P.forms).map(([k,v])=>btn('form',v.name,k,{active:k===form})).join('')):'')+
      field('泥料',Object.entries(P.clays).map(([k,v])=>btn('pickClay',v.name,k,{active:k===ui.clay})).join(''))+
      '<p class="pt-help">朱泥用火偏低，白瓷土用火偏高。每烧完一件，街坊会送来一批新订笺。</p>'+
      btn('start','上轮做'+P.forms[form].name,'',{cls:'pt-main pt-wide'})+'</article></div>';
  }
  function track(stage){
    const ids=Object.keys(steps),at=ids.indexOf(stage);
    return '<ol class="pt-steps" aria-label="制陶进度">'+ids.map((id,i)=>'<li class="'+(i===at?'is-now':i<at?'is-done':'')+'"'+
      (i===at?' aria-current="step"':'')+'><i aria-hidden="true">'+(i<at?'✓':i+1)+'</i>'+steps[id]+'</li>').join('')+'</ol>';
  }
  function slider(key,title,value){
    return '<label class="pt-slider"><span><b>'+title+'</b><output data-pt-out="'+key+'">'+value+'%</output></span>'+
      '<input data-pot-range="'+key+'" type="range" min="0" max="100" step="1" aria-label="'+title+'" value="'+value+'"></label>';
  }
  function shape(d){
    const p=d.piece,guide=P.guide(p.form,d.client);
    return '<article class="pt-card"><h2>把泥拉成'+P.forms[p.form].name+'</h2><p id="pt-instruction" class="pt-help">按住器身两侧的圆点，向外拉宽、向内收窄。上下拖动口沿能提坯或压低。也可以用下面的滑杆修形。</p>'+
      field('陶轮转速',['慢转','匀转','快转'].map((n,i)=>btn('speed',n,i+1,{active:d.speed===i+1})).join(''))+
      '<p class="pt-fine">'+['','慢转只修手下这一处。','匀转会轻轻带动相邻的泥。','快转时相邻的泥会一起舒展。'][d.speed]+'</p>'+
      field('修坯位置',P.bands.map((n,i)=>btn('band',n,i,{active:ui.band===i})).join(''))+
      slider('width',P.bands[ui.band]+'宽度',p.profile[ui.band])+slider('height','器身高度',p.height)+
      (d.client?'<p class="pt-fine">订货参考为这处宽 '+guide.profile[ui.band]+'%、高 '+guide.height+'%。图中虚线是客人想要的轮廓。</p>':'')+
      btn('glazing',d.worked?'定形，去施釉':'修一处泥坯后可以定形','',{cls:'pt-main pt-wide',disabled:!d.worked})+'</article>';
  }
  function glazing(a,d){
    const p=d.piece;
    return '<article class="pt-card"><h2>给器身落一笔</h2><p id="pt-instruction" class="pt-help">选釉后直接在器身点花或拖出线条。也可以选择下方的落笔位置。</p>'+
      field('底釉',Object.entries(P.glazes).map(([id,n])=>btn('color',swatch(glazeSwatches[id],n),id,{active:p.glaze===id})).join(''))+
      field('彩料',Object.entries(P.inks).map(([id,n])=>btn('ink',swatch(inkSwatches[id],n),id,{active:ui.ink===id})).join(''))+
      field('纹样工具',Object.entries(P.tools).filter(([id])=>id!=='leaf'||a.upgrades.includes('stamp')).map(([id,n])=>btn('tool',n,id,{active:ui.tool===id})).join('')+
        btn('undo','撤一笔','',{disabled:!p.marks.length}))+field('定点落笔',P.zones.map((n,i)=>btn('stamp',n,i,{disabled:p.marks.length>=96})).join(''))+
      '<div class="pt-actions">'+btn('back','回陶轮修形')+btn('load','封匣入窑','',{cls:'pt-main'})+'</div></article>';
  }
  function kiln(a,d){
    const k=d.kiln,i=k.readings.length,[lo,hi]=P.target(d.piece.clay,i,a.upgrades.includes('vent')),inside=k.heat>=lo&&k.heat<=hi;
    return '<article class="pt-card"><h2>'+P.phases[i]+'<small>第 '+(i+1)+' / 3 段</small></h2><p id="pt-instruction" class="pt-help">向上拉画面右侧的木风箱，松手送风。也能用下方滑杆鼓风，开散热口降温。窑温会停在你调好的位置。</p>'+
      '<div class="pt-firehead"><b>当前火候 '+k.heat+'</b><span>'+ (inside?'火候正好':k.heat<lo?'还可升温':'可稍降温')+'</span></div>'+
      '<div class="pt-meter" role="img" aria-label="火候 '+k.heat+'，合适区间 '+lo+' 到 '+hi+'"><i style="left:'+lo+'%;width:'+(hi-lo)+'%"></i><b style="left:'+k.heat+'%"></b></div>'+
      '<p class="pt-fine">这段适宜 '+lo+'–'+hi+' 格'+(a.upgrades.includes('vent')?' · 已装可调窑风门':'')+'</p>'+
      slider('air','进气口',k.air)+slider('bellows','风箱拉程',0)+'<p class="pt-fine">拉得越远，松手时送入的风越多。进气口越开，升降温越快。</p>'+
      '<div class="pt-actions">'+btn('pump','鼓一次风','50')+btn('cool','开散热口','75')+'</div>'+
      btn('hold',i===2?'记下火候，开窑':'记下这段火候','',{cls:'pt-main pt-wide',disabled:!k.adjusted})+
      (i?'<p class="pt-fine">'+k.readings.map((r,j)=>P.phases[j]+' '+r.heat+' 格').join('　·　')+'</p>':'')+'</article>';
  }
  function result(a,d){
    const p=d.piece,r=P.report(d),c=P.clients[d.client],repeat=c&&a.seals[d.client]?3:0;
    if(ui.nameId!==p.id){ui.nameId=p.id;ui.name=p.name}
    return '<article class="pt-card"><h2>'+P.firingName(p.firing)+'出窑</h2><p class="pt-help">'+P.clays[p.clay].name+' · '+P.glazes[p.glaze]+' · 窑火 '+p.firing+' 分</p>'+
      '<label class="pt-sign">给这件作品落款<input type="text" data-pot-name value="'+esc(ui.name)+'" autocomplete="off" placeholder="'+esc(P.defaultName(p))+'"></label>'+
      (c?'<div class="pt-checks">'+r.checks.map(k=>'<div><span>'+k.label+'</span><b>'+k.value+'</b><small>+'+k.pay+' 枚</small></div>').join('')+'</div>':'')+
      (c?'<p class="pt-fine">含订金 4 枚'+(repeat?'，另有回头客心意 3 枚':'')+'。交付会收到'+c.who+'的回笺。</p>'+
        btn('finish','交给'+c.who+'　+'+amt(r.base+r.bonus+repeat),'deliver',{cls:'pt-main pt-wide'}):'')+
      '<div class="pt-actions">'+btn('finish','收入我的作品柜','keep',{cls:c?'':'pt-main'})+btn('finish','赶集出售　+'+amt(r.base),'sell')+'</div></article>';
  }
  function bench(a){
    const d=a.draft;if(!d)return board(a);
    const p=d.piece,kind=d.stage==='kiln'?'kiln':'wheel';
    const title={shape:'手拉陶轮',glaze:'窗边施釉台',kiln:'柴烧窑炉',ready:'刚出窑的'+P.forms[p.form].name}[d.stage];
    const cap={shape:d.client?'圆点可拖动 · 虚线为订货器形':'拖动两侧圆点修形',glaze:'直接在器身上画纹样',kiln:'上拉右侧木风箱，松手鼓风',ready:P.glazes[p.glaze]+' · '+P.firingName(p.firing)}[d.stage];
    return track(d.stage)+'<div class="pt-grid"><div>'+scene(kind,title,cap,d.stage!=='ready')+orderNote(d.client)+'</div>'+
      ({shape:()=>shape(d),glaze:()=>glazing(a,d),kiln:()=>kiln(a,d),ready:()=>result(a,d)}[d.stage]())+'</div>';
  }
  function locationOf(a,p){return a.mounted[p.form]===p.id?P.forms[p.form].home:a.rack.includes(p.id)?'窑院展架':'库房'}
  function gallery(s){
    const a=s.pottery;
    const items=a.owned.slice().reverse(),pages=Math.max(1,Math.ceil(items.length/6));
    ui.page=clamp(ui.page,0,pages-1);
    const slice=items.slice(ui.page*6,ui.page*6+6);
    if(!slice.some(p=>p.id===ui.owned))ui.owned=slice[0]?.id||null;
    const p=P.pieceById(a,ui.owned);
    let detail='<p class="pt-help">把出窑的器物收入作品柜，就能在这里安排它的去处。</p>';
    if(p){
      const aboard=s.ferry?.voyage?.pieceId===p.id,at=aboard?'柳汀船行的货舱':locationOf(a,p),home=P.forms[p.form].home;
      const visit=p.form==='planter'?'<button class="pt-inline" data-alley="garden">去看香草园 ›</button>':
        '<button class="pt-inline" data-nav="'+(p.form==='bowl'?'home':'inn')+'">去看'+(p.form==='bowl'?'面馆餐桌':'柳岸间')+' ›</button>';
      detail='<div class="pt-object">'+thumb('owned',p.id,p.name)+'<div><h3>'+esc(p.name)+'</h3><p>'+P.glazes[p.glaze]+' · '+P.firingName(p.firing)+'</p><b>现放在'+at+'</b></div></div>'+
        '<div class="pt-actions">'+(aboard?'<button data-nav="ferry">回船行交货 ›</button>':
        btn('mount','送到'+home,p.id,{disabled:at===home,cls:'pt-main'})+
        btn('rack','摆上展架',p.id,{disabled:at==='窑院展架'||a.rack.length>=P.capacity(a)})+
        (at==='库房'?btn('sellStored','赶集出售　+'+amt(P.market(p)),p.id):btn('store','收回库房',p.id)))+'</div>'+
        (at===home?'<p class="pt-fine">'+({bowl:'下一碗面会用它盛上桌。',cup:'给柳岸间的住客送茶时，它会摆在床头。',vase:'推开柳岸间的门就能在窗边看到它。',planter:s.upgrades.includes('balcony')?'香草园的西盆换成了这件作品。':'花盆已备好，盖好观街阳台就能在里面种香草。'}[p.form])+visit+'</p>':'');
    }
    const letters=Object.keys(P.clients).filter(id=>a.seals[id]);
    if(!letters.includes(ui.seal))ui.seal=letters[0]||null;
    const seal=a.seals[ui.seal],c=P.clients[ui.seal];
    return '<div class="pt-grid"><div>'+scene('studio','窑院展架','已摆 '+a.rack.length+' / '+P.capacity(a)+' 件')+
      '<section class="pt-paper"><div class="pt-paperhead"><h3>街坊回笺</h3><small>已收 '+letters.length+' / 6</small></div>'+
      (letters.length?'<div class="pt-options">'+letters.map(id=>btn('seal',P.clients[id].who,id,{active:ui.seal===id})).join('')+
        '</div><p>“'+c.reply+'”</p><div class="pt-object pt-keepsake">'+thumb('seal',ui.seal,seal.first.name)+'<div><b>'+esc(seal.first.name)+'</b><p>'+c.title+' · 已交 '+seal.times+' 件</p><small>第一件订制器留影</small></div></div>':
        '<p>把订制器交给街坊，他们会寄回一张笺，留下第一件作品的模样。</p>')+'</section></div>'+
      '<div><article class="pt-card"><h2>我的作品柜<small>'+items.length+' 件</small></h2>'+
      (items.length?'<div class="pt-collection">'+slice.map(q=>btn('owned',thumb('owned',q.id,q.name)+'<small>'+esc(q.name)+'</small>',q.id,{active:q.id===ui.owned})).join('')+'</div>':'')+
      (pages>1?'<div class="pt-pager">'+btn('page','上一页',ui.page-1,{disabled:!ui.page})+'<span>'+(ui.page+1)+' / '+pages+'</span>'+btn('page','下一页',ui.page+1,{disabled:ui.page>=pages-1})+'</div>':'')+
      detail+'</article>'+
      (a.receipts.length?'<section class="pt-paper"><div class="pt-paperhead"><h3>近来进账</h3><small>共售 '+a.sales+' 件</small></div><ul class="pt-ledger">'+a.receipts.slice(0,5).map(r=>'<li><span>'+esc(r.name)+'<small>'+(r.client?P.clients[r.client].who:'赶集出售')+'</small></span><b>+'+amt(r.base+r.bonus)+'</b></li>').join('')+'</ul></section>':'')+'</div></div>';
  }
  function equipment(s){
    const a=s.pottery;
    return '<div class="pt-grid"><div>'+scene('studio','河湾窑院','新添的木印、风门和长展架会留在院子里')+'</div><article class="pt-card"><h2>给窑院添件家什</h2>'+
      Object.entries(P.upgrades).map(([id,u])=>{const installed=a.upgrades.includes(id),locked=a.fired<u.need;
        return '<div class="pt-upgrade"><h3>'+u.name+'</h3><p>'+u.description+'</p>'+btn('upgrade',installed?'已经装好':locked?'出窑 '+u.need+' 件后可添置':s.coins<u.cost?'需 '+amt(u.cost):'添置　'+amt(u.cost),id,{disabled:installed||locked||s.coins<u.cost})+'</div>'}).join('')+'</article></div>';
  }
  function studioModel(a,d){
    return {fired:a.fired,batch:d?.piece.id||a.serial,upgrades:a.upgrades,exhibits:a.rack.map(id=>P.pieceById(a,id)),
      phase:d?.kiln.readings.length||0,heat:d?.kiln.heat||0,air:kilnPreview?.air??d?.kiln.air??50,stroke:kilnPreview?.stroke,turn:ui.turn,stage:d?.stage||'studio'};
  }
  function handles(g,p,d){
    const geo=A.geometry(p);
    g.save();
    if(d.client){
      const target=A.geometry({...p,...P.guide(p.form,d.client)});
      g.lineWidth=2;g.setLineDash([4,4]);g.strokeStyle='#fff2b8';
      for(const dir of [-1,1]){
        g.beginPath();
        for(let y=Math.ceil(target.top);y<=target.base;y+=2){
          const x=target.cx+dir*A.radiusAt(target,y);if(y===Math.ceil(target.top))g.moveTo(x,y);else g.lineTo(x,y);
        }
        g.stroke();
      }
      g.setLineDash([]);
    }
    geo.ys.forEach((y,i)=>{
      for(const sign of [-1,1]){
        const x=geo.cx+sign*geo.radii[i];g.beginPath();g.arc(x,y,i===ui.band?4.7:3.2,0,2*Math.PI);
        g.fillStyle=i===ui.band?'#ffcd77':'#f8edd4';g.strokeStyle='#513329';g.lineWidth=1.6;g.fill();g.stroke();
      }
    });
    g.restore();
  }
  function paintScene(){
    const canvas=bound?.host.querySelector('[data-pot-scene]');if(!canvas||!shown)return;
    const kind=canvas.dataset.potScene,d=shown.draft,m=studioModel(shown,d);
    window.StudioArt.paint(canvas,kind,m);
    if(kind!=='wheel'||!d)return;
    const p=preview||d.piece,g=canvas.getContext('2d');
    A.draw(g,p,{stage:d.stage,fired:d.stage==='ready',turn:ui.turn});
    if(d.stage==='shape')handles(g,p,d);
  }
  function scheduleScene(){
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;paintScene()});
  }
  function pause(){
    if(frame)cancelAnimationFrame(frame);frame=0;preview=null;kilnPreview=null;
    if(gesture){const old=gesture;gesture=null;if(old.canvas.hasPointerCapture(old.pointer))old.canvas.releasePointerCapture(old.pointer)}
  }
  function draw(){
    pause();const {host,game}=bound,s=game.get(),a=s.pottery;shown=a;
    const before=document.activeElement,held=host.contains(before)?{cmd:before.dataset.pot,id:before.dataset.id,range:before.dataset.potRange}:null;
    host.innerHTML=(a.open?toolbar(a):'')+(!a.open?welcome():ui.tab==='gallery'?gallery(s):ui.tab==='upgrades'?equipment(s):bench(a))+
      (ui.notice?'<p class="pt-notice" role="status">'+esc(ui.notice)+'</p>':'');
    paintScene();
    host.querySelectorAll('[data-pt-thumb]').forEach(c=>{
      const p=c.dataset.ptThumb==='seal'?a.seals[c.dataset.id]?.first:P.pieceById(a,Number(c.dataset.id));
      if(p)A.thumb(c,p,{fired:true});
    });
    if(held){
      const next=held.range?host.querySelector('[data-pot-range="'+held.range+'"]'):
        held.cmd?Array.from(host.querySelectorAll('[data-pot]')).find(b=>b.dataset.pot===held.cmd&&b.dataset.id===held.id):null;
      if(next&&!next.disabled)next.focus({preventScroll:true});
    }
  }
  function perform(cmd,args={},after,quiet=false){
    const res=bound.game.act('pottery',{...args,cmd});
    if(res.ok){if(after)after();if(!quiet)bound.chime(cmd==='finish'?'coin':'tap')}
    ui.notice=quiet&&res.ok?'':res.message;
    if(!quiet||!res.ok)bound.toast(res.message);
    bound.onChange();draw();return res.ok;
  }
  function onDraft(cmd,args={},after,quiet=false){
    const d=shown.draft;if(d)perform(cmd,{id:d.piece.id,rev:d.rev,...args},after,quiet);
  }
  function setShape(d,band,value,height){
    preview={...d.piece,profile:P.refined(d.piece.profile,band,value,d.speed),height};
    const host=bound.host;
    for(const [key,v] of [['width',value],['height',height]]){
      const bar=host.querySelector('[data-pot-range="'+key+'"]'),out=host.querySelector('[data-pt-out="'+key+'"]');
      if(bar){
        bar.value=v;out.textContent=v+'%';
        if(key==='width'){const title=P.bands[band]+'宽度';bar.setAttribute('aria-label',title);out.previousElementSibling.textContent=title}
      }
    }
    scheduleScene();
  }
  function coords(canvas,event){
    const r=canvas.getBoundingClientRect();
    return {x:(event.clientX-r.left)*480/r.width,y:(event.clientY-r.top)*264/r.height};
  }
  function normalized(geo,x,y){
    const radius=A.radiusAt(geo,y);
    if(y<geo.top||y>geo.base||Math.abs(x-geo.cx)>radius)return null;
    return {x:clamp(Math.round(50+(x-geo.cx)*50/radius),0,100),y:clamp(Math.round((y-geo.top)*100/geo.height),0,100)};
  }
  function trackPaint(hand,pos){
    const d=hand.d,m=normalized(hand.geo,pos.x,pos.y),list=hand.points;
    if(!m||d.piece.marks.length+list.length>=96||list.length&&(ui.tool!=='line'||Math.hypot(m.x-list.at(-1).x,m.y-list.at(-1).y)<2))return;
    list.push(m);const stroke=(d.piece.marks.at(-1)?.stroke||0)+1;
    preview={...d.piece,marks:d.piece.marks.concat(list.map(p=>({...p,stroke,ink:ui.ink,tool:ui.tool})))};
    scheduleScene();
  }
  function beginHand(e){
    const canvas=e.target.closest('[data-pot-scene].pt-hand'),d=shown?.draft;
    if(!canvas||!d||e.button!==0||gesture)return;
    const pos=coords(canvas,e),geo=A.geometry(d.piece);
    const hand={canvas,pointer:e.pointerId,d,geo,start:pos,points:[],band:ui.band,value:0,height:d.piece.height};
    if(d.stage==='shape'){
      const distances=geo.ys.map((y,i)=>Math.hypot(Math.abs(pos.x-geo.cx)-geo.radii[i],pos.y-y));
      const best=Math.min(...distances);if(best>23)return;
      ui.band=hand.band=distances.indexOf(best);hand.side=pos.x>=geo.cx?1:-1;hand.value=d.piece.profile[ui.band];
      bound.host.querySelectorAll('[data-pot="band"]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.id)===ui.band)));
      setShape(d,ui.band,hand.value,hand.height);
    }else if(d.stage==='glaze'){
      if(!normalized(geo,pos.x,pos.y)||d.piece.marks.length>=96)return;
      trackPaint(hand,pos);
    }else if(d.stage==='kiln'){
      if(pos.x<348||pos.x>456||pos.y<131||pos.y>204)return;
      hand.pull=0;
    }else return;
    gesture=hand;e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
  }
  function moveHand(e){
    const h=gesture;if(!h||h.pointer!==e.pointerId)return;
    const pos=coords(h.canvas,e);
    if(h.d.stage==='glaze'){trackPaint(h,pos);return}
    const dx=pos.x-h.start.x,dy=h.start.y-pos.y;
    if(h.d.stage==='kiln'){
      h.pull=clamp(Math.round(Math.max(dy,dx*.65)*2.1),0,100);kilnPreview={stroke:h.pull};
      bound.host.querySelector('[data-pot-range=bellows]').value=h.pull;bound.host.querySelector('[data-pt-out=bellows]').textContent=h.pull+'%';
      scheduleScene();return;
    }
    h.value=clamp(Math.round(h.d.piece.profile[h.band]+dx*h.side/.87),0,100);
    h.height=clamp(Math.round(h.d.piece.height+(h.band===4?dy/.92:0)),0,100);
    ui.turn=(Math.abs(dx)+Math.abs(dy))*.015%1;
    setShape(h.d,h.band,h.value,h.height);
  }
  function endHand(e,commit){
    const h=gesture;if(!h||h.pointer!==e.pointerId)return;
    if(commit)moveHand(e);
    pause();
    if(!commit){draw();return}
    if(h.d.stage==='glaze'&&h.points.length)perform('paint',{id:h.d.piece.id,rev:h.d.rev,tool:ui.tool,ink:ui.ink,points:h.points},null,true);
    else if(h.d.stage==='kiln'&&h.pull>0)perform('pump',{id:h.d.piece.id,rev:h.d.rev,value:h.pull},null,true);
    else if(h.d.stage==='shape'&&(h.value!==h.d.piece.profile[h.band]||h.height!==h.d.piece.height))
      perform('shape',{id:h.d.piece.id,rev:h.d.rev,band:h.band,value:h.value,height:h.height},null,true);
    else draw();
  }
  function bind(host){
    host.addEventListener('click',e=>{
      const b=e.target.closest('[data-pot]');if(!b||b.disabled)return;
      const {pot:cmd,id}=b.dataset,a=shown,d=a.draft;ui.notice='';
      switch(cmd){
        case 'open':perform(cmd,{},()=>{ui.tab='bench'});return;
        case 'start':perform(cmd,{serial:a.serial,client:currentClient(a),form:ui.freeForm,clay:ui.clay},()=>{
          ui.band=4;ui.ink='cream';ui.tool='dot';ui.turn=0;
        });return;
        case 'tab':ui.tab=id;break;
        case 'client':ui.client=id;break;
        case 'form':ui.freeForm=id;break;
        case 'pickClay':ui.clay=id;break;
        case 'band':ui.band=Number(id);break;
        case 'ink':ui.ink=id;break;
        case 'tool':ui.tool=id;break;
        case 'seal':ui.seal=id;break;
        case 'owned':ui.owned=Number(id);break;
        case 'page':ui.page=Number(id);break;
        case 'speed':case 'pump':case 'cool':onDraft(cmd,{value:Number(id)},null,true);return;
        case 'color':onDraft(cmd,{value:id},null,true);return;
        case 'undo':case 'back':case 'glazing':case 'load':case 'hold':onDraft(cmd);return;
        case 'stamp':{
          const y=[20,50,80][Number(id)],x=32+(d.piece.marks.length%7)*5;
          const points=ui.tool==='line'?[{x:x-12,y:y+2},{x,y:y-2},{x:x+12,y}]:[{x,y}];
          onDraft('paint',{tool:ui.tool,ink:ui.ink,points},null,true);return;
        }
        case 'finish':onDraft(cmd,{route:id,name:ui.name},()=>{
          ui.nameId=null;ui.name='';ui.owned=d.piece.id;ui.page=0;ui.seal=d.client;
          ui.tab=id==='keep'||id==='deliver'?'gallery':'bench';
        });return;
        case 'upgrade':perform(cmd,{id});return;
        case 'mount':case 'rack':case 'store':case 'sellStored':perform(cmd,{id:Number(id)});return;
        default:return;
      }
      draw();
    });
    host.addEventListener('input',e=>{
      const el=e.target;
      if(el.hasAttribute('data-pot-name')){ui.name=el.value;return}
      const key=el.dataset.potRange,d=shown?.draft;if(!key||!d)return;
      const val=Number(el.value);host.querySelector('[data-pt-out="'+key+'"]').textContent=val+'%';
      if(key==='width'||key==='height'){
        ui.turn=val*.013%1;setShape(d,ui.band,key==='width'?val:d.piece.profile[ui.band],key==='height'?val:d.piece.height);
      }else if(key==='air'||key==='bellows'){kilnPreview=key==='air'?{air:val}:{stroke:val};scheduleScene()}
    });
    host.addEventListener('change',e=>{
      const el=e.target,d=shown?.draft;if(!d)return;
      if(el.hasAttribute('data-pot-name')){
        ui.name=el.value;const res=bound.game.act('pottery',{cmd:'sign',id:d.piece.id,rev:d.rev,name:ui.name});
        if(res.ok){shown=res.state.pottery;bound.onChange()}else bound.toast(res.message);
        return;
      }
      const key=el.dataset.potRange,val=Number(el.value);
      if(key==='width'||key==='height')onDraft('shape',{band:ui.band,value:key==='width'?val:d.piece.profile[ui.band],height:key==='height'?val:d.piece.height},null,true);
      else if(key==='air')onDraft('air',{value:val},null,true);
      else if(key==='bellows'&&val>0)onDraft('pump',{value:val},null,true);
    });
    host.addEventListener('keydown',e=>{
      if(e.target.matches('canvas[data-pot-scene=kiln]')&&['ArrowUp','ArrowDown'].includes(e.key)){
        e.preventDefault();onDraft(e.key==='ArrowUp'?'pump':'cool',{value:e.shiftKey?100:35},null,true);
        host.querySelector('[data-pot-scene=kiln]').focus({preventScroll:true});return;
      }
      if(!e.target.matches('canvas[data-pot-scene=wheel]')||shown?.draft?.stage!=='shape')return;
      const d=shown.draft;
      if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();
      const amount=e.shiftKey?5:1,horizontal=e.key==='ArrowRight'||e.key==='ArrowLeft';
      const sign=e.key==='ArrowRight'||e.key==='ArrowUp'?1:-1;
      onDraft('shape',{band:ui.band,value:clamp(d.piece.profile[ui.band]+(horizontal?amount*sign:0),0,100),height:clamp(d.piece.height+(horizontal?0:amount*sign),0,100)},null,true);
      host.querySelector('[data-pot-scene=wheel]').focus({preventScroll:true});
    });
    host.addEventListener('pointerdown',beginHand);host.addEventListener('pointermove',moveHand);
    host.addEventListener('pointerup',e=>endHand(e,true));host.addEventListener('pointercancel',e=>endHand(e,false));
    host.addEventListener('lostpointercapture',e=>endHand(e,false));
  }
  function render(context){
    if(bound?.host!==context.host)bind(context.host);
    bound=context;draw();
  }
  window.PotteryUI={render,pause,openGallery(){ui.tab='gallery';ui.notice=''}};
})();
