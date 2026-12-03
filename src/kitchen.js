(() => {
  'use strict';
  const W = 336, H = 172, EDGE = 88, SCALE = 31;
  const flameNames = ['','微火','小火','中火','旺火','猛火'];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const fmt = value => Number(value).toFixed(1).replace(/\.0$/, '');
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const btn = (text, name, cls='nk-small', extra='') => '<button type="button" class="'+cls+'" data-nk="'+name+'" '+extra+'>'+text+'</button>';
  let session,lastPlace;
  const ticketKey = s => [s.day,s.totalServed,s.guest.id].join('/');
  const stationKey='noodle-nook.workstation';
  function rememberStation(s,station){
    lastPlace={key:ticketKey(s),station};
    try{window.sessionStorage?.setItem(stationKey,JSON.stringify(lastPlace))}catch{}
  }
  function initialStation(s,preferred){
    if(!lastPlace){try{lastPlace=JSON.parse(window.sessionStorage?.getItem(stationKey)||'null')}catch{}}
    const saved=lastPlace?.key===ticketKey(s)?lastPlace.station:null;
    const active=s.wok?.ingredients.length&&!s.wok.ready?'wok':s.bar&&!s.bar.ready&&(Object.keys(s.bar.volumes).length||s.bar.ice)?'bar':'noodles';
    const station=preferred||saved||active;
    return station==='wok'&&s.order?.topping||station==='bar'&&s.order?.drink?station:'noodles';
  }

  function paintWorktop(c, stage, k, options) {
    if(c.width !== W || c.height !== H){c.width=W; c.height=H}
    const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
    const poly=(pts,color)=>{g.fillStyle=color;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill()};
    const line=(x,y,X,Y,color,thickness=1)=>{let n=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y)));for(let i=0;i<=n;i++)rect(x+(X-x)*i/(n||1),y+(Y-y)*i/(n||1),thickness,thickness,color)};
    const oval=(x,y,rx,ry,color)=>{for(let j=-ry;j<=ry;j++){const span=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/ry/ry)));rect(x-span,y+j,Math.max(1,span*2),1,color)}};
    const t=options.animTime;
    rect(0,0,W,H,'#b98457');
    for(let j=0;j<7;j++){rect(0,j*27+5,W,2,'#8d6647');rect(0,j*27+7,W,1,'#cca176')}
    for(let i=0;i<93;i++){const x=(i*73)%W,y=(i*31)%H;rect(x,y,3+i%15,1,i%2?'#b07d52':'#c79368')}
    if(stage==='cut'){
      // Woven cloth, bamboo mat and a flour-dusted wooden chopping board.
      rect(2,7,50,156,'#8c8b66');for(let y=10;y<160;y+=6)rect(3,y,48,2,'#b8b79a');for(let x=4;x<=49;x+=7)rect(x,8,2,152,'#b0ac85');
      rect(43,16,272,142,'#78563c');rect(40,12,272,140,'#aa7b50');rect(43,11,268,136,'#d1a672');rect(45,13,264,129,'#e2bb84');
      for(let i=0;i<100;i++){let x=48+i*47%248,y=15+i*53%123;rect(x,y,2+i%10,1,i%3?'#d6ad78':'#d9b580')}
      for(let j=0;j<27;j++){let x=51+(j*43)%251,y=39+(j*23)%99;rect(x,y,2,1,'#ead2a2')}
      // Ruler indexing from the currently exposed dough edge. Each notch is 0.5 mm.
      rect(EDGE,28,164,2,'#977951');
      g.font='bold 8px monospace';g.fillStyle='#7e623e';
      for(let j=0;j<=10;j++){const x=EDGE+SCALE*j*.5;rect(x,27,1,j%2?4:7,'#87704c');if(!(j%2))g.fillText(String(j/2),Math.round(x)-2,24)}
      poly([[EDGE,47],[EDGE+4,42],[270,42],[281,49],[283,111],[275,118],[EDGE,118]],'#aa875c');
      poly([[EDGE,45],[EDGE+5,39],[271,39],[280,46],[281,106],[274,112],[EDGE,112]],'#edd5a0');
      rect(EDGE+3,42,177,3,'#f9e6b4');rect(EDGE,46,2,63,'#f8e6b8');rect(EDGE,110,186,2,'#cda977');
      for(let i=0;i<66;i++){const x=92+(i*37)%179,y=45+(i*13)%59;rect(x,y,2+i%3,1,i%3?'#e1c38e':'#f6e0ad')}
      // Cut ribbons accumulate on the left as their real widths vary.
      k.cuts.slice(-8).forEach((value,i)=>{const x=7+i*3.7,y=45+(i%3)*5;const thick=Math.max(2,Math.round(value*1.9));
        [[x,y],[x+2,y+12],[x+5,y+30],[x+4,y+50],[x+10,y+66]].slice(0,-1).forEach((v,j)=>{const next=[[x+2,y+12],[x+5,y+30],[x+4,y+50],[x+10,y+66]][j];line(v[0],v[1],next[0],next[1],'#977d52',thick+1);line(v[0],v[1],next[0],next[1],'#efdbad',thick);line(v[0],v[1],next[0],next[1],'#fff0c1')})
      });
      const x=Math.round(EDGE+SCALE*options.width), drag=options.drag;
      rect(EDGE+2,46,x-EDGE-2,61,'rgba(213,167,80,.19)');for(let y=34;y<126;y+=5)rect(x,y,1,3,'#805b3d');
      const bladeY=drag?clamp(drag.y,44,118):56;
      // Steel cleaver is aligned to the measurement, with its handle extending right.
      poly([[x,bladeY-16],[x+23,bladeY-19],[x+29,bladeY-15],[x+24,bladeY+12],[x+3,bladeY+16],[x,bladeY+11]],'#61726a');
      poly([[x+2,bladeY-15],[x+22,bladeY-17],[x+25,bladeY-14],[x+21,bladeY+10],[x+2,bladeY+13]],'#bdc9b6');
      line(x+3,bladeY+12,x+22,bladeY+8,'#f7f4d8',2);line(x+4,bladeY-11,x+16,bladeY-13,'#dce2ce',2);
      line(x+23,bladeY-13,x+47,bladeY-25,'#76593e',6);line(x+24,bladeY-14,x+45,bladeY-24,'#ac7c50',3);
      rect(x+32,bladeY-17,2,2,'#dfc996');
      if(drag){line(x,drag.startY,x,bladeY,'#855f3e',2)}
      const blink=!options.reduced&&t-options.lastCut<260;
      if(blink){for(let i=0;i<7;i++)rect(x-8+i*4,109-(i*7)%12,2,2,'#fff0c4')}
      return;
    }
    if(stage==='mix'){
      const bowl=options.plate;
      if(bowl){g.drawImage(bowl,0,15,W,137)}
      if(options.pouring){const seasoning=options.pouring, color={salt:'#fcf9dc',oil:'#bc8634',stock:'#ba8c4b',water:'#abccc0'}[seasoning];
        for(let j=0;j<12;j++){const y=(Math.floor(t*.055)+j*7)%69;rect(218-y*.62,22+y,seasoning==='salt'?2:3,seasoning==='salt'?2:5,color)}}
      return;
    }
    // Enamel backsplash and stove; flames, bubbles and the colour of the ribbons react to heat and time.
    rect(0,0,W,79,'#c1cbb4');for(let y=0;y<80;y+=17){rect(0,y,W,1,'#a7b299');for(let x=(y%34?0:-18);x<W;x+=36){rect(x,y,1,17,'#a6b19b');rect(x+1,y+1,34,1,'#dce1c7')}}
    rect(0,75,W,4,'#8c7355');rect(13,28,56,3,'#8e6d4b');
    for(let i=0;i<3;i++){const x=17+i*16;rect(x,13-i%2*3,12,14+i%2*3,['#9f7d59','#899977','#c19b62'][i]);rect(x+1,11-i%2*3,10,3,'#6a6550');rect(x+3,18,6,5,'#dccba5')}
    rect(79,121,172,29,'#667564');rect(82,121,166,4,'#9ea98a');rect(84,149,13,4,'#576553');rect(231,149,13,4,'#576553');
    rect(99,125,134,8,'#464f40');const phase=options.running?t:0;
    for(let i=0;i<12;i++){const x=102+i*11,move=Math.sin(phase*.008+i)*2.5;const height=6+k.heat*2+move;
      poly([[x,129],[x+2,123],[x+6,129-height],[x+10,129]],'#d58746');poly([[x+2,129],[x+6,126-height*.45],[x+8,129]],'#f3c863')}
    rect(90,71,19,7,'#526050');rect(220,71,19,7,'#526050');
    poly([[100,65],[231,65],[226,100],[215,117],[200,124],[130,124],[114,115],[105,102]],'#4d6258');
    poly([[104,70],[227,70],[222,100],[212,114],[197,120],[132,120],[118,112],[109,99]],'#8caa96');
    rect(115,80,6,19,'#bac6a1');rect(123,97,3,12,'#a9b99a');rect(203,89,5,19,'#7b9584');
    oval(165,65,66,15,'#586b5c');oval(165,64,61,11,'#d1c78e');oval(165,64,57,9,'#c8b77d');
    const cooked=k.dose/options.ideal;const nColor=cooked<.6?'#e6c678':cooked<1.25?'#f2d694':'#e5d3aa';
    for(let i=0;i<10;i++){const xx=122+(i*13)%79, yy=61+i%6;for(let dx=0;dx<17;dx++)rect(xx+dx,yy+Math.sin((dx+i)*.43+phase*.002)*(1+cooked*.3),1,Math.ceil(k.width*.48),nColor)}
    for(let i=0;i<4+k.heat*2;i++){const x=120+(i*17)%86,y=61+(i*11)%7;const a=(phase*.003+i*.21)%1;rect(x,y-a*4,2+a*2,1,'#f6e6aa');rect(x-1,y-a*4+1,1,1,'#e7d79f')}
    for(let i=0;i<3+k.heat;i++){const y=(phase*.018+i*14)%41,x=134+i*10+Math.sin(y*.14+i)*3;rect(x,49-y,2,4,'#e6e7d0');rect(x+2,46-y,2,3,'#f2edd6')}
    const lift=options.drag?clamp(options.drag.startY-options.drag.y,0,60):0;
    line(197,64-lift,255,16-lift*.4,'#675c47',4);line(198,64-lift,255,17-lift*.4,'#b9bba2',2);
    oval(195,65-lift,17,5,'#6c7867');oval(195,64-lift,14,3,'#a6ae91');
    for(let i=0;i<7;i++)rect(183+i*4,63-lift,1,3,'#6e7967');
    rect(198,134,25,9,'#52614f');rect(201+Math.round(k.heat)*3,136,2,5,'#d4c39a');
  }

  const sessionActive = instance => session===instance && instance.host.isConnected;
  function act(a,name,param){
    const result=a.game.act(name,param);
    if(result.ok){a.state=result.state}
    else{const message=a.host.querySelector('.nk-status');if(message)message.textContent=result.message}
    return result;
  }
  function flushClocks(a,now=performance.now()){
    const seconds=Math.min(5,Math.max(0,(now-a.tick)/1000));
    if(seconds<.001)return;
    a.tick=now;
    if(a.running&&a.state.kitchen.stage==='boil')act(a,'boil',seconds);
    if(a.wokRunning&&!a.state.wok?.ready&&a.state.wok?.ingredients.length)act(a,'wokTick',seconds);
  }
  function stopPour(a){clearInterval(a.holdTimer);a.holdTimer=null;a.pouring=null;a.host.querySelectorAll('.pouring').forEach(el=>el.classList.remove('pouring'))}
  function suspend(){
    const a=session;if(!a)return;flushClocks(a);a.running=a.wokRunning=false;stopPour(a);cancelAnimationFrame(a.frame);
    if(a.station==='bar')window.NoodleBar?.unmount();
    a.controller.abort();session=null;
  }
  function point(c,e){
    const box=c.getBoundingClientRect(),scale=Math.min(box.width/W,box.height/H);
    return {x:(e.clientX-box.left-(box.width-W*scale)/2)/scale,y:(e.clientY-box.top-(box.height-H*scale)/2)/scale};
  }
  const adjustWidth = val => Math.round(clamp(val,.8,5)*10)/10;
  const noodleStage = k => ({cut:'切面',boil:'掌火',mix:'调味'})[k.stage];
  function nextStation(s){
    if(s.order?.topping&&!s.wok?.ready)return 'wok';
    if(s.order?.drink&&!s.bar?.ready)return 'bar';
    return 'noodles';
  }
  function shell(a){
    const s=a.state,r=s.order||{};
    const errand=s.events?.current;
    const special=s.signatureOrderId?window.HouseSpecials.find(s.houseSpecials,s.signatureOrderId):null;
    const deferred=special&&window.StreetEvents.conflicts(errand,special.recipe)||window.StreetEvents.riderConflict(errand,s.menuTicket);
    const docket=errand?.status==='active'?'<div class="nk-task-note"><b>'+esc(errand.title)+'</b><span>'+esc(deferred?'这桌先照原单出餐，委托顺延一桌。':errand.stepText)+'</span><small>余 '+errand.remaining+' 桌</small></div>':'';
    const station=(id,label,subtitle)=>'<button type="button" class="nk-station" data-nk="station-'+id+'" aria-pressed="'+(a.station===id)+'"><b>'+label+'</b><small data-val="tab-'+id+'">'+esc(subtitle)+'</small></button>';
    return '<section class="nk"><header><div><small>'+esc(s.guest.name)+' 的点单</small><h2 id="dialog-title" tabindex="-1">'+esc(s.dish.name)+'</h2></div>'+btn('×','close','close','aria-label="关闭灶台并暂停"')+'</header>'+docket+(special?window.SignatureUI.kitchen(s):'')+
      '<div class="nk-stations" role="group" aria-label="本单备餐台">'+station('noodles','面案与汤锅',noodleStage(s.kitchen))+
      (r.topping?station('wok','浇头炒锅',r.topping.name):'')+(r.drink?station('bar','调饮台',r.drink.name):'')+'</div>'+
      (a.station!=='noodles'?'<div class="nk-burner" data-val="pot-strip"><div><b>面锅</b><span data-val="pot-label"></span></div>'+btn('离火','pot-pause')+btn('捞面','pot-lift')+'</div>':'')+
      (a.station!=='wok'&&r.topping?'<div class="nk-burner" data-val="wok-strip"><div><b>炒锅</b><span data-val="pan-label"></span></div>'+btn('离火','pan-pause')+btn('去起锅','station-wok-quick')+'</div>':'');
  }
  function stageHTML(a){
    const s=a.state,k=s.kitchen,p=s.preference;
    const name=k.stage,step=['cut','boil','mix'].indexOf(name);
    const broth=s.guest.dishId==='broth';
    const progresses=['切面','掌火',broth?'调汤':'拌汁'].map((x,i)=>'<li class="'+(i===step?'current':i<step?'done':'')+'" '+(i===step?'aria-current="step"':'')+'><b>0'+(i+1)+'</b>'+x+'</li>').join('');
    const h='<ol class="nk-steps">'+progresses+'</ol><p class="nk-note">'+esc(p.note)+'</p>';
    let title,instructions,controls,extra='',footer,legend,sceneAria;
    if(name==='cut'){
      title='刀距';legend='砧板刻度 · 毫米';sceneAria='切面砧板。左右方向键移动刀，Enter 或空格落刀。';
      instructions='在面皮上左右移动选刀距，再向下划一刀。左边收拢的面条就是这一碗的面。';
      controls='<h3>手擀面皮</h3><div class="nk-pair"><label for="nkWidth">落刀宽度</label><strong data-val="blade"></strong></div><input id="nkWidth" class="nk-range" type="range" min="0.8" max="5" step=".1" value="'+a.width+'" data-range="width"><div class="nk-ticks"><span>细面 0.8</span><span>宽面 5.0</span></div><div class="nk-keys">'+btn('落一刀','slice')+btn('撤回上刀','uncut')+'</div><div class="nk-read">已切 <b data-val="count"></b> 刀，平均 <b data-val="mean"></b><br>客人喜欢约 '+fmt(p.width)+' 毫米</div>';
      footer=btn('下面入锅','drop','action');
    }else if(name==='boil'){
      title='面锅';legend='手柄向上拖可捞面';sceneAria='煮面锅，向上拖动漏勺捞面，也可以使用捞面按钮。';
      instructions='火力越旺，面熟得越快。看锅边刻度，在喜欢的口感区间把漏勺提起来。';
      controls='<h3>掌火候</h3><div class="nk-pair"><label for="nkHeat">炉火</label><strong data-val="heat"></strong></div><input id="nkHeat" class="nk-range" type="range" min="1" max="5" step="1" data-range="heat" value="'+k.heat+'"><div class="nk-ticks"><span>微火</span><span>猛火</span></div><div class="nk-meter-title"><span>面条熟度</span><b data-val="doneness"></b></div><div class="nk-meter" aria-hidden="true"><i class="zone"></i><i class="pin"></i></div><div class="nk-ticks"><span>偏生</span><span>客人喜欢</span><span>过软</span></div><div class="nk-read">客人偏爱 <b>'+esc(p.texture)+'</b> · 建议'+flameNames[Math.round(p.heat)]+'<br>已下锅 <b data-val="elapsed"></b> 秒</div>';
      footer=btn(a.running?'暂时离火':'继续加热','pause','nk-small')+btn('捞面出锅','lift','action');
    }else{
      title=broth?'调汤':'拌汁';legend='成碗预览';sceneAria='随配方改变的成品面碗';
      instructions='按住配料持续倒入，松手停下。滑动量尺可直接控制用量。';
      controls='<h3>'+(broth?'兑一碗清汤':'调一碟葱油拌汁')+'</h3><div class="nk-ratio"><span data-val="ratio"></span></div><div class="nk-pair"><span>高汤 <b data-val="stockLabel"></b></span><span>清水 <b data-val="waterLabel"></b></span></div><div class="nk-read">手切面宽 <b>'+fmt(k.width)+' 毫米</b> · 下锅 <b>'+fmt(Math.round(k.elapsed*10)/10)+' 秒</b></div><details class="nk-reference"><summary>看客人的口味参考</summary><p>高汤约 '+p.stock+'% · 盐约 '+fmt(p.salt)+' 克 · 葱油约 '+fmt(p.oil)+' 毫升</p></details>';
      const bins=[['stock',broth?'汤底':'汁底',0,100,5],['salt','盐',0,6,.5],['oil','葱油',0,10,1]];
      extra='<div class="nk-recipe">'+bins.map(([id,label,min,max,step])=>'<div class="nk-bin"><div class="nk-pair"><label for="nk-'+id+'">'+label+'</label><strong data-val="'+id+'"></strong></div><input type="range" class="nk-range" id="nk-'+id+'" data-range="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+k[id]+'"><div class="nk-hold-row">'+(id==='stock'?btn('添清水','water','nk-hold','data-pour="water"'):btn('−','less-'+id,'nk-small nk-minus','aria-label="减少'+label+'"'))+btn(id==='stock'?'注高汤':id==='salt'?'撒盐':'淋葱油',id,'nk-hold','data-pour="'+id+'"')+'</div></div>').join('')+'</div>';
      if(s.weather.id==='rain')extra+='<label class="nk-soup"><input type="checkbox" data-rain '+(s.extraSoup?'checked':'')+'> 另添一碗热汤</label>';
      if(s.alley&&Object.values(s.alley.stock).some(Boolean))extra+=window.AlleyUI.garnishTools(s);
      const next=nextStation(s);
      footer=next==='noodles'?btn(s.order?.topping||s.order?.drink?'整单上桌':'端面上桌','serve','action'):btn(next==='wok'?'去炒浇头':'去调饮','station-'+next,'action');
    }
    return h+'<div class="nk-grid"><div><div class="nk-view"><canvas class="nk-scene '+(name!=='mix'?'manual':'')+'" tabindex="'+(name==='cut'?'0':'-1')+'" role="'+(name==='cut'?'group':'img')+'" aria-label="'+sceneAria+'"></canvas><div class="nk-legend"><span>'+legend+'</span><b data-val="legend"></b></div></div><p class="nk-instr">'+instructions+'</p></div><section class="nk-controls" aria-label="'+title+'">'+controls+'</section></div>'+extra+'<div class="nk-actions"><span class="nk-status" role="status"></span>'+footer+'</div>';
  }

  function readout(a){
    const h=a.host,k=a.state.kitchen,p=a.state.preference;
    const set=(name,value)=>{const el=h.querySelector('[data-val="'+name+'"]');if(el&&el.textContent!==String(value))el.textContent=value};
    const disable=(name,x)=>{const el=h.querySelector('[data-nk="'+name+'"]');if(el)el.disabled=x};
    const s=a.state,topping=s.order?.topping;
    set('tab-noodles',noodleStage(k)+(k.stage==='boil'?(a.running?' · 在火上':' · 已离火'):''));
    if(topping)set('tab-wok',topping.name+(s.wok.ready?' ✓':''));
    if(s.order?.drink)set('tab-bar',s.order.drink.name+(s.bar?.ready?' ✓':''));
    const potStrip=h.querySelector('[data-val="pot-strip"]');
    if(potStrip){
      potStrip.hidden=k.stage!=='boil';
      if(k.stage==='boil'){
        const ratio=k.dose/p.idealDose;
        set('pot-label',k.elapsed.toFixed(1)+' 秒 · '+(ratio<.87?'未到口感':ratio<=1.13?'正合口感':'面已偏软'));
        h.querySelector('[data-nk="pot-pause"]').textContent=a.running?'离火':'继续煮';
        disable('pot-lift',k.elapsed<1);
      }
    }
    const wokStrip=h.querySelector('[data-val="wok-strip"]');
    if(wokStrip){
      wokStrip.hidden=!topping||s.wok.ready||!s.wok.ingredients.length;
      if(!wokStrip.hidden){
        const ratio=s.wok.dose/topping.targetDose;
        set('pan-label',s.wok.elapsed.toFixed(1)+' 秒 · '+(ratio<.85?'香气渐浓':ratio<=1.15?'正合适':'焦香渐重'));
        h.querySelector('[data-nk="pan-pause"]').textContent=a.wokRunning?'离火':'继续炒';
      }
    }
    if(a.station==='wok'){window.NoodleWok.readout(h,s,a.wokRunning);return}
    if(a.station==='bar')return;
    if(k.stage==='cut'){
      set('blade',fmt(a.width)+' mm');set('legend',fmt(a.width)+' mm');set('count',k.cuts.length);set('mean',k.cuts.length?fmt(k.width)+' 毫米':'—');
      h.querySelector('#nkWidth').value=a.width;disable('uncut',!k.cuts.length);disable('slice',k.cuts.length>=12);disable('drop',k.cuts.length<3);
      h.querySelector('.nk-status').textContent=k.cuts.length<3?'再切 '+(3-k.cuts.length)+' 刀即可下锅':k.cuts.length===12?'这份面已切完，可以下锅':'可继续切面或直接下锅';
    }else if(k.stage==='boil'){
      const ratio=k.dose/p.idealDose;
      set('heat',flameNames[Math.round(k.heat)]+' '+fmt(k.heat)+' / 5');set('doneness',ratio<.45?'还生':ratio<.87?'逐渐熟透':ratio<=1.13?'正合口感':ratio<1.45?'偏软':'很软');
      set('elapsed',k.elapsed.toFixed(1));set('legend',a.running?'炉火燃烧中':'已离火暂停');disable('lift',k.elapsed<1);
      h.querySelector('.pin').style.left=clamp(ratio/1.65*100,0,100)+'%';
      h.querySelector('[data-nk="pause"]').textContent=a.running?'暂时离火':'继续加热';
      h.querySelector('.nk-status').textContent=a.running?'绿区内捞面更合客人口味':'锅已离火，熟度保持不变';
    }else{
      set('stockLabel',k.stock+'%');set('waterLabel',(100-k.stock)+'%');set('legend',fmt(k.width)+' mm');
      set('stock',k.stock+'%');set('salt',fmt(k.salt)+' 克');set('oil',fmt(k.oil)+' 毫升');
      h.querySelector('[data-val="ratio"]').style.width=k.stock+'%';
      ['stock','salt','oil'].forEach(id=>h.querySelector('[data-range="'+id+'"]').value=k[id]);
      h.querySelector('.nk-status').textContent=nextStation(s)==='noodles'?'调好味道就可以上桌':'面已起锅，可以继续准备同单配餐';
    }
  }
  function plate(a){
    if(a.state.kitchen.stage!=='mix')return;
    const k=a.state.kitchen;
    a.plate ||= document.createElement('canvas');
    window.drawPlatedBowl(a.plate,{thickness:k.width,stock:k.stock,oil:k.oil,egg:a.state.eggOrder,glaze:a.state.alley?.glaze,ceramic:window.Pottery.mounted(a.state.pottery,'bowl'),herb:a.state.alley?.garnish.noodle,dish:a.state.guest.dishId,softness:k.dose/a.state.preference.idealDose,topping:a.state.wok?.ready?a.state.order?.topping?.id:null});
  }
  function paint(a, now=performance.now()){
    if(!a.canvas?.isConnected || !a.state.kitchen)return;
    if(a.station==='wok'){window.NoodleWok.paint(a.canvas,a.state,{drag:a.drag,now,lastToss:a.lastToss,running:a.wokRunning,reduced:a.reduced});return}
    if(a.station==='bar')return;
    paintWorktop(a.canvas,a.state.kitchen.stage,a.state.kitchen,{
      drag:a.drag, width:a.width, running:a.running, ideal:a.state.preference.idealDose,
      lastCut:a.lastCut, animTime:a.reduced?0:now, reduced:a.reduced, plate:a.plate, pouring:a.pouring
    });
  }
  function renderStage(a,focus=true){
    if(a.barMounted){window.NoodleBar.unmount();a.barMounted=false}
    stopPour(a);a.drag=null;
    const content=a.station==='wok'?window.NoodleWok.html(a.state):a.station==='bar'?'<div class="nk-bar-host"></div>':stageHTML(a);
    a.host.innerHTML=shell(a)+content+'</section>';
    a.canvas=a.station==='bar'?null:a.host.querySelector('.nk-scene');
    if(a.station==='bar'){
      a.barMounted=true;
      window.NoodleBar.mount({host:a.host.querySelector('.nk-bar-host'),game:a.game,chime:a.chime,
        onChange:state=>{if(session===a&&a.station==='bar'){a.state=state;readout(a)}},
        onDone:state=>{if(session!==a||a.station!=='bar')return;a.state=state;switchStation(a,'noodles');a.onChange?.()}});
    }else if(a.station==='noodles'){plate(a)}
    readout(a);paint(a);if(focus)a.host.querySelector('#dialog-title').focus({preventScroll:true});
  }
  function switchStation(a,station){
    if(a.station===station)return;
    if(station==='wok'&&!a.state.order?.topping||station==='bar'&&!a.state.order?.drink)return;
    flushClocks(a);a.station=station;
    rememberStation(a.state,station);
    renderStage(a);
  }
  function cut(a){
    if(a.state.kitchen.cuts.length>=12)return;
    if(act(a,'cut',a.width).ok){a.lastCut=performance.now();a.chime('slice');readout(a);paint(a)}
  }
  function lift(a){
    flushClocks(a);if(!act(a,'lift').ok)return;
    a.running=false;a.chime('scoop');
    if(a.station==='noodles')renderStage(a);else readout(a);
    a.onChange?.();
  }
  function portion(a, id, direction=1){
    const key=id==='water'?'stock':id;
    const max={stock:100,salt:6,oil:10}[key];
    const delta={stock:5,salt:.5,oil:1}[key]*direction*(id==='water'?-1:1);
    const value=clamp(a.state.kitchen[key]+delta,0,max);
    if(value===a.state.kitchen[key])return;
    if(act(a,'season',{[key]:value}).ok){readout(a);plate(a);paint(a)}
  }
  function hold(a,b,e){
    if(e.button!==0||a.state.kitchen.stage!=='mix')return;
    e.preventDefault();stopPour(a);
    const key=b.dataset.pour;a.pouring=key;b.classList.add('pouring');
    b.setPointerCapture(e.pointerId);portion(a,key);a.chime(key==='salt'?'season':'pour');
    a.holdTimer=setInterval(()=>{if(!sessionActive(a)||document.hidden){stopPour(a);return}portion(a,key)},250);
  }
  function wokAction(a,action,param){
    flushClocks(a);
    const first=!a.state.wok.ingredients.length;
    if(!act(a,action,param).ok)return;
    if(action==='wokAdd'){
      if(first)a.wokRunning=true;
      a.chime('drop');
    }else if(action==='wokToss'){
      a.lastToss=performance.now();a.chime('scoop');
    }else if(action==='wokReset'||action==='wokFinish'){
      a.wokRunning=false;a.lastToss=-1000;
      if(action==='wokFinish'){a.chime('scoop');a.onChange?.()}
    }
    readout(a);paint(a);
  }
  function moveSpatula(a,pos){
    const d=a.drag;
    if(d.ingredient===-1&&window.NoodleWok.inPan(pos))d.travel+=Math.hypot(pos.x-d.x,pos.y-d.y);
    d.x=pos.x;d.y=pos.y;
  }
  function onPointerDown(a,e){
    const b=e.target.closest('[data-pour]');if(b){hold(a,b,e);return}
    if(e.target!==a.canvas||e.button!==0)return;
    const k=a.state.kitchen,pos=point(a.canvas,e);
    if(a.station==='wok'){
      const w=a.state.wok,ingredient=window.NoodleWok.trayAt(pos);
      if(w.ready||a.drag||ingredient<0&&(!window.NoodleWok.inPan(pos)||!w.ingredients.length))return;
      if(ingredient>=0&&w.ingredients.includes(a.state.order.topping.ingredients[ingredient].id))return;
      e.preventDefault();a.canvas.focus({preventScroll:true});a.canvas.setPointerCapture(e.pointerId);
      a.drag={pointer:e.pointerId,ingredient,x:pos.x,y:pos.y,startY:pos.y,travel:0};
      paint(a);return;
    }
    if(k.stage==='cut'){
      if(k.cuts.length>=12||pos.x<EDGE+12||pos.x>EDGE+SCALE*5+13||pos.y<23||pos.y>112)return;
      e.preventDefault();a.canvas.focus({preventScroll:true});a.canvas.setPointerCapture(e.pointerId);
      a.width=adjustWidth((pos.x-EDGE)/SCALE);a.drag={pointer:e.pointerId,startY:pos.y,y:pos.y};
      readout(a);paint(a);
    }else if(k.stage==='boil'){
      if(pos.x<155||pos.x>269||pos.y<5||pos.y>88)return;
      e.preventDefault();a.canvas.setPointerCapture(e.pointerId);
      a.drag={pointer:e.pointerId,startY:pos.y,y:pos.y};paint(a);
    }
  }
  function onPointerMove(a,e){
    if(e.target!==a.canvas)return;
    const pos=point(a.canvas,e),k=a.state.kitchen;
    if(a.station==='wok'){
      if(a.drag?.pointer===e.pointerId){moveSpatula(a,pos);paint(a)}
      return;
    }
    if(a.drag){
      if(a.drag.pointer!==e.pointerId)return;
      if(k.stage==='cut'&&!a.drag.locked){
        if(Math.abs(pos.y-a.drag.startY)>5)a.drag.locked=true;
        else{a.width=adjustWidth((pos.x-EDGE)/SCALE);readout(a)}
      }
      a.drag.y=pos.y;
      paint(a);
    }else if(k.stage==='cut'&&e.pointerType!=='touch'&&pos.x>=EDGE+12&&pos.x<=EDGE+SCALE*5+13&&pos.y>=23&&pos.y<=119){
      a.width=adjustWidth((pos.x-EDGE)/SCALE);readout(a);paint(a);
    }
  }
  function onPointerEnd(a,e,commit){
    if(a.pouring){stopPour(a);paint(a)}
    if(!a.drag||a.drag.pointer!==e.pointerId)return;
    const pos=point(a.canvas,e),travel=pos.y-a.drag.startY;
    if(a.station==='wok'){
      moveSpatula(a,pos);
      const d=a.drag;a.drag=null;
      if(commit&&d.ingredient>=0&&window.NoodleWok.inPan(pos))wokAction(a,'wokAdd',a.state.order.topping.ingredients[d.ingredient].id);
      else if(commit&&d.ingredient===-1&&(d.travel>=28||travel<=-20))wokAction(a,'wokToss');
      paint(a);return;
    }
    a.drag=null;
    if(commit&&a.state.kitchen.stage==='cut'){
      if(travel>=17)cut(a);
      else a.host.querySelector('.nk-status').textContent='刀已对准，从这里再向下拖一小段。';
    }else if(commit&&a.state.kitchen.stage==='boil'&&travel<=-16){lift(a)}
    paint(a);
  }
  function setRunning(a,running){
    flushClocks(a);a.running=running;readout(a);paint(a);
  }
  function handleButton(a,b,e){
    const name=b.dataset.nk;
    if(name==='close'){a.onClose();return}
    if(b.disabled)return;
    if(name.startsWith('herb-')){
      const [,target,id]=name.split('-'),kind=a.state.alley.garnish[target]===id?null:id;
      const result=act(a,'garnish',{target,kind});if(!result.ok){a.host.querySelector('.nk-status').textContent=result.message;return}
      renderStage(a,false);a.host.querySelector('[data-nk="'+name+'"]')?.focus({preventScroll:true});a.chime('season');return;
    }
    if(name.startsWith('station-')){switchStation(a,name==='station-wok-quick'?'wok':name.slice(8));return}
    if(name==='pot-pause'){setRunning(a,!a.running);return}
    if(name==='pot-lift'){lift(a);return}
    if(name==='wok-pause'||name==='pan-pause'){flushClocks(a);a.wokRunning=!a.wokRunning;readout(a);paint(a);return}
    if(name.startsWith('wok-add-')){wokAction(a,'wokAdd',name.slice(8));return}
    if(name==='wok-toss'){wokAction(a,'wokToss');return}
    if(name==='wok-reset'){wokAction(a,'wokReset');return}
    if(name==='wok-finish'){wokAction(a,'wokFinish');return}
    if(name==='wok-next'){switchStation(a,a.state.kitchen.stage==='mix'?nextStation(a.state):'noodles');return}
    if(b.dataset.pour){
      // Pointer contacts are dosed while held. Keyboard activation delivers one measured serving.
      if(e.detail===0){portion(a,b.dataset.pour);a.chime('pour')}
      return;
    }
    if(name==='slice'){cut(a);return}
    if(name==='uncut'){if(act(a,'uncut').ok){readout(a);paint(a)}return}
    if(name==='drop'){
      flushClocks(a);
      if(!act(a,'drop').ok)return;
      a.running=true;a.chime('drop');renderStage(a);a.onChange?.();return;
    }
    if(name==='pause'){setRunning(a,!a.running);return}
    if(name==='lift'){lift(a);return}
    if(name.startsWith('less-')){portion(a,name.slice(5),-1);return}
    if(name==='serve'){
      flushClocks(a);stopPour(a);
      const result=act(a,'serve');
      if(result.ok){a.running=false;const finish=a.onServe;suspend();finish(result)}
    }
  }
  function keyboard(a,e){
    if(e.target!==a.canvas)return;
    if(a.station==='wok'){
      if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat&&a.state.wok.ingredients.length&&!a.state.wok.ready)wokAction(a,'wokToss')}
      return;
    }
    if(a.state.kitchen.stage!=='cut')return;
    if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)cut(a);return}
    const move=e.key==='ArrowRight'?.1:e.key==='ArrowLeft'?-.1:0;
    if(move){e.preventDefault();a.width=adjustWidth(a.width+move);readout(a);paint(a)}
  }
  function input(a,e){
    const type=e.target.dataset.range,value=Number(e.target.value);
    if(!type)return;
    if(type==='wok-heat'){wokAction(a,'wokHeat',value);return}
    if(a.station!=='noodles')return;
    if(type==='width'){a.width=adjustWidth(value)}
    else if(type==='heat'){
      flushClocks(a);act(a,'heat',value);a.chime('tap');
    }else{act(a,'season',{[type]:value});plate(a)}
    readout(a);paint(a);
  }
  function open(opts){
    suspend();
    const state=opts.game.get();if(state.phase!=='cooking'||!state.kitchen)return;
    const a={...opts,state,width:state.kitchen.cuts.at(-1)??2.4,tick:performance.now(),lastCut:-1000,lastToss:-1000,
      station:initialStation(state,opts.station),running:false,wokRunning:false,drag:null,pouring:null,holdTimer:null,frame:0,lastDraw:0,
      reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
      chime:opts.chime || (()=>{}),controller:new AbortController()};
    session=a;
    rememberStation(state,a.station);
    const listen=(target,event,fn)=>target.addEventListener(event,fn,{signal:a.controller.signal});
    listen(a.host,'click',e=>{const b=e.target.closest('[data-nk]');if(b)handleButton(a,b,e)});
    listen(a.host,'input',e=>input(a,e));
    listen(a.host,'change',e=>{if(e.target.hasAttribute('data-rain'))act(a,'soup')});
    listen(a.host,'keydown',e=>keyboard(a,e));
    listen(a.host,'pointerdown',e=>onPointerDown(a,e));
    listen(a.host,'pointermove',e=>onPointerMove(a,e));
    listen(a.host,'pointerup',e=>onPointerEnd(a,e,true));
    listen(a.host,'pointercancel',e=>onPointerEnd(a,e,false));
    listen(a.host,'lostpointercapture',e=>{if(a.drag?.pointer===e.pointerId)a.drag=null;if(a.pouring)stopPour(a)});
    const leave=()=>{flushClocks(a);a.running=a.wokRunning=false;stopPour(a);a.drag=null;readout(a);paint(a)};
    listen(document,'visibilitychange',()=>{if(document.hidden)leave()});
    listen(window,'pagehide',leave);
    listen(window,'blur',leave);
    renderStage(a);
    function frame(now){
      if(!sessionActive(a))return;
      if(!document.hidden&&(a.running||a.wokRunning)&&now-a.tick>=200){flushClocks(a,now);readout(a)}
      if(!document.hidden && now-a.lastDraw>=75 &&
        ((a.station==='wok'&&(a.wokRunning||now-a.lastToss<600)&&!a.reduced)||(a.station==='noodles'&&a.state.kitchen.stage==='boil'&&a.running&&!a.reduced)||a.pouring||
          (a.state.kitchen.stage==='cut'&&now-a.lastCut<420))){
        paint(a,now);a.lastDraw=now;
      }
      a.frame=requestAnimationFrame(frame);
    }
    a.frame=requestAnimationFrame(frame);
  }
  window.NoodleKitchen={open,suspend};
})();
