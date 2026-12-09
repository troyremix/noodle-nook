(() => {
  'use strict';
  const $=id=>document.getElementById(id), game=window.NoodleGame;
  const icons={post:'guest-zhou',carver:'guest-lin',family:'guest-mother'};
  const estate=window.ShopEstate;
  const signature=window.SignatureUI;
  const alleyUI=window.AlleyUI;
  const weatherIcon={clear:'sun',rain:'rain',cloud:'cloud'};
  const html=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon=n=>`<i data-icon="${n}" aria-hidden="true"></i>`;
  const sprite=(n,cls='')=>`<canvas class="${cls}" data-sprite="${n}" aria-hidden="true"></canvas>`;
  const pad=n=>String(n).padStart(2,'0');
  const money=n=>`<span class="price" aria-label="${n}枚">${sprite('coin')}${n}</span>`;
  const bowl=s=>s.guest.dishId==='broth'?'eggbowl':'bowl';
  const button=(txt,action,graphic='arrow',cls='')=>`<button class="action ${cls}" data-click="${action}">${txt}${icon(graphic)}</button>`;
  const evening=s=>['summary','ending'].includes(s.phase);
  const views=['home','menu','shop','book','inn','pottery','ferry'];
  let view=views.includes(location.hash.slice(1))?location.hash.slice(1):'home', modal=null, timer=0, sound=false, audioCtx;
  let camera='street', studioOptions={},motion=true;
  const boardPin=document.createElement('button');
  boardPin.className='sig-street-pin';boardPin.dataset.sign='board';boardPin.hidden=true;
  $('worldHotspots').append(boardPin);
  const alleyPins={};
  for(const id of ['garden','parking','night']){
    const pin=document.createElement('button');pin.className='world-detail al-map-pin';pin.dataset.alley=id;pin.hidden=true;
    pin.title=pin.ariaLabel=alleyUI.titles[id];pin.append(document.createElement('span'));$('worldHotspots').append(pin);alleyPins[id]=pin;
  }
  try{sound=localStorage.getItem('noodlenook.sound')==='on';motion=localStorage.getItem('noodlenook.motion')!=='off'}catch{}
  const tone=(hz,at,duration,type='sine',volume=.045)=>{
    if(!audioCtx)return;const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+at;
    o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.012);
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+duration+.01)
  };
  function chime(kind){
    if(!sound)return;
    try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
      const tools={slice:[.065,1700,'highpass'],drop:[.23,680,'lowpass'],scoop:[.15,1150,'bandpass'],pour:[.25,1900,'lowpass'],season:[.09,2800,'highpass'],stir:[.17,1000,'bandpass'],wok:[.22,2000,'highpass'],shake:[.19,2100,'highpass']};
      if(tools[kind]){
        const [duration,frequency,filterType]=tools[kind],t=audioCtx.currentTime;
        const sample=audioCtx.createBuffer(1,Math.ceil(audioCtx.sampleRate*duration),audioCtx.sampleRate);
        const data=sample.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-4*i/data.length);
        const source=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),gain=audioCtx.createGain();
        source.buffer=sample;filter.type=filterType;filter.frequency.value=frequency;gain.gain.value=.12;
        source.connect(filter);filter.connect(gain);gain.connect(audioCtx.destination);source.start(t);
        if(kind==='slice')tone(167,0,.06,'triangle',.065);
        if(kind==='drop')tone(116,0,.14,'sine',.054);
        if(kind==='scoop')tone(650,.08,.14,'sine',.035);
        return;
      }
      if(kind==='ferryBell'||kind==='watch'||kind==='ebb'){
        const notes=kind==='ferryBell'?[349,698]:kind==='ebb'?[293.7,392,493.9]:[196,293.7];
        notes.forEach((hz,i)=>{tone(hz,i*.15,.83,'sine',.055);tone(hz*2.01,i*.15,.42,'sine',.014)});
        return;
      }
      const notes={serve:[523,659,784],buy:[392,494,587,784],light:[659,880],cook:[294,392],start:[392,494],day:[330,392,494,660],tap:[523]};
      (notes[kind]||notes.tap).forEach((n,i)=>tone(n,i*.085,kind==='cook'?.12:.28,kind==='cook'?'triangle':'sine'))
    }catch{}
  }
  function soundLabel(){const el=$('sound');el.innerHTML=icon(sound?'sound':'mute');el.title=el.ariaLabel=sound?'关闭声音':'打开声音';el.setAttribute('aria-pressed',String(sound));paintAssets(el)}
  function toast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),2400)}
  function celebrate(text){const b=document.createElement('b');b.className='spark-text';b.textContent=text;$('worldSpark').replaceChildren(b);setTimeout(()=>b.remove(),1900)}
  function scene(canvas,s,place='street'){
    const params={...s,weather:s.weather.id,evening:evening(s),guest:evening(s)?'':s.guest.id,view:place==='home'?'home':'street'};
    if(canvas.id==='world'){window.StreetLife.show({canvas,overlay:$('worldLife'),state:params,room:place==='home',motion:motion&&!$('dialog').open})}
    else drawShop(canvas,params);
  }
  function streetCaption(s){
    if(camera==='home')return evening(s)?'楼下的碗筷收好了，窗边还留着一盏暖灯。':'从二楼听得见巷里的脚步声，晨光落在自己的房间里。';
    const screening=s.alley.market;
    if(screening.stage==='show')return '银幕上正放着《'+window.AlleyLife.films[screening.film]+'》，点一下幕布就能回到夜市给街坊送餐。';
    if(screening.stage==='closed')return '《'+window.AlleyLife.films[screening.film]+'》散了场，灯串还亮着。点一下幕布，翻看今晚的合影。';
    const m=window.StreetLife.describe(s);
    if(m.wet)return m.time==='night'?'雨还在下，街角的窗灯映在湿石板上。':'雨点落进青石缝里，街坊撑伞从檐下经过。';
    return {morning:'花瓣落过花铺的玻璃顶，灶上的第一锅汤正冒着热气。',noon:'日光移到窗边，买花的街坊从门前经过。',sunset:'晚霞染上瓦片，橘猫守着檐下最后一小块暖光。',night:'巷子安静下来，厨房与街坊的窗灯还亮着。'}[m.time];
  }
  function renderGuest(s){
    const served=s.phase==='served', closing=evening(s);
    const progress=closing?3:s.servedToday+(served?0:1);
    let out=`<div class="guest-head"><h2>${icon(closing?'book':'guest')}${closing?'打烊小结':'今日来客'}</h2><span class="ticket">${pad(progress)} / 03</span></div>`;
    if(closing){
      out+=`<div class="guest-id"><div class="portrait">${sprite('book')}</div><div><h3>${s.phase==='ending'?'开张满一周':html(s.dayTitle)}</h3><small>第 ${s.day} 天 · 营业手记</small></div></div><p class="speech">${html(s.phase==='ending'?s.album.find(m=>m.id==='first-week')?.text||s.dayNote:s.dayNote)}</p><div class="summary-row"><span>今日接待</span><b>3 位客人</b></div><div class="summary-row"><span>营业收入</span><b>${s.earnedToday} 枚</b></div>`;
      if(s.events?.bonusToday)out+=`<div class="summary-row"><span>街坊任务谢礼</span><b>${s.events.bonusToday} 枚</b></div>`;
      const screening=s.album.find(m=>m.day===s.day&&m.screening)?.screening;
      if(s.alley.riderToday)out+='<div class="summary-row"><span>路餐酬谢</span><b>'+s.alley.riderToday+' 枚</b></div>';
      if(screening)out+='<div class="summary-row"><span>夜市收入</span><b>'+screening.pay+' 枚</b></div>';
      if(window.AlleyLife.invited(s)){
        const invite=screening?'<button data-alley="photo" data-day="'+s.day+'">翻看散场合影</button>':'<button data-alley="night">去露天电影夜市</button>';
        out+='<div class="estate-links">'+invite+'</div>';
      }
      if(s.upgrades.includes('loft'))out+=`<div class="estate-links"><button data-estate-room="home">${s.estate.stayDay===s.day?'看看住处':'上楼休息'}</button></div>`;
      out+=button(s.phase==='ending'?'继续经营':s.day===7?'收好第一周的回忆':'开始下一天',s.phase==='ending'?'continue':'nextDay');
    }else{
      out+=`<div class="guest-id"><div class="portrait">${sprite(icons[s.guest.id])}</div><div><h3>${html(s.guest.name)}</h3><small>${html(s.guest.role)}</small></div></div><p class="speech">${html(served?s.guest.reply:s.guest.quote)}</p>`;
      if(!served && s.preference)out+=`<p class="order-note"><b>口味</b>${html(s.preference.note)}</p>`;
      if(served && s.receipt)out+=`<button class="tasting-link" data-click="review">${html(s.receipt.title)} · 查看这碗面的出餐单 ${icon('arrow')}</button>`;
      if(s.order?.topping)out+=`<div class="guest-meal-art" aria-hidden="true"><canvas class="guest-bowl"></canvas>${s.order.drink?'<canvas class="guest-drink"></canvas>':''}</div>`;
      if(s.order?.topping||s.order?.drink||s.receipt?.lines?.length){
        const listed=served&&s.receipt?.lines?s.receipt.lines.map(line=>[line.kind,line.name,line.total]):[['noodle',s.dish.name,s.dish.price],...['topping','drink'].filter(k=>s.order[k]).map(k=>[k,s.order[k].name,s.order[k].price])];
        const labels={noodle:s.signatureOrderId?'招牌':'面底',topping:'浇头',drink:'饮品'};
        out+=`<div class="order-slip"><div class="slip-head"><span>${served?'已入账':'本桌点单'}</span><b>${served?s.lastReward:s.order.total} 枚</b></div>${listed.map(([k,n,p])=>`<div class="slip-item"><span><small>${labels[k]}</small>${html(n)}</span><span>${p} 枚</span></div>`).join('')}</div>`;
      }else{
        out+=`<div class="order">${sprite(bowl(s))}<div><small>${served?'面钱已入账':'客人点单'}</small><strong>${html(s.dish.name)}</strong></div>${money(served?s.lastReward:s.dish.price)}</div>`;
      }
      out+=served?button(s.servedToday===3?'收拾打烊':'迎接下一位客人','next'):button(s.phase==='cooking'?'回到后厨':'接单下厨','kitchen','pot');
    }
    $('guest').innerHTML=out;
    const dishArt=$('guest').querySelector('.guest-bowl');
    if(dishArt){
      const p=served?s.receipt?.recipe:window.HouseSpecials.find(s.houseSpecials,s.signatureOrderId)?.recipe;
      window.drawPlatedBowl(dishArt,{dish:s.guest.dishId,topping:s.order.topping.id,thickness:p?.width??s.preference.width,stock:p?.stock??s.preference.stock,oil:p?.oil??s.preference.oil,egg:p?.egg??s.upgrades.includes('stove'),glaze:served?p?.glaze:s.alley.glaze,ceramic:served?p?.ceramic:window.Pottery.mounted(s.pottery,'bowl'),herb:served?p?.herb:s.alley.garnish.noodle,cuts:p?.cuts||[]});
      const glass=$('guest').querySelector('.guest-drink');
      if(glass)window.drawMixedDrink(glass,s.order.drink.id,p?.drink);
    }
  }
  function renderProjects(s){
    const options=[['bunting','门前布置','#eee3cb'],['loft','建筑扩建','#e3e7cc'],['parking','街区设施','#e1e7df']];
    $('products').innerHTML=options.map(([id,category,color])=>{
      const item=estate.items.find(p=>p.id===id), owned=s.upgrades.includes(id);
      return `<button class="estate-project" data-project="${id}" aria-label="${html(item.name)}，${owned?'查看与调整':'预览方案'}"><span class="project-icon" style="--tint:${color}"><canvas data-project-art="${id}" aria-hidden="true"></canvas></span><span class="project-body"><small>${category}</small><b>${html(item.name)}</b><em class="${item.price?'':'gift'}">${owned?'已添置 · 查看':item.price?item.price+' 枚 · 预览方案':'开张赠礼 · 免费试摆'}</em></span>${icon('arrow')}</button>`
    }).join('');
    $('products').querySelectorAll('[data-project-art]').forEach(c=>window.drawDecorSprite(c,c.dataset.projectArt,s.estate.placements[c.dataset.projectArt]?.variant||0));
  }
  function addGrowthComparison(s){
    if(!s.upgrades.length&&!s.streetBoard)return;
    const panel=document.createElement('article');panel.className='journal-card growing-shop';
    panel.innerHTML=`<div class="book-heading"><h2>小馆的变化</h2><small>开张当天 ↔ 第 ${s.day} 天</small></div><div class="growth-compare" style="--split:50%"><canvas class="now" role="img" aria-label="如今的小馆"></canvas><canvas class="past" role="img" aria-label="开张时的小馆"></canvas><span class="split-line"></span><span class="compare-badge left">开张当天</span><span class="compare-badge right">现在</span><input type="range" class="growth-slider" aria-label="拖动比较开张当天与现在" min="0" max="100" value="50"></div><p class="growth-legend">左右拖动分界线，看你亲手改过的地方。</p>`;
    $('journal').firstElementChild.after(panel);
    const common={day:s.day,weather:'clear',view:'street',guest:'',evening:false};
    drawShop(panel.querySelector('.now'),{...common,estate:s.estate,upgrades:s.upgrades,lampLit:s.lampLit,streetBoard:s.streetBoard,alley:s.alley,pottery:s.pottery,totalServed:s.totalServed});
    drawShop(panel.querySelector('.past'),{...common,estate:estate.get({upgrades:[]}),upgrades:[],lampLit:false});
    const slider=panel.querySelector('input');slider.addEventListener('input',()=>slider.parentElement.style.setProperty('--split',slider.value+'%'));
  }
  function renderBook(s){
    const photos=s.album.filter(m=>m.id==='open'||m.id.startsWith('close-')).slice().reverse();
    const memories=s.album.filter(m=>m.id!=='open'&&!m.id.startsWith('close-')).slice().reverse();
    $('journal').innerHTML=`<article class="journal-card"><div class="book-heading"><h2>开张第一周</h2><small>累计端出 ${s.totalServed} 碗面</small></div><div class="week-chain">${Array.from({length:7},(_,i)=>`<div class="week-dot ${s.day>i+1||s.day===i+1&&evening(s)?'done':s.day===i+1?'current':''}">第 ${i+1} 天</div>`).join('')}</div></article>
    <div class="section-heading"><div class="section-title">${icon('store')}<h2>小馆相册</h2></div><span class="section-count">${photos.length} 张街景</span></div>
    <div class="diary-list">${photos.map((m,i)=>`<article class="album-piece"><canvas class="album-art" data-photo="${i}" role="img" aria-label="${html(m.title)}的街景"></canvas><h3>${html(m.title)}</h3><p>${html(m.text)}</p></article>`).join('')}</div>
    ${memories.length?`<article class="journal-card" style="margin-top:18px"><div class="book-heading"><h2>记住的瞬间</h2><small>${memories.length} 件小事</small></div><ul class="story-list">${memories.map(m=>`<li><time>DAY ${pad(m.day)}</time><b>${html(m.title)}</b><p>${html(m.text)}</p></li>`).join('')}</ul></article>`:''}`;
    if(s.receipts?.length){
      const section=document.createElement('article');section.className='journal-card tasting-journal';
      section.innerHTML=`<div class="book-heading"><h2>最近出餐</h2><small>留存最近六桌</small></div><div class="tasting-rows">${s.receipts.map((r,i)=>`<button data-history="${i}" class="tasting-row"><span class="stamp ${html(r.kind)}">${html(r.title)}</span><span><b>${html(mealName(r))}</b><small>第 ${r.day} 天 · ${html(r.guestName)}${r.lines?.some(l=>l.kind==='drink')?' · '+html(r.lines.find(l=>l.kind==='drink').name):''}</small></span><strong>${r.total} 枚</strong>${icon('arrow')}</button>`).join('')}</div>`;
      $('journal').firstElementChild.after(section);
    }
    addGrowthComparison(s);
    $('journal').firstElementChild.insertAdjacentHTML('afterend',signature.journal(s));
    $('journal').firstElementChild.insertAdjacentHTML('afterend',alleyUI.gallery(s));
    if(s.pottery.open)$('journal').firstElementChild.insertAdjacentHTML('afterend','<article class="journal-card inn-booklink"><div><h2>阿禾的陶器工坊</h2><p>已经出窑 '+s.pottery.fired+' 件，收到 '+Object.keys(s.pottery.seals).length+' 位街坊的回笺。</p></div><button data-nav="pottery" data-pot-gallery>看作品与回笺</button></article>');
    if(s.inn.open)$('journal').firstElementChild.insertAdjacentHTML('afterend','<article class="journal-card inn-booklink"><div><h2>河畔客栈的住客</h2><p>已接待 '+s.inn.roomNights+' 间夜，收到了 '+Object.keys(s.inn.cards).length+' 种旅客印记。</p></div><button data-nav="inn" data-inn-book>翻客栈留言簿</button></article>');
    $('journal').querySelectorAll('[data-al-photo]').forEach(c=>window.AlleyArt.paint(c,'night',s,s.album.find(m=>m.day===Number(c.dataset.alPhoto)&&m.screening).screening));
    const storyBook=document.createElement('div');$('journal').firstElementChild.after(storyBook);
    window.StreetEventUI.book({host:storyBook,game,chime,toast,refresh:render});
    $('journal').querySelectorAll('[data-photo]').forEach(c=>{const m=photos[+c.dataset.photo];drawShop(c,{day:m.day,weather:['clear','cloud','rain','clear','cloud','rain','clear'][(m.day-1)%7],estate:m.estate||estate.get({upgrades:m.upgrades||[]}),upgrades:m.upgrades||[],lampLit:m.lampLit,streetBoard:m.streetBoard,alley:m.alley,planter:m.planter,totalServed:m.totalServed,evening:m.id!=='open',guest:m.id==='open'?'post':''})})
  }
  function updateBalances(){
    const s=game.get();$('wallet').textContent=s.coins;
    $('saved').textContent=s.storageOK?'进度自动保存':'当前浏览器无法保存进度';
  }
  function render(){
    const s=game.get();$('pageTitle').textContent={home:'今日营业',menu:'小馆菜单',shop:'布置与扩建',book:'小馆手记',inn:'河畔客栈',pottery:'陶器工坊',ferry:'柳汀船行'}[view];
    $('dateStrip').innerHTML=view==='inn'?`${icon('leaf')} 柳汀渡口 <span>·</span> 第 ${pad(s.inn.night)} 夜`:`${icon('leaf')} 春日 <span>·</span> 第 ${pad(s.day)} 天`;$('wallet').textContent=s.coins;
    document.querySelectorAll('nav [data-nav]').forEach(b=>{b.classList.toggle('active',b.dataset.nav===view);b.setAttribute('aria-current',b.dataset.nav===view?'page':'false')});
    $('home').hidden=view!=='home';$('storeSection').hidden=view!=='home';$('estateEditor').hidden=view!=='shop';$('journal').hidden=view!=='book';$('menuBoard').hidden=view!=='menu';$('signatureMenu').hidden=view!=='menu';
    $('alleySection').hidden=view!=='home';
    $('innPanel').hidden=view!=='inn';
    $('potteryPanel').hidden=view!=='pottery';
    $('ferryPanel').hidden=view!=='ferry';
    if(view==='ferry'){
      const update=()=>{const f=game.get().ferry;$('dateStrip').textContent='柳汀水路 · 第 '+pad(f.trips+1)+' 班';updateBalances()};
      update();window.FerryUI.render({host:$('ferryPanel'),game,chime,toast,onChange:update,motion});
    }
    if(view==='pottery'){
      const update=()=>{const a=game.get().pottery;$('dateStrip').textContent='阿禾的窑院 · 已出窑 '+a.fired+' 件';updateBalances()};
      update();window.PotteryUI.render({host:$('potteryPanel'),game,chime,toast,onChange:update});
    }
    if(view==='inn')window.InnUI.render({host:$('innPanel'),game,chime,toast,motion,toggleMotion,onChange:()=>{const a=game.get().inn;updateBalances();$('dateStrip').innerHTML=`${icon('leaf')} 柳汀渡口 <span>·</span> 第 ${pad(a.night)} 夜`;paintAssets($('dateStrip'))}});
    if(view==='home'){
      if(camera==='home'&&!s.upgrades.includes('loft'))camera='street';
      const current=s.events?.current,withStory=current&&['offered','active'].includes(current.status);
      scene($('world'),s,camera);$('world').setAttribute('aria-label',camera==='home'?'店主的二楼住家':window.StreetLife.describe(s).name+'中的巷口小馆与街坊'+(withStory?'，'+current.title:''));
      const atmosphere=window.StreetLife.describe(s);
      $('worldScene').classList.toggle('close-view',camera==='close');
      $('worldHotspots').hidden=camera==='home';
      const balcony=estate.layout(s).find(item=>item.id==='balcony');
      alleyPins.garden.hidden=!balcony||camera==='home';
      if(balcony){alleyPins.garden.style.left=balcony.x*100+'%';alleyPins.garden.style.top=(balcony.y-.066)*100+'%'}
      alleyPins.parking.hidden=!s.upgrades.includes('parking')||camera==='home';
      const market=s.alley.market;
      const screenPin=alleyPins.night;
      screenPin.hidden=!market.wall||market.stage==='break'||camera==='home';
      screenPin.style.left=(market.wall==='west'?13.6:82)+'%';
      screenPin.dataset.alley=market.stage==='closed'?'photo':'night';screenPin.dataset.day=String(s.day);
      screenPin.title=screenPin.ariaLabel=market.stage==='closed'?'翻看散场合影':'走到电影幕布前';
      boardPin.hidden=!s.streetBoard||camera==='home';
      $('streetSpecial').hidden=boardPin.hidden;
      if(!boardPin.hidden){
        boardPin.title=boardPin.ariaLabel='翻看门口的「'+s.streetBoard.name+'」';
        $('streetSpecial').querySelector('span').textContent=s.streetBoard.name+'　·　已卖 '+s.streetBoard.sales+' 碗';
      }
      $('world').closest('.world-card').dataset.time=atmosphere.time;
      $('streetCaption').textContent=streetCaption(s);
      const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const playing=motion&&!reducedMotion;
      $('motionButton').hidden=camera==='home';
      $('motionButton').disabled=reducedMotion;
      $('motionButton').textContent=reducedMotion?'静景':playing?'动景 Ⅱ':'动景 ▷';
      $('motionButton').title=$('motionButton').ariaLabel=reducedMotion?'系统已减少动态效果':playing?'暂停街景动画':'播放街景动画';
      $('motionButton').setAttribute('aria-pressed',String(playing));
      $('openStatus').textContent=camera==='home'?'二楼住家':evening(s)?'已打烊':'营业中';$('dayTag').textContent='DAY '+pad(s.day);
      $('floorButton').textContent=s.upgrades.includes('loft')?'二楼住家':'二楼方案';
      document.querySelectorAll('[data-camera]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.camera===camera)));
      $('weather').innerHTML=icon(weatherIcon[s.weather.id])+html(atmosphere.name+' · '+s.weather.label);renderGuest(s);renderProjects(s);
      window.StreetEventUI.home({host:$('streetEvent'),game,chime,toast,refresh:render});
      alleyUI.home($('alleySection'),s);
    }
    if(view==='book')renderBook(s);
    if(view==='menu'){
      $('signatureMenu').innerHTML=signature.board(s);signature.paintBoard($('signatureMenu'),s);
      window.MenuBoard.render({host:$('menuBoard'),game,chime,toast});
    }
    if(view==='shop'){window.DecorEditor.render({host:$('estateEditor'),game,chime,toast,onChange:updateBalances,...studioOptions});studioOptions={}}
    $('saved').textContent=s.storageOK?'进度自动保存':'当前浏览器无法保存进度';paintAssets(document.querySelector('main'));
  }
  function go(dest,historyMode=true){if(!views.includes(dest))return;window.StreetLife.stop();if(view==='ferry'&&dest!=='ferry')window.FerryUI.pause();if(view==='shop'&&dest!=='shop')window.DecorEditor.destroy();if(view==='pottery'&&dest!=='pottery')window.PotteryUI.pause();view=dest;if(historyMode&&location.hash!=='#'+dest)history.pushState(null,'','#'+dest);render();window.scrollTo(0,0)}
  function openStudio(options){if($('dialog').open)close();studioOptions=options;go('shop')}
  window.addEventListener('popstate',()=>go(views.includes(location.hash.slice(1))?location.hash.slice(1):'home',false));
  function dlgHead(title){return `<div class="dialog-top"><h2 id="dialog-title">${html(title)}</h2><button class="close" data-click="close" aria-label="关闭">×</button></div>`}
  function showDialog(kind,body){
    alleyUI.stop();
    if(modal==='cook')window.NoodleKitchen.suspend();
    window.StreetLife.stop();
    modal=kind;$('dialog').dataset.mode=kind;$('dialogBody').innerHTML=body;paintAssets($('dialogBody'));
    if(!$('dialog').open)$('dialog').showModal();
    const heading=$('dialog-title');heading.tabIndex=-1;heading.focus({preventScroll:true});
  }
  function close(){alleyUI.stop();if(modal==='cook')window.NoodleKitchen.suspend();$('dialog').close();modal=null}
  $('dialog').addEventListener('close',()=>{if($('dialog').open)return;alleyUI.stop();if(modal==='cook')window.NoodleKitchen.suspend();modal=null;if(view==='home')scene($('world'),game.get(),camera);if(document.activeElement===document.body){const target=view==='home'?$('guest').querySelector('.action'):document.querySelector('nav .active');target?.focus({preventScroll:true})}});
  $('dialog').addEventListener('click',e=>{if(e.target===$('dialog')){const b=$('dialog').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}});
  function change(action,param){const res=game.act(action,param);if(!res.ok)toast(res.message);return res}
  function kitchen(){
    if(game.get().phase!=='cooking'){render();return}
    window.StreetLife.stop();
    const dialog=$('dialog');
    modal='cook';dialog.dataset.mode='cook';
    window.NoodleKitchen.open({
      host:$('dialogBody'),game,paintAssets:window.paintAssets,chime,
      onChange:render,onClose:close,
      onServe:()=>{render();chime('serve');finishKitchen(game.get().receipt)}
    });
    if(!dialog.open)dialog.showModal();
    const heading=$('dialog-title');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
  }
  function displayNumber(n,d=1){return Number(n.toFixed(d)).toString()}
  function mealName(r){if(r.signature)return r.dishName;const top=r.lines?.find(l=>l.kind==='topping');return top?top.name+' · '+(r.lines.find(l=>l.kind==='noodle')?.name||r.dishName):r.dishName}
  function finishKitchen(r,historic=false,index=0){
    if(!r)return;
    const s=game.get(),p=r.recipe, firstLamp=!historic&&s.totalServed===1&&s.coins>=15&&!s.upgrades.includes('lamp');
    const texture=p.texture||'';
    const metrics=[['面宽',displayNumber(p.width)+' mm'],['下锅',displayNumber(p.elapsed)+' 秒'],['平均火力',displayNumber(p.heat)+' / 5'],['盐',displayNumber(p.salt)+' g'],['葱油',displayNumber(p.oil)+' mL'],['原汤 ∶ 清水',displayNumber(p.stock,0)+' ∶ '+displayNumber(100-p.stock,0)]];
    const lines=r.lines||[],topping=lines.find(l=>l.kind==='topping'),drink=lines.find(l=>l.kind==='drink');
    const accounting=`${lines.length?'菜品合计':'面钱'} ${r.base} 枚${r.tip?' ＋ 打赏 '+r.tip+' 枚':''}${r.discount?' − 减收 '+r.discount+' 枚':''}`;
    const breakdown=lines.length?`<div class="sale-lines">${lines.map(l=>`<div class="sale-line"><div><b>${html(l.name)}${l.firstMastery?'<em class="first-mastery">新拿手菜章</em>':''}</b><small>${html(l.comment||'')}</small></div><strong>${l.base} 枚${l.tip?' ＋'+l.tip+' 打赏':''}${l.discount?' −'+l.discount+' 减收':''}</strong></div>`).join('')}</div>`:'';
    const recorded=[];
    const extras=Object.entries(r.garnishes||{}).filter(([k,id])=>window.AlleyLife.herbs[id]).map(([k,id])=>(k==='noodle'?'面碗':'饮料')+'配'+window.AlleyLife.herbs[id].name+' +'+window.AlleyLife.herbs[id].price+' 枚');
    if(r.recipe.glaze&&window.AlleyLife.glazes[r.recipe.glaze])extras.push(window.AlleyLife.glazes[r.recipe.glaze].name+'面碗');
    if(r.recipe.ceramic)extras.push('手作面碗「'+r.recipe.ceramic.name+'」');
    if(r.riderBonus)extras.push('骑行队已取餐，另收酬谢 '+r.riderBonus+' 枚');
    if(p.topping)recorded.push('炒锅 '+displayNumber(p.topping.elapsed)+' 秒，平均 '+displayNumber(p.topping.heat)+' 档火，翻炒 '+p.topping.tosses+' 次');
    if(p.drink&&drink){
      const beverage=window.NoodleMenu.drinks.find(d=>d.id===drink.id);
      if(beverage)recorded.push(beverage.components.map(c=>c.name+' '+(p.drink.volumes[c.id]||0)+' mL').join('、')+'，加冰 '+p.drink.ice+' 块，'+(beverage.method==='shake'?'摇':'搅')+p.drink.mix+' 次');
    }
    const story=!historic && s.guest.storyReply && r.kind!=='complaint'?`<p class="skinny receipt-story">${html(s.guest.storyReply)}</p>`:'';
    showDialog('receipt',dlgHead('出餐单')+`<div class="receipt-hero"><canvas id="platedReceipt" role="img" aria-label="${html(mealName(r))}的成品"></canvas>${drink?`<canvas id="receiptDrink" class="receipt-glass" role="img" aria-label="${html(drink.name)}"></canvas>`:''}<span class="stamp ${html(r.kind)}">${html(r.title)}</span></div>
      <div class="receipt-name"><div><small>第 ${r.day} 天 · ${html(r.guestName)}的点单</small><h3>${html(mealName(r))}</h3></div><span>${html(texture)}</span></div>${signature.receipt(s,r,index)}
      <p class="speech">${html(r.comment)}</p>${story}
      <dl class="recipe-spec">${metrics.map(([label,v])=>`<div><dt>${label}</dt><dd>${html(v)}</dd></div>`).join('')}</dl>${recorded.length?`<details class="batch-details"><summary>查看这桌的炒制与调饮记录</summary>${recorded.map(v=>`<p>${html(v)}</p>`).join('')}</details>`:''}${breakdown}
      ${extras.length?'<p class="al-slip">'+html(extras.join(' · '))+'</p>':''}<div class="receipt-sum"><span>${html(accounting)}</span><b>实收 ${r.total} 枚</b></div>${window.StreetEventUI.receipt(r)}
      <div class="modal-actions">${firstLamp?button('去看看第一盏灯','firstLamp','sun'):button(historic?'收起出餐单':'回到营业台','close',historic?'book':'store')}</div>`);
    window.drawPlatedBowl($('platedReceipt'),{thickness:p.width,cuts:Array.isArray(p.cuts)?p.cuts:[],stock:p.stock,oil:p.oil,egg:p.egg??false,glaze:p.glaze,ceramic:p.ceramic,herb:p.herb,dish:r.dishId,topping:topping?.id,softness:/软|烂/.test(texture)?1.8:/硬|生/.test(texture)?.6:1});
    if(drink)window.drawMixedDrink($('receiptDrink'),drink.id,p.drink);
  }
  function help(){
    showDialog('help',dlgHead('小馆怎么玩')+`<ol class="guide-list">
      <li><b>接单切面。</b>看客人的口味，在面皮上拖动下刀。刀距决定粗细，宽面需要多煮一会儿。捞出面后，自行搭配盐、葱油、原汤和清水。</li>
      <li><b>炒一份浇头。</b>在炒锅按顺序下料，调火、翻锅，看准熟度收锅。面锅和炒锅可以同时开，也可以分开做。</li>
      <li><b>调一杯饮品。</b>按住原料控制倒入量，加冰后照配方搅拌或摇匀。面、浇头和饮品各自计价，每项都可能得到打赏或投诉。</li>
      <li><b>做自己的招牌。</b>在出餐单上选「把这碗写成招牌」，起名挂牌。明天第一桌会照着菜名点单，配方夹在后厨。卖满十碗可以挂上周伯的手写菜牌。</li>
      <li><b>挂推荐牌。</b>翻开菜单，给一款浇头和一款饮品挂上推荐牌。客人会按喜好点单，已经接下的单子照旧做。</li>
      <li><b>接街坊的委托。</b>营业台和手记都能接单。时限按结账桌数推进，关游戏不会耗时。达成目标时，谢礼直接存进钱包，纪念物收进手记。</li>
      <li><b>走进街坊生活。</b>装好阳台就能播种香料。划出车位后可以约菜农、陶匠或骑行队。第三天起能筹备电影夜市，打烊后开映，亲手送餐、拍合影。</li>
      <li><b>去河畔开客栈。</b>接下钥匙，看旅客来信，摆家具、定房价、送晚安盘。平常熄灯结房钱。进「渡口大汛」可亲手搬箱、铺床、抛缆接人，守完四更也会迎来下一夜。</li>
      <li><b>去柳汀船行掌舵。</b>选码头、配客货，看横流把船对准浮标。靠岸收船钱，送来的住客能在河畔客栈接待。到船坞摆舱具、换龙骨或亲手补船。</li>
      <li><b>在陶器工坊开窑。</b>按住泥坯边缘塑形，蘸釉在器身画纹，拉风箱烧过三段窑火。出窑后为作品落款，可以交付、陈列或送去店里使用。</li>
      <li><b>把小馆盖起来。</b>每天接三桌，用收入买灯、布置门前、扩建二楼或规划车位。到手记里看改造前后的街景和最近的出餐单。</li></ol>
      <p class="skinny">关上后厨会暂停炉火。进度保存在当前浏览器里。</p><div class="modal-actions">${button('知道了','close','check')}</div>`)
  }
  function ending(){
    const s=game.get();showDialog('ending',dlgHead('小馆的第一个星期')+`<canvas id="endArt" class="album-art" aria-label="第一周的小馆"></canvas><p class="end-blurb">${html(s.album.find(m=>m.id==='first-week')?.text||s.dayNote)}</p><div class="summary-row"><span>端出的热面</span><b>${s.totalServed} 碗</b></div><div class="summary-row"><span>亲手添置的物件</span><b>${s.upgrades.length} 件</b></div><div class="modal-actions">${button('翻开手记','openBook','book','secondary')}${button('继续经营','continue')}</div>`);scene($('endArt'),s)
  }
  function handle(action){
    if(action==='close'){close();return}if(action==='help'){help();return}
    if(action==='backHome'||action==='openBook'){close();go(action==='backHome'?'home':'book');return}
    if(action==='firstLamp'){openStudio({initialItem:'lamp'});return}
    if(action==='kitchen'){if(game.get().phase==='order'&&!change('accept').ok)return;chime('start');render();kitchen();return}
    if(action==='review'){finishKitchen(game.get().receipt);return}
    if(['next','nextDay','continue'].includes(action)){
      const r=change(action);if(!r.ok)return;if($('dialog').open)close();chime(action==='next'?'tap':'day');render();if(r.state.phase==='ending')ending();else if(action!=='next')celebrate('第 '+r.state.day+' 天 · 开门啦');return
    }
  }
  function revealBoard(message){
    if($('dialog').open)close();
    camera='street';go('home');chime('light');toast(message);
  }
  function openSignature(action,id){
    const s=game.get(),card=window.HouseSpecials.find(s.houseSpecials,action==='board'?s.houseSpecials.activeId:id);
    if(action==='choose'){showDialog('signature',dlgHead('从出餐单挑一碗')+signature.choose(s));return}
    if(action==='write'){
      const r=s.receipts[id];if(!r)return;
      const saved=window.HouseSpecials.find(s.houseSpecials,signature.recordId(s,r,id));
      if(saved){openSignature('card',saved.id);return}
      showDialog('signature',dlgHead('把这碗写成招牌')+signature.editor(s,id));
      signature.bowl($('dialogBody').querySelector('.sig-paper-bowl'),r.dishId,r.recipe);
      $('dialog').scrollTop=0;$('signatureName').focus({preventScroll:true});return;
    }
    if(!card)return;
    if(action==='first'){finishKitchen(card.firstReceipt,true,-1);return}
    if(action==='post'||action==='hang'){
      const result=change(action==='post'?'postSpecial':'hangPlaque',card.id);
      if(result.ok)revealBoard(result.message);return;
    }
    showDialog('signature',dlgHead('招牌手记')+signature.cardView(s,card));
    signature.bowl($('dialogBody').querySelector('.sig-paper-bowl'),card.dishId,card.recipe);
    $('dialog').scrollTop=0;
  }
  document.addEventListener('submit',e=>{
    if(e.target.id!=='signatureForm')return;
    e.preventDefault();
    const result=game.act('writeSpecial',{index:Number(e.target.dataset.index),name:$('signatureName').value});
    if(!result.ok){e.target.querySelector('.sig-error').textContent=result.message;$('signatureName').focus();return}
    revealBoard(result.message);
  });
  document.addEventListener('click',e=>{const t=e.target.closest('[data-click],[data-nav],[data-project],[data-camera],[data-neighbors],[data-estate-room],[data-history],[data-world-detail],[data-sign],[data-alley],#sound,#motionButton');if(!t)return;
    if(t.dataset.alley){const type=t.dataset.alley;showDialog('alley',dlgHead(alleyUI.titles[type])+'<div id="alleyDesk"></div>');alleyUI.mount({type,host:$('alleyDesk'),game,onChange:render,day:Number(t.dataset.day),motion,chime});return}
    if(t.dataset.sign){openSignature(t.dataset.sign,Number(t.dataset.id));return}
    if(t.id==='motionButton'){toggleMotion();return}
    if(t.dataset.worldDetail){
      const kind=t.dataset.worldDetail;
      if(kind==='post'||kind==='florist'){openStudio({initialTab:'neighbors',initialNeighbor:kind});return}
      window.StreetLife.react(kind);
      if(kind==='cat'){$('streetCaption').textContent='橘猫眯起眼蹭了蹭你的手，尾巴轻轻摇了一下。';chime('light')}
      if(kind==='bell'){$('streetCaption').textContent='叮——清脆的风铃声，从小馆的檐角一直传到巷尾。';chime('light')}
      return;
    }
    if(t.id==='sound'){sound=!sound;try{localStorage.setItem('noodlenook.sound',sound?'on':'off')}catch{}soundLabel();if(sound)chime('start');toast(sound?'声音已打开':'声音已关闭');return}
    if(t.dataset.nav){e.preventDefault();if(t.hasAttribute('data-inn-book'))window.InnUI.openBook();if(t.hasAttribute('data-pot-gallery'))window.PotteryUI.openGallery();if($('dialog').open)close();go(t.dataset.nav);return}
    if(t.dataset.project){openStudio({initialItem:t.dataset.project});return}
    if(t.dataset.camera){if(t.dataset.camera==='home'&&!game.get().upgrades.includes('loft')){openStudio({initialItem:'loft'});return}camera=t.dataset.camera;render();return}
    if(t.hasAttribute('data-neighbors')){openStudio({initialTab:'neighbors'});return}
    if(t.dataset.estateRoom){openStudio({initialTab:'home',initialView:'home'});return}
    if(t.dataset.history!==undefined){const i=Number(t.dataset.history);finishKitchen(game.get().receipts[i],true,i);return}handle(t.dataset.click)
  });
  function toggleMotion(){motion=!motion;try{localStorage.setItem('noodlenook.motion',motion?'on':'off')}catch{}render()}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)window.StreetLife.stop();else if(view==='home'&&!$('dialog').open)scene($('world'),game.get(),camera)});
  window.addEventListener('pagehide',()=>window.StreetLife.stop());
  paintAssets(document.querySelector('.mast'));soundLabel();render()
})();



