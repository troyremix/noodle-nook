(() => {
  'use strict';
  const A=window.AlleyLife;
  const titles={garden:'阳台香草园',parking:'门前来客',night:'露天电影夜市',photo:'散场合影'};
  const labels={scallion:'小香葱',mint:'薄荷',shiso:'紫苏',water:'浇水壶',cut:'剪叶',move:'挪盆',screen:'幕布',chair:'矮凳',food:'送面',drink:'送饮料'};
  const cropNames=['西盆','中盆','东盆'];
  const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const msg=t=>'<p class="al-note">'+safe(t)+'</p>';
  const action=(text,cmd,value='',primary=false,disabled=false)=>'<button type="button" class="al-btn'+(primary?' primary':'')+'" data-al-cmd="'+cmd+'" data-value="'+safe(value)+'"'+(disabled?' disabled':'')+'>'+safe(text)+'</button>';
  const tool=(id,active,text=labels[id])=>'<button type="button" class="al-tool" data-al-tool="'+id+'" data-carry="'+id+'" aria-pressed="'+(id===active)+'">'+safe(text)+'</button>';
  const stage=(type,layers='',label=titles[type])=>'<div class="al-scene al-'+type+'"><canvas aria-label="'+safe(label)+'" role="img"></canvas>'+layers+'</div>';
  const inventory=s=>'<div class="al-stock" aria-label="后厨香料库存">'+Object.entries(A.herbs).map(([id,h])=>'<span><i class="al-dot '+id+'"></i>'+h.name+' <b>'+s.alley.stock[id]+'</b> 份</span>').join('')+'</div>';
  const geometry=(x,y)=>'style="left:'+x+'%;top:'+y+'%"';
  const status=(s,p)=>!p?'空盆':A.ripe(s,p)?'可剪叶':p.watered?'已浇水':'生长中';

  function home(host,s){
    const a=s.alley,ready=a.pots.filter(p=>A.ripe(s,p)).length,v=A.present(s),m=a.market;
    const hints={garden:!s.upgrades.includes('balcony')?'加盖阳台后播种':ready?ready+' 盆可以剪叶':'播种、浇水与收成',
      parking:!s.upgrades.includes('parking')?'划好车位后预约':v?A.visitors[v.who]:a.job?'骑行队正在等路餐':'翻牌约今天的来客',
      night:!A.invited(s)?'开店第三天收到片盒':m.stage==='show'?'电影开场，给街坊送餐':m.stage==='closed'?'今晚已散场，看看合影':m.stage==='break'?'打烊后续映':'摆凳挂幕，打烊后开场'};
    host.innerHTML='<div class="section-heading"><div class="section-title"><i class="title-icon" data-icon="store"></i><h2>街坊生活</h2></div></div><div class="al-links">'+Object.keys(hints).map(id=>
      '<button class="al-entry" data-alley="'+id+'"><canvas data-al-art="'+id+'" aria-hidden="true"></canvas><span><b>'+titles[id]+'</b><small>'+hints[id]+'</small></span></button>').join('')+'</div>';
    host.querySelectorAll('[data-al-art]').forEach(c=>{
      const id=c.dataset.alArt;
      const preview=id==='parking'&&!v?{...s,alley:{...a,visit:{who:'farmer'}}}:s;
      const show=id==='night'&&!m.wall?{...m,stage:'photo',wall:'west',seats:[0,1,3],served:[0,1,3],focus:50}:null;
      window.AlleyArt.paint(c,id,preview,show);
    });
  }
  function buildLink(s,item){
    const d=window.ShopEstate.items.find(i=>i.id===item);
    return '<button type="button" class="al-btn primary" data-project="'+item+'">查看'+safe(d.name)+' · '+d.price+' 枚</button>';
  }
  function garden(s,session){
    if(!s.upgrades.includes('balcony'))return stage('garden')+msg('观街阳台上有三个盆位。种下小香葱、薄荷或紫苏，剪下来的叶子可以送到后厨。')+buildLink(s,s.upgrades.includes('loft')?'balcony':'loft')+inventory(s);
    const pots=s.alley.pots.map((p,i)=>{
      const label=cropNames[i]+' · '+(p?A.herbs[p.kind].name+' · ':'')+status(s,p);
      return '<button class="al-hit al-pot" '+geometry((70+110*i)/3.6,62)+' data-pot="'+i+'" '+(p?'data-carry="pot-'+i+'"':'')+' aria-label="'+label+'" aria-pressed="'+(session.pot===i)+'"><span>'+cropNames[i]+' · '+status(s,p)+'</span></button>';
    }).join('');
    return stage('garden',pots)+msg('把种子拖进空盆，再把水壶或剪刀拖过去。也可以先选工具，再点花盆。')+
      '<div class="al-tools" aria-label="种子和工具">'+Object.keys(A.herbs).map(id=>tool(id,session.tool,A.herbs[id].name+'种')).join('')+
      ['water','cut','move'].map(id=>tool(id,session.tool)).join('')+'</div>'+inventory(s)+
      '<p class="al-note">浇过水再接待一桌就能剪；自然生长需要两桌。每盆收两份，长成后随时来采。</p>';
  }
  function parking(s){
    const a=s.alley,v=A.present(s);let out=stage('parking');
    if(!s.upgrades.includes('parking'))return out+msg('划一块门前车位，每个营业日可以请一位街坊来停靠。')+buildLink(s,'parking');
    if(!v){
      out+=msg('把今天的车位留给谁？翻牌后，车会停在店门口。')+'<div class="al-options">'+
        [['farmer','挑一筐新鲜香料'],['potter','选一种可以一直用的碗釉'],['riders','接一份路餐，另收 10 枚酬谢']].map(([id,description])=>
        '<button class="al-option" data-al-cmd="reserve" data-value="'+id+'"'+(id==='riders'&&a.job?' disabled':'')+'><b>'+A.visitors[id]+'</b><small>'+description+'</small></button>').join('')+'</div>';
    }else if(!v.choice){
      out+='<h3>'+A.visitors[v.who]+'</h3>'+msg({farmer:'芬姨把菜筐搬了下来。挑一种，三份都归后厨。',potter:'阿禾摊开三只样碗。挑中的釉色会用在下一碗面上。',riders:'骑手要带一份路餐出城。选一面一饮，下一位合适的客人会替他们捎走。'}[v.who]);
      const catalog={farmer:A.herbs,potter:A.glazes,riders:A.combos}[v.who];
      out+=v.who==='potter'?'<div class="al-options al-glaze-options">'+Object.entries(A.glazes).map(([id,item])=>'<button class="al-option" data-al-cmd="receive" data-value="'+id+'"><canvas data-al-glaze="'+id+'" aria-hidden="true"></canvas><b>'+item.name+'</b></button>').join('')+'</div>':
        '<div class="al-tools">'+Object.entries(catalog).map(([id,item])=>action(item.name,'receive',id)).join('')+'</div>';
    }else out+='<h3>'+A.visitors[v.who]+'</h3>'+msg(v.who==='farmer'?'菜筐已交接，三份'+A.herbs[v.choice].name+'已收到后厨。':v.who==='potter'?'已收下'+A.glazes[v.choice].name+'。可以在下方换碗。':a.job?'骑手在车边等你备餐。':'路餐已经送达。明天还可以约别的街坊。');
    if(a.job)out+=msg('待交路餐　'+A.combos[a.job].name+' · 送达另收 10 枚');
    if(v?.who==='potter')out+='<button type="button" class="al-btn" data-nav="pottery">跟阿禾去陶器工坊</button>';
    if(a.glazes.length)out+='<div class="al-glazes"><b>后厨用碗</b>'+a.glazes.map(id=>'<button class="al-tool" aria-pressed="'+(a.glaze===id&&!window.Pottery.mounted(s.pottery,'bowl'))+'" data-al-cmd="glaze" data-value="'+id+'"><i class="al-swatch" style="background:'+A.glazes[id].body+'"></i>'+A.glazes[id].name+'</button>').join('')+'</div>';
    return out;
  }
  function select(label,key,map,value){
    return '<label>'+label+'<select data-al-select="'+key+'">'+Object.entries(map).map(([id,n])=>'<option value="'+id+'"'+(id===value?' selected':'')+'>'+safe(n)+'</option>').join('')+'</select></label>';
  }
  function night(s,session){
    const a=s.alley,m=a.market,plan=m.stage==='plan',playing=m.stage==='show',closed=m.stage==='closed';
    if(!A.invited(s))return stage('night')+msg('老唐约好在开店第三天把片盒送来。先完成「白墙上的露天电影」委托，也能凭票根提前办场。');
    const walls=plan?['west','east'].map((id,i)=>'<button class="al-hit al-wall" '+geometry((i?250:107)/3.6,31)+' data-wall="'+id+'" aria-pressed="'+(m.wall===id)+'"><span>'+(i?'邮局':'花铺')+'挂幕</span></button>').join(''):'';
    const seats=window.AlleyArt.places.map(([x,y],i)=>{
      if(!plan&&(!playing||!m.seats.includes(i)))return '';
      const placed=m.seats.includes(i),fed=m.served.includes(i),wants=A.requestAt(m,i);
      const text=plan?(placed?'收凳':'摆凳'):fed?'已送达':A.guests[i]+' · '+(wants==='food'?'面':'饮');
      return '<button class="al-hit al-seat" '+geometry(x/3.6,(y-3)/1.6)+' data-seat="'+i+'" aria-label="'+A.seatNames[i]+' · '+text+'" aria-pressed="'+(plan?placed:fed)+'"'+(fed?' disabled':'')+'><span>'+text+'</span></button>';
    }).join('');
    let out=stage('night',walls+seats);
    if(closed)return out+msg('《'+A.films[m.film]+'》散场了，今晚的合影已经夹进手记。')+action('翻看散场合影','photo',s.alley.lastNight,true);
    if(m.stage==='break')return out+msg('老唐替你留着片子和座位，已送到的餐也记下了。')+action('继续上次的放映','start','',true,!A.closing(s));
    if(plan){
      const films={...A.films};if(!A.ticketStub(s))delete films.lantern;
      out+=msg('把幕布挂在一侧，摆两至四把凳子，再写下今晚卖的一面一饮。')+
        '<div class="al-tools">'+tool('screen',session.tool)+tool('chair',session.tool)+'<span class="al-counter">已摆 '+m.seats.length+' / 4 把</span></div>'+
        '<div class="al-selects">'+select('今晚放映','film',films,m.film)+select('面摊','food',A.foods,m.food)+select('饮品','drink',A.drinks,m.drink)+'</div>';
      if(m.seats.length)out+=msg(m.seats.map(i=>{const target=A.requestAt(m,i);return A.guests[i]+'喜欢'+(target==='food'?A.foods:A.drinks)[A.favorite(i,target)]}).join('，')+'。');
      if(!A.ticketStub(s))out+=msg('露天电影委托的票根，可以向老唐换到第三卷《巷口旧影》。');
    }else{
      out+='<h3>正在放映《'+A.films[m.film]+'》</h3>'+msg('把面盘或饮料拖给相应的观众，也可以先选托盘再点座位。')+
        '<div class="al-tools">'+tool('food',session.tray,A.foods[m.food])+tool('drink',session.tray,A.drinks[m.drink])+'<span class="al-counter">已送 '+m.served.length+' / '+m.seats.length+' 份</span></div>';
    }
    out+='<label class="al-focus">放映机调焦 <output>'+(m.focus>=40&&m.focus<=65?'画面清晰':'轮廓有些虚')+'</output><input type="range" min="0" max="100" value="'+m.focus+'" aria-label="放映机调焦" data-al-focus></label>';
    if(plan)out+=msg(A.closing(s)?'老唐已带片到场，场地布置好就能开映。':'可以先布置。今天三桌都结账、收拾打烊后，老唐就来放片。');
    return out+(plan?action('亮灯开场','start','',true,!A.closing(s)||!m.wall||m.seats.length<2):action('合影收摊','finish','',true,m.served.length!==m.seats.length));
  }
  function gallery(s){
    const photos=s.album.filter(m=>m.screening).reverse();
    return photos.length?'<article class="journal-card al-journal"><div class="book-heading"><h2>露天电影合影</h2><small>'+photos.length+' 场</small></div><div class="al-gallery">'+photos.map(m=>'<button data-alley="photo" data-day="'+m.day+'"><canvas data-al-photo="'+m.day+'" aria-hidden="true"></canvas><b>《'+safe(A.films[m.screening.film])+'》</b><small>第 '+m.day+' 天 · '+m.screening.seats.length+' 位街坊</small></button>').join('')+'</div></article>':'';
  }
  function garnishTools(s){
    const a=s.alley;
    if(!a||!Object.values(a.stock).some(Boolean))return '';
    const rows=['noodle','drink'].filter(k=>k==='noodle'||s.order.drink).map(target=>{
      const choices=Object.entries(A.herbs).filter(([id,h])=>a.stock[id]&&h.for.includes(target));
      if(!choices.length)return '';
      const other=target==='noodle'?'drink':'noodle';
      return '<div><span>'+(target==='noodle'?'面碗':'饮料')+'</span>'+choices.map(([id,h])=>'<button class="al-tool" data-nk="herb-'+target+'-'+id+'" aria-pressed="'+(a.garnish[target]===id)+'"'+(a.stock[id]<=Number(a.garnish[other]===id)?' disabled':'')+'>'+h.name+' +'+h.price+' 枚</button>').join('')+'</div>';
    }).join('');
    return rows?'<section class="al-garnish"><h3>给这桌配香料</h3>'+rows+'</section>':'';
  }
  let live=null;
  function stop(){if(!live)return;live.controller.abort();cancelAnimationFrame(live.frame);live=null}
  function mount({type,host,game,onChange,day,motion=true,chime}){
    stop();const session=live={type,host,game,onChange,day,tool:type==='garden'?'scallion':'screen',tray:'food',pot:null,frame:0,controller:new AbortController()};
    const signal=session.controller.signal;
    let state=game.get(),notice='',drag=null,suppress=null;
    const photo=()=>state.album.find(m=>m.day===session.day&&m.screening)?.screening;
    function paint(time=0){window.AlleyArt.paint(host.querySelector('canvas'),session.type,state,session.type==='photo'?photo():null,time)}
    function draw(){
      cancelAnimationFrame(session.frame);session.frame=0;state=game.get();
      const target=host.ownerDocument.activeElement,old=host.contains(target)&&target.tagName==='BUTTON'?{...target.dataset}:null;
      const pic=session.type==='photo'?photo():null;
      const content=session.type==='photo'?(pic?stage('night','','第 '+pic.day+' 天的电影合影')+'<h3>《'+safe(A.films[pic.film])+'》</h3>'+msg('第 '+pic.day+' 天 · '+pic.seats.length+' 位街坊 · '+A.foods[pic.food]+'配'+A.drinks[pic.drink])+
        msg('夜市收入 '+pic.pay+' 枚，含合口味加赏 '+pic.fans*2+' 枚、放映加赏 '+pic.focusBonus+' 枚。'):''):({garden,parking,night}[session.type])(state,session);
      host.innerHTML=content+'<p class="al-feedback" role="status">'+safe(notice)+'</p>';paint();
      host.querySelectorAll('[data-al-glaze]').forEach(c=>window.drawPlatedBowl(c,{dish:'broth',glaze:c.dataset.alGlaze}));
      if(old){const replacement=[...host.querySelectorAll('button')].find(b=>Object.entries(old).every(([k,v])=>b.dataset[k]===v));replacement?.focus({preventScroll:true})}
      if(session.type==='night'&&state.alley.market.stage==='show'&&motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        let last=0;const start=performance.now();
        const frame=now=>{if(live!==session||!host.isConnected)return;if(!document.hidden&&now-last>210){paint((now-start)/1000);last=now}session.frame=requestAnimationFrame(frame)};
        session.frame=requestAnimationFrame(frame);
      }
    }
    function update(cmd,value){
      if(cmd==='photo'){session.type='photo';session.day=Number(value);host.ownerDocument.getElementById('dialog-title').textContent=titles.photo;notice='';draw();return}
      const result=game.act(session.type,{cmd,value});notice=result.message;
      if(result.ok){chime?.(cmd==='finish'||cmd==='harvest'?'day':'tap');onChange?.()}
      draw();
    }
    function hit(target,carried){
      if(target.hasAttribute('data-pot')){
        const i=Number(target.dataset.pot),id=carried||session.tool;
        if(id.startsWith('pot-')){update('move',{pot:Number(id.slice(4)),to:i});return}
        if(id==='move'){
          if(session.pot===null){if(!state.alley.pots[i]){notice='先选一盆已经种好的香料。'}else{session.pot=i;notice='再选一个空盆位。'}draw();return}
          const from=session.pot;session.pot=null;update('move',{pot:from,to:i});return;
        }
        update(id==='water'?'water':id==='cut'?'harvest':'sow',{pot:i,kind:id});return;
      }
      if(target.hasAttribute('data-wall')){if(!carried||carried==='screen')update('wall',target.dataset.wall);return}
      if(target.hasAttribute('data-seat')){
        const i=Number(target.dataset.seat);
        if(state.alley.market.stage==='plan'){if(!carried||carried==='chair')update('seat',i)}
        else if(state.alley.market.stage==='show')update('serve',{seat:i,tray:carried||session.tray});
      }
    }
    const listen=(event,fn)=>host.addEventListener(event,fn,{signal});
    listen('click',e=>{
      const b=e.target.closest('button');if(!b||b.disabled||!host.contains(b))return;
      if(e.detail>0&&suppress?.source===b&&performance.now()<suppress.until){e.preventDefault();return}
      if(b.dataset.alTool){const id=b.dataset.alTool;if(id==='food'||id==='drink')session.tray=id;else session.tool=id;session.pot=null;notice='';draw();return}
      if(b.dataset.alCmd){update(b.dataset.alCmd,b.dataset.value);return}
      hit(b,null);
    });
    listen('change',e=>{if(e.target.dataset.alSelect)update(e.target.dataset.alSelect,e.target.value);else if(e.target.hasAttribute('data-al-focus'))onChange?.()});
    listen('input',e=>{
      if(!e.target.hasAttribute('data-al-focus'))return;
      const res=game.act('night',{cmd:'focus',value:Number(e.target.value)});if(!res.ok)return;
      state=res.state;e.target.parentElement.querySelector('output').textContent=state.alley.market.focus>=40&&state.alley.market.focus<=65?'画面清晰':'轮廓有些虚';paint();
    });
    listen('pointerdown',e=>{const b=e.target.closest('[data-carry]');if(!b||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,item:b.dataset.carry,source:b,moved:false}});
    listen('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){drag.moved=true;drag.source.setPointerCapture(e.pointerId);host.classList.add('al-dragging')}
      if(drag.moved){const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pot],[data-seat],[data-wall]');host.querySelector('.over')?.classList.remove('over');if(b&&host.contains(b))b.classList.add('over')}
    });
    function release(e,commit){
      if(!drag||drag.id!==e.pointerId)return;
      const d=drag;drag=null;host.classList.remove('al-dragging');host.querySelector('.over')?.classList.remove('over');
      if(!d.moved||!commit)return;
      suppress={source:d.source,until:performance.now()+350};
      const dest=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pot],[data-seat],[data-wall]');
      if(dest&&host.contains(dest)&&!dest.disabled)hit(dest,d.item);
    }
    listen('pointerup',e=>release(e,true));listen('pointercancel',e=>release(e,false));
    draw();
  }
  window.AlleyUI={titles,home,mount,stop,gallery,garnishTools};
})();
