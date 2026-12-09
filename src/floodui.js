(() => {
  'use strict';
  const I=window.RiverInn,F=I.flood;
  const jobNames={room:'撤房搬箱',hall:'腾堂铺床',pier:'提灯接船',wait:'守水候潮'};
  const waterNames=['水在阶下','漫过一阶','漫过二阶','漫过三阶'];
  let primary=null,support=null,pickingHelp=false,stageKey='',showNight=null,aim=50,box=null;
  const icon=id=>'<canvas class="fl-icon" data-fl-icon="'+id+'" aria-hidden="true"></canvas>';
  const watchCard=(a,night)=>a.flood.marks.find(w=>w.night===night);
  function model(a){
    const latest=a.flood.marks.at(-1),active=a.flood.active;
    const mark=watchCard(a,showNight)||(a.night<F.nextNight(a)?latest:null);
    const w=active||mark||F.forecast(a),mode=active?'live':mark?'report':'forecast',v=F.view(w);
    const key=mode+'-'+w.night+'-'+v.turn;
    if(key!==stageKey){primary=null;support=null;pickingHelp=false;aim=50;box=null;stageKey=key}
    return {w,v,mode,tide:F.tides[w.profile],room:I.rooms[w.room].name,options:F.choices(w,v)};
  }
  const btn=(cmd,body,id='',attrs='')=>'<button type="button" data-inn="fl-'+cmd+'" data-id="'+id+'" '+attrs+'>'+body+'</button>';
  function banner(a){
    if(!a.flood.active&&a.night<F.nextNight(a))return '';
    return '<button type="button" data-inn="tab" data-id="flood" class="fl-invitation">'+icon('lamp')+'<span><b>'+
      (a.flood.active?'汛夜还亮着灯':'渡口大汛')+'</b><small>'+(a.flood.active?'回到河堤继续值更':'桂姨捎来水报，今夜可以接班守渡。')+
      '</small></span><strong>'+(a.flood.active?'继续值更':'查看水报')+' →</strong></button>';
  }
  function workLabels(m){
    const {w,v,tide,room,options}=m,left=2-v.dry-v.damaged;
    return {
      room:{site:room,now:options.room?(w.guest&&!v.evacuated?'接'+I.guests[w.guest].name+'上楼'+(left?'，带走一箱':''):'搬一口木箱上楼'):'木箱已清点',
        number:left+' 箱待搬'},
      hall:{site:'大堂',now:options.hall?'铺开 '+Math.min(w.cots?4:2,tide.party-v.beds)+' 张'+(w.cots?'折叠床':'地铺'):'床位已备齐',number:v.beds+' / '+tide.party+' 床'},
      pier:{site:'石埠',now:v.turn<tide.boat?F.watches[tide.boat]+'靠岸':options.pier?'领 '+Math.min(2,tide.party-v.roof)+' 位旅客进屋':'船客已进屋',
        number:v.turn<tide.boat?'船在河上':(tide.party-v.roof)+' 人等候'}
    };
  }
  function scene(m){
    const {w,v,mode,tide}=m,live=mode==='live',done=mode==='report',labels=workLabels(m);
    const marker=id=>btn('pin','<i></i><span>'+labels[id].site+'</span>',id,'class="fl-pin fl-pin-'+id+'" aria-label="'+
      jobNames[id]+' · '+labels[id].site+'" aria-pressed="'+(primary===id||support===id)+'" '+(!m.options[id]||pickingHelp&&primary===id?'disabled':''));
    const steps=F.watches.slice(0,4).map((n,i)=>'<li class="'+(i<v.turn?'passed':i===v.turn?'current':'')+'"'+(i===v.turn?' aria-current="step"':'')+'><i></i>'+n+'</li>').join('');
    return '<section class="fl-observatory"><div class="fl-stage">'+
      '<canvas class="fl-picture" role="img" aria-label="'+(done?'雨后的':tide.name+'中的')+'柳汀渡口，'+waterNames[v.level]+'"></canvas>'+
      '<canvas class="fl-weather" aria-hidden="true"></canvas><header class="fl-scenehead"><div><small>柳汀渡口 · 第 '+w.night+' 夜</small><h2>渡口大汛</h2></div>'+
      '<span class="fl-weather-tag"><i></i>'+(done?'雨歇':live?F.watches[v.turn]+'值守':'汛夜将至')+'</span></header>'+
      (live?['room','hall','pier'].map(marker).join(''):'')+btn('motion','Ⅱ','','class="fl-motion" aria-label="暂停雨景动画"')+'</div>'+
      '<div class="fl-tidebar"><div class="fl-water">'+icon('tide')+'<span>石阶水尺<b>'+waterNames[v.level]+'</b></span></div>'+
      '<ol class="fl-clock" aria-label="四更进度">'+steps+'</ol></div>'+
      '<div class="fl-counts">'+stat('pier','进屋船客',v.roof,tide.party,'人')+stat('hall','铺好床位',v.beds,tide.party,'张')+stat('room','搬妥木箱',v.dry,2,'箱')+'</div></section>';
  }
  function stat(id,name,n,total,unit){
    return '<div>'+icon(id)+'<span>'+name+'<strong>'+n+'<small> / '+total+' '+unit+'</small></strong></span></div>';
  }
  function fact(name,value){return '<div><dt>'+name+'</dt><dd>'+value+'</dd></div>'}
  function forecast(m){
    const {w,tide,room}=m;
    return '<div class="fl-letterhead">'+icon('lamp')+'<span>桂姨的水报</span><small>今夜待交班</small></div><h3>'+tide.name+'</h3>'+
      '<p class="fl-story">'+tide.forecast+'</p><dl class="fl-facts">'+
      fact('石埠来船',F.watches[tide.boat]+' · '+tide.party+' 位渡客')+
      fact('先浸的房',room+' · '+F.watches[tide.leak+Number(w.sill)-1]+'末进水')+
      fact('值更人手',w.rider?'掌柜、熟客阿澄':'掌柜一人')+'</dl>'+
      '<p class="fl-hint">一夜四更，每更亲手做一件事。选好地点再动身，河水才会涨落。</p>'+
      btn('start',icon('lamp')+'接灯，开始值更 <span>→</span>','','class="fl-primary" data-night="'+w.night+'"');
  }
  function selectedBox(v){
    return v.trunks[box]==='waiting'?box:Object.keys(v.trunks).find(id=>v.trunks[id]==='waiting')||null;
  }
  function castText(w,v,hit){
    const left=F.tides[w.profile].party-v.roof;
    return (hit?'套中系船环':'缆绳靠岸')+' · 可接 '+Math.min(left,hit?3:2)+' 人';
  }
  function handwork(m){
    const {w,v,tide}=m;
    if(primary==='room'&&selectedBox(v)){
      return '<div class="fl-hand"><div class="fl-toolhead"><b>带哪口箱子上楼</b><small>一趟一箱</small></div><div class="fl-boxes">'+
        ['keepsake','quilt'].filter(id=>v.trunks[id]==='waiting').map(id=>btn('box','<b>'+(id==='quilt'?'铺盖箱':F.trunkName(w))+'</b>'+
        '<small>'+(id==='quilt'?'拆出一张干铺':'护住托付，另谢 3 枚')+'</small>',id,'aria-pressed="'+(selectedBox(v)===id)+'"')).join('')+'</div></div>';
    }
    if(primary==='pier'){
      const cast=F.mooring(w,v.turn,aim);
      return '<div class="fl-hand fl-cast"><div class="fl-toolhead"><b>抛一道引船缆</b><small>水流 '+(cast.drift<0?'←':'→')+' '+Math.abs(cast.drift)+' 格</small></div>'+
        '<div class="fl-casttrack" style="--ring:'+cast.ring+'%;--land:'+cast.landing+'%"><i class="fl-ring"></i><i class="fl-landing"></i>'+
        '<input type="range" min="0" max="100" step="1" value="'+aim+'" data-fl-aim aria-label="抛缆落点，移动绳结使金点进入绿环"></div>'+
        '<small>拖绳结，让金点入绿环。<b data-fl-cast-result aria-live="polite">'+castText(w,v,cast.hit)+'</b></small></div>';
    }
    if(primary==='hall'){
      const more=Math.min(w.cots?4:2,tide.party-v.beds);
      return '<div class="fl-hand"><div class="fl-toolhead"><b>把茶桌靠到墙边</b><small>本更新增 '+more+' 床</small></div><div class="fl-floor" aria-hidden="true">'+
        Array.from({length:tide.party},(_,i)=>'<i class="'+(i<v.beds?'made':i<v.beds+more?'planned':'')+'"></i>').join('')+'</div></div>';
    }
    return '';
  }
  function dispatch(m){
    const {w,v,tide,room,options}=m,items=workLabels(m);
    const choices=Object.keys(items).map(id=>{
      const it=items[id],assigned=primary===id?'掌柜':support===id?'阿澄':'';
      return btn('job',icon(id)+'<span><b>'+jobNames[id]+'</b><small>'+it.now+'</small></span><em>'+(assigned||it.number)+'</em>',id,
        'class="fl-job" aria-pressed="'+!!assigned+'"'+(support===id?' data-help="true"':'')+(options[id]&&!(pickingHelp&&primary===id)?'':' disabled'));
    }).join('');
    const urgent=v.turn===tide.boat?'船铃响了':v.turn===3?'天亮前的最后一更':v.turn===0?'院门外，雨来了':v.level>=2?'河水漫到了门边':'雨声渐密';
    const nextLeak=tide.leak+Number(w.sill);
    const hint=v.turn<tide.boat?F.watches[tide.boat]+'见船灯，先在岸上做准备。':
      v.turn===tide.boat?'船已靠岸，等过这一更的人会淋湿。':v.dry+v.damaged<2&&v.turn+1>=nextLeak&&v.turn<3?
        room+'还有木箱，下一阵雨会打湿一箱。':v.roof>v.beds?'进屋的人比床位多，有人还得坐着过夜。':'看一眼石阶，安排手边的活。';
    const any=Object.values(options).some(Boolean),selected=any?primary:'wait';
    const help=w.rider&&!v.helped?btn('help',(pickingHelp?'请点阿澄要去的地点':support?'阿澄 · '+jobNames[support]+'　×':'请阿澄搭一把手')+
      '<small>今夜一次</small>','','class="fl-ally" aria-pressed="'+(pickingHelp||!!support)+'"'+(!primary||!Object.keys(options).some(id=>id!==primary&&options[id])?' disabled':'')):'';
    return '<div class="fl-letterhead">'+icon('lamp')+'<span>'+F.watches[v.turn]+'值更</span><small>'+tide.name+'</small></div>'+
      '<h3>'+urgent+'</h3><p class="fl-story">'+hint+'</p><div class="fl-jobs">'+choices+'</div>'+handwork(m)+help+
      btn('go',icon('lamp')+(selected?(selected==='wait'?'守到下一更':jobNames[selected]+'，动身'):'选一个值守地点')+' <span>→</span>','',
        'class="fl-primary" data-turn="'+v.turn+'" data-night="'+w.night+'"'+(!selected||pickingHelp?' disabled':''))+
      '<small class="fl-turnhint">'+(w.rider&&v.helped?'阿澄已帮过一更。':'')+(v.turn===3?'这更结束便破晓，房钱与谢礼一起入账。':'点地图或差事可改选，动身后才过一更。')+'</small>';
  }
  function report(m,a){
    const {w,v,tide}=m,full=v.sleep===tide.party;
    const people=v.roof===tide.party?'最后一位船客也进了屋。':(tide.party-v.roof)+' 位船客在埠头等到了天亮。';
    const rooms=w.guest?(v.evacuated?I.guests[w.guest].name+'也已转到楼上。':I.guests[w.guest].name+'留在原房等雨停。'):'';
    return '<div class="fl-letterhead">'+icon('sun')+'<span>退水晨记</span><small>第 '+w.night+' 夜</small></div>'+
      '<h3>'+(full?'一屋灯火到天明':v.dry===2?'木箱里，纸页仍干':'河退了，门柱留痕')+'</h3>'+
      '<p class="fl-story">'+people+rooms+'</p><dl class="fl-facts">'+
      fact('船客',v.roof+' 人进屋，'+v.sleep+' 人睡上床')+fact('雨里等过',v.wet+' 人淋湿')+
      fact('木箱',v.dry+' 箱搬妥，'+v.damaged+' 箱受潮'+(2-v.dry-v.damaged?'，余下留在原处':''))+
      '</dl><div class="fl-payment"><span>渡口谢礼 <b>+'+v.aid+' 枚</b></span><small>口碑 +'+v.rep+'</small></div>'+
      '<details class="fl-breakdown"><summary>谢礼明细</summary><p>接人 '+(v.roof*2)+' 枚 · 入床 '+(v.sleep*3)+' 枚 · 干衣 '+v.dryGuests+' 枚 · 护箱 '+(v.dry*4)+' 枚'+
      (v.trunks.keepsake==='dry'?' · 托付 3 枚':'')+'</p></details>'+
      ([...a.past,a.last].some(b=>b?.night===w.night)?btn('bill','翻看这一夜的晨账 <span>→</span>',String(w.night),'class="fl-primary"'):'');
  }
  function history(m){
    if(!m.v.turn)return '';
    const {w}=m,tide=m.tide;
    const rows=w.moves.map((move,i)=>{
      const now=F.view({...w,moves:w.moves.slice(0,i+1)}),before=F.view({...w,moves:w.moves.slice(0,i)});
      const details=[];
      if(now.dry>before.dry)details.push('一箱搬上楼');
      if(move.job==='pier'&&F.mooring(w,i,move.aim).hit)details.push('缆绳套中');
      if(w.guest&&now.evacuated&&!before.evacuated)details.push(I.guests[w.guest].name+'上楼');
      if(now.beds>before.beds)details.push('铺床 '+(now.beds-before.beds)+' 张');
      if(now.roof>before.roof)details.push((now.roof-before.roof)+' 人进屋');
      if(now.damaged>before.damaged)details.push('一箱受潮');
      if(now.wet>before.wet)details.push((now.wet-before.wet)+' 人淋湿');
      if(i+1===tide.boat)details.push('末班船靠岸');
      if(move.help)details.push('阿澄搭手');
      return '<li><b>'+F.watches[i]+'</b><span>'+jobNames[move.job]+'</span><small>'+(details.join(' · ')||'在廊下听雨')+'</small></li>';
    });
    return '<section class="fl-log"><h4>'+icon('book')+'值更簿</h4><ol>'+rows.reverse().join('')+'</ol></section>';
  }
  function aftermath(a,s,m){
    if(!a.flood.count||m.mode==='live')return '';
    const buttons=Object.entries(F.works).map(([id,item])=>{
      const built=a.flood.works.includes(id),short=Math.max(0,item.price-s.coins);
      return btn('build',icon(id==='sill'?'tide':'hall')+'<span><b>'+item.name+'</b><small>'+item.detail+'</small></span><em>'+
        (built?'已修好':short?'差 '+short+' 枚':item.price+' 枚')+'</em>',id,'class="fl-work" data-night="'+a.night+'"'+(built||short?' disabled':''));
    }).join('');
    const historic=a.flood.marks.slice().reverse().map(mark=>btn('mark','第 '+mark.night+' 夜',String(mark.night),
      'class="fl-mark" aria-pressed="'+(m.mode==='report'&&m.w.night===mark.night)+'"')).join('');
    const next=F.nextNight(a),link=a.night>=next?btn('forecast','看今夜水报 →','','class="fl-text"'):
      '<button type="button" data-inn="tab" data-id="desk" class="fl-text">去前台过夜 →</button>';
    return '<div class="fl-after"><section><h4>'+icon('tide')+'汛后修缮</h4><div class="fl-worklist">'+buttons+
      '</div></section><section><h4>'+icon('book')+'门柱水痕</h4><div class="fl-marks">'+historic+'</div><p>下一场汛夜 · 第 '+next+' 夜　'+link+'</p></section></div>';
  }
  function panel(s){
    const a=s.inn,m=model(a);
    return '<div class="fl-game"><div class="fl-layout">'+scene(m)+'<aside class="fl-paper">'+
      (m.mode==='forecast'?forecast(m):m.mode==='live'?dispatch(m):report(m,a))+'</aside></div>'+
      history(m)+aftermath(a,s,m)+'</div>';
  }
  const glyphs={
    pier:['00000100000','00001110000','00011110000','00000100000','01000100010','01111111110','00111111100','00000000000','01100110010'],
    room:['00011111000','00010001000','01111111110','01010001010','01111111110','01010101010','01010001010','01111111110','00000000000'],
    hall:['01000000000','01000000000','01011000000','01111011110','01000111110','01111111110','01000000010','01000000010','00000000000'],
    tide:['00111000000','00011000000','00111000000','00011000000','00111000000','00011000000','01101100110','00000000000','01100110010'],
    lamp:['00001110000','00011011000','00010001000','00111111100','00010001000','00010101000','00010101000','00111111100','00001110000'],
    sun:['00000100000','00100000100','00001110000','00011111000','01011111010','00011111000','00001110000','00100000100','00000100000'],
    book:['01111011110','01001110010','01000100010','01010101010','01000100010','01010101010','01000100010','01111111110','00000100000']
  };
  function paintIcons(host){
    for(const c of host.querySelectorAll('[data-fl-icon]')){
      const rows=glyphs[c.dataset.flIcon];if(!rows)continue;
      c.width=11;c.height=9;const g=c.getContext('2d');g.fillStyle=getComputedStyle(c).color;
      rows.forEach((row,y)=>[...row].forEach((pixel,x)=>{if(pixel==='1')g.fillRect(x,y,1,1)}));
    }
  }
  function paint(host,s,motion){
    paintIcons(host);const stage=host.querySelector('.fl-stage');
    if(!stage){window.FloodArt.stop();return}
    const m=model(s.inn);
    stage.dataset.cast=String(aim);
    const control=stage.querySelector('.fl-motion'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    control.hidden=reduced;control.textContent=motion?'Ⅱ':'▶';control.title=control.ariaLabel=motion?'暂停雨景动画':'播放雨景动画';
    control.setAttribute('aria-pressed',String(motion&&!reduced));
    window.FloodArt.paint(stage,m.w,m.v,primary,support,s.inn.flood.count,motion);
  }
  function click(cmd,b,s,redraw,act,openBill){
    const id=b.dataset.id,m=model(s.inn),night=Number(b.dataset.night);
    switch(cmd){
      case 'fl-start':act('floodStart',{at:night},()=>{showNight=null});break;
      case 'fl-build':act('floodBuild',{at:night,id});break;
      case 'fl-mark':showNight=Number(id);redraw();break;
      case 'fl-forecast':showNight=null;redraw();break;
      case 'fl-bill':openBill(Number(id));break;
      case 'fl-pin':case 'fl-job':
        if(m.mode!=='live'||!m.options[id])return;
        if(pickingHelp){
          if(id===primary)return;
          support=id;pickingHelp=false;
        }else{
          primary=id;
          if(support===id)support=null;
        }
        redraw();break;
      case 'fl-help':
        if(support){support=null;pickingHelp=false}
        else pickingHelp=!pickingHelp;
        redraw();break;
      case 'fl-box':box=id;redraw();break;
      case 'fl-go':
        act('floodMove',{at:night,turn:Number(b.dataset.turn),job:primary||'wait',help:support,
          aim:primary==='pier'?aim:null,box:primary==='room'?selectedBox(m.v):null},()=>{showNight=null});break;
    }
  }
  function aimRope(input,a){
    const w=a.flood.active;if(!w||primary!=='pier')return;
    aim=Number(input.value);
    const v=F.view(w),cast=F.mooring(w,v.turn,aim),hand=input.closest('.fl-cast');
    hand.querySelector('.fl-casttrack').style.setProperty('--land',cast.landing+'%');
    const result=castText(w,v,cast.hit);
    hand.querySelector('[data-fl-cast-result]').textContent=result;
    input.setAttribute('aria-valuetext','抛出 '+aim+' 格，'+result);
    const stage=input.closest('.fl-layout').querySelector('.fl-stage');
    stage.dataset.cast=String(aim);window.FloodArt.updateCast();
  }
  window.FloodUI={banner,panel,paint,click,aimRope};
})();
