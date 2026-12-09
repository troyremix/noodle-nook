(() => {
  'use strict';
  const I=window.RiverInn;
  const weatherNames={clear:'晴水',mist:'薄雾',rain:'细雨'};
  const ui={tab:'desk',room:'willow',guest:null,length:1,hand:null,card:null,bill:null,notice:'',reservations:false,nextRate:'regular'};
  let bound,shownNight;
  const amt=n=>n+' 枚';
  const tabName={desk:'前台接待',flood:'渡口大汛',bank:'河岸与修缮',book:'旅客留言簿',ledger:'晨间账本'};
  function button(cmd,label,id='',options={}){
    return '<button type="button" data-inn="'+cmd+'" data-id="'+id+'" class="in-btn '+(options.cls||'')+'"'+
      (options.active!==undefined?' aria-pressed="'+options.active+'"':'')+(options.disabled?' disabled':'')+'>'+label+'</button>';
  }
  function art(kind,id='',label=''){
    return '<canvas data-inn-art="'+kind+'" data-art-id="'+id+'"'+(label?' role="img" aria-label="'+label+'"':' aria-hidden="true"')+'></canvas>';
  }
  function model(a,r,pottery){
    return {room:r?.id||'willow',rooms:a.rooms.length||1,night:a.night,weather:I.weather(a),
      slots:r?.slots||[],curtain:r?.curtain??50,guest:r?.stay?.guest||null,tray:r?.stay?.tray||null,
      returning:!!a.visits[r?.stay?.guest],stamps:Object.keys(a.cards).length,watermark:a.flood.count>0,
      cup:r?.id==='willow'?window.Pottery.mounted(pottery,'cup'):null,vase:r?.id==='willow'?window.Pottery.mounted(pottery,'vase'):null};
  }
  function paint(host,a,r,pottery){
    const info=model(a,r,pottery);
    host.querySelectorAll('[data-inn-art]').forEach(c=>{
      const kind=c.dataset.innArt,id=c.dataset.artId,details={...info};
      if(kind==='item')details.item=id;
      if(kind==='stamp'||kind==='guest')details.guest=id;
      window.InnArt.paint(c,kind,details);
    });
  }
  function welcome(){
    return '<div class="in-landing"><figure class="in-postcard">'+art('exterior','','柳树、渡船与临水的老客栈')+
      '<figcaption><b>柳汀渡口</b><span>沿河往东 · 石桥下船</span></figcaption></figure>'+
      '<section class="in-welcome"><span class="in-postmark" aria-hidden="true">柳 汀<br>渡 口</span><h2>渡口捎来一把钥匙</h2>'+
      '<blockquote>临水那间已替你扫好。船到时，看看谁需要一张床。客人走后，记得翻翻他们留的字。<cite>守渡人　桂姨</cite></blockquote>'+
      '<p>从一间柳岸间起步。客栈按住宿夜数经营，房钱和面馆共用。今夜桂姨还捎来一封汛前水报。</p>'+button('open','接下客栈钥匙','',{cls:'in-primary'})+
      button('openFlood','接钥匙，去看汛情','',{cls:'fl-welcome-link'})+'</section></div>';
  }
  function toolbar(a){
    return '<div class="in-toolbar"><div class="in-tabs" aria-label="客栈区域">'+Object.entries(tabName).map(([id,t])=>button('tab',t,id,{active:ui.tab===id,disabled:!!a.flood.active&&['desk','bank'].includes(id)})).join('')+
      '</div><span class="in-rep">口碑 <b>'+a.reputation+'</b> <i>·</i> '+a.rooms.length+' 间客房</span></div>';
  }
  const xy=([x,y])=>'style="left:'+(x/4.8)+'%;top:'+(y/2.64)+'%"';
  function roomScene(a,r){
    const markers=window.InnArt.slots.map((pos,i)=>{
      const item=r.slots[i],text=I.places[i]+(item?' · '+I.furniture[item].name:'');
      return '<button type="button" class="in-spot" data-inn="spot" data-id="'+i+'" data-drop="slot"'+(item?' data-carry="slot-'+i+'"':'')+
        ' aria-label="'+text+'" aria-pressed="'+(ui.hand==='slot-'+i)+'" '+xy(pos)+'><span>'+I.places[i]+'</span></button>';
    }).join('');
    const bed=r.stay?'<button type="button" class="in-spot in-pillow" data-inn="bed" data-drop="bed" '+xy(window.InnArt.bed)+' aria-label="把晚安盘送到床头"><span>'+
      (r.stay.tray?'床头 · '+I.trays[r.stay.tray]:'送到床头')+'</span></button>':'';
    return '<div class="in-roomtabs" aria-label="选择客房">'+a.rooms.map(q=>button('room',I.rooms[q.id].name+'<small>'+(q.stay?I.guests[q.stay.guest].name:'空房')+'</small>',q.id,{active:q.id===r.id})).join('')+'</div>'+
      '<div class="in-roomscene">'+art('room','','可布置的'+I.rooms[r.id].name)+markers+bed+'</div>'+
      '<div class="in-sceneline"><b>'+I.rooms[r.id].view+'</b><span>第 '+a.night+' 夜 · '+weatherNames[I.weather(a)]+'</span></div>';
  }
  function furnishings(a,r){
    const tools=Object.entries(I.furniture).filter(([id])=>I.owned(a,id)).map(([id,f])=>{
      return '<button type="button" class="in-piece" data-inn="pick" data-id="item-'+id+'" data-carry="item-'+id+'" aria-pressed="'+(ui.hand==='item-'+id)+'">'+art('item',id)+'<span>'+f.name+'</span></button>';
    }).join('');
    return '<div class="in-workbench"><div class="in-subhead"><h3>房内布置</h3>'+button('pick','收回家具','clear',{active:ui.hand==='clear',cls:'in-quiet'})+'</div>'+
      '<p class="in-hint">把家具拖到房里，或先选家具再点位置。两件已摆好的家具可以互换。</p>'+
      '<div class="in-furniture">'+tools+'</div><label class="in-curtain">窗帘开度 <output>'+r.curtain+'%</output>'+
      '<input type="range" data-inn-curtain min="0" max="100" step="1" value="'+r.curtain+'" aria-label="窗帘开度"></label></div>';
  }
  function wishes(a,r,id){
    const checks=I.care(a,r,id).checks;
    return '<ul class="in-wishes" aria-label="旅客心愿">'+checks.map(c=>'<li class="'+(c.hit?'met':'')+'"><span aria-label="'+(c.hit?'已满足':'待安排')+'">'+(c.hit?'✓':'○')+'</span>'+c.name+'</li>').join('')+'</ul>';
  }
  function arrivalPanel(a,r){
    const waiting=I.arrivals(a).filter(id=>!a.rooms.some(q=>q.stay?.guest===id));
    if(!waiting.length)return '<aside class="in-panel"><h2>渡口来信</h2><p>今晚的来信都已安排。可以去照看已经入住的客房。</p></aside>';
    if(!waiting.includes(ui.guest)){ui.guest=waiting[0];ui.length=1}
    const id=ui.guest,g=I.guests[id],limit=I.budget(a,id),long=g.long||!!a.visits[id];
    if(!long)ui.length=1;
    const under=I.rates[r.rate].value<=limit;
    return '<aside class="in-panel"><div class="in-subhead"><h2>渡口来信</h2><small>今夜 '+waiting.length+' 封</small></div><div class="in-arrivals">'+
      waiting.map(k=>'<button type="button" data-inn="guest" data-id="'+k+'" aria-pressed="'+(k===id)+'">'+art('guest',k)+'<b>'+I.guests[k].name+'</b></button>').join('')+'</div>'+
      '<div class="in-letter"><b>'+g.work+' · '+g.name+'</b><p>“'+g.ask+'”</p><small>'+(a.ferryGuests[id]?'船行第 '+a.ferryGuests[id]+' 班抵达 · ':'')+(a.visits[id]?'回头客 · ':'')+'每夜预算 '+amt(limit)+'</small></div>'+
      wishes(a,r,id)+'<fieldset class="in-choice"><legend>每夜房价</legend>'+Object.entries(I.rates).map(([k,v])=>button('rate',v.name+' '+v.value,k,{active:r.rate===k})).join('')+'</fieldset>'+
      (r.rate==='neighbor'?'<p class="in-hint">街坊价每间夜多得 1 点口碑。</p>':'')+
      (long?'<fieldset class="in-choice"><legend>留房夜数</legend>'+button('length','一夜','1',{active:ui.length===1})+button('length','连住两夜','2',{active:ui.length===2})+'</fieldset>':'')+
      button('book','把'+I.rooms[r.id].name+'的钥匙交给'+g.name,'',{cls:'in-primary in-wide',disabled:!under})+
      (!under?'<p class="in-hint">房价超过来信预算，调到 '+amt(limit)+' 以内即可接待。</p>':'')+'</aside>';
  }
  function servicePanel(a,r){
    const stay=r.stay,id=stay.guest,g=I.guests[id],plan=I.care(a,r,id),met=plan.checks.filter(c=>c.hit).length;
    return '<aside class="in-panel"><div class="in-subhead"><h2>住客托付</h2><small>'+I.rates[stay.rate].value+' 枚 / 夜</small></div>'+
      '<div class="in-resident">'+art('guest',id)+'<div><h3>'+g.name+'</h3><p>'+g.work+(stay.ferryTrip?' · 搭第 '+stay.ferryTrip+' 班船抵达':'')+(a.visits[id]?' · 再访':'')+'</p><small>第 '+(a.night-stay.start+1)+' / '+stay.length+' 晚</small></div></div>'+
      '<div class="in-letter"><p>“'+(a.night>stay.start?'昨晚住得踏实，今天想换一份'+I.trays[plan.tray]+'。':g.ask)+'”</p></div>'+
      wishes(a,r,id)+'<div class="in-subhead"><h3>准备晚安盘</h3><small>'+(stay.tray?'已送'+I.trays[stay.tray]:'待送床头')+'</small></div>'+
      '<div class="in-trays">'+Object.entries(I.trays).map(([k,v])=>'<button type="button" data-inn="pick" data-id="tray-'+k+'" data-carry="tray-'+k+'" aria-pressed="'+(ui.hand==='tray-'+k)+'">'+v+'</button>').join('')+'</div>'+
      button('bed','送'+(ui.hand?.startsWith('tray-')?I.trays[ui.hand.slice(5)]:'晚安盘')+'到床头','',{cls:'in-wide',disabled:!ui.hand?.startsWith('tray-')})+
      (stay.length===1&&stay.tray&&met>=4&&!I.hasPromise(a,r,id)?button('extend','应下续住一晚','',{cls:'in-wide'}):'')+
      (stay.start===a.night&&!stay.reserved?button('cancel','收回钥匙，重新分房','',{cls:'in-quiet'}):'')+
      (stay.reserved&&stay.start===a.night?'<p class="in-hint">按订房信留的客房，今夜另收 4 枚谢意。</p>':'')+'</aside>';
  }
  function reservations(a,r){
    if(a.night<2)return '';
    const next=a.night+1,hold=r.hold,full=r.stay&&r.stay.start+r.stay.length>next;
    const status=hold?'已留给'+I.guests[hold.guest].name:full?'连住中':'可以留房';
    let body='';
    if(ui.reservations){
      if(hold){
        body='<p>第 '+next+' 夜 · '+I.guests[hold.guest].name+' · '+amt(I.rates[hold.rate].value)+'。旅客将按这封信直接入住。</p>'+
          button('unreserve','改签这张预订',String(next));
      }else if(full)body='<p>这间房明夜有连住客。可以为其他房间留位。</p>';
      else{
        body='<p>明夜的船班已定。给一位旅客提前留房，到店首晚会多得 4 枚心意。今晚仍可接一夜客。</p>'+
          '<fieldset class="in-choice"><legend>回信报价</legend>'+Object.entries(I.rates).map(([k,v])=>button('nextRate',v.name+' '+v.value,k,{active:ui.nextRate===k})).join('')+'</fieldset>'+
          '<div class="in-holdlist">'+I.tomorrow(a).map(id=>{
            const elsewhere=a.rooms.some(q=>q.hold?.guest===id),over=I.rates[ui.nextRate].value>I.budget(a,id);
            return '<div>'+art('guest',id)+'<span><b>'+I.guests[id].name+'</b><small>'+I.rooms[I.guests[id].room].view+' · 预算 '+amt(I.budget(a,id))+'</small></span>'+
              button('reserve',elsewhere?'已留房':over?'超预算':'回信留房',id,{disabled:elsewhere||over})+'</div>';
          }).join('')+'</div>';
      }
    }
    return '<section class="in-reservations"><button type="button" data-inn="reservations" aria-expanded="'+ui.reservations+'"><b>明夜订房信</b><span>第 '+next+' 夜 · '+I.rooms[r.id].name+' · '+status+'</span><small>'+(ui.reservations?'收起':'展信')+'</small></button>'+
      (ui.reservations?'<div class="in-reservebody">'+body+'</div>':'')+'</section>';
  }
  function frontDesk(a,r){
    const occupied=a.rooms.filter(q=>q.stay),pending=occupied.filter(q=>!q.stay.tray);
    const hint=occupied.length?(pending.length?'待送晚安盘 · '+pending.map(q=>I.rooms[q.id].name).join('、'):'已为 '+occupied.length+' 间客房送好晚安盘。'):'先给一位旅客交钥匙，再送晚安盘。';
    return window.FloodUI.banner(a)+'<div class="in-grid"><section class="in-roomcard">'+roomScene(a,r)+furnishings(a,r)+'</section>'+
      (r.stay?servicePanel(a,r):arrivalPanel(a,r))+'</div><div class="in-nightbar"><div><b>第 '+a.night+' 夜交班</b><p>'+hint+'</p></div>'+
      button('settle','熄灯，结算今夜房钱',String(a.night),{cls:'in-primary',disabled:!occupied.length||pending.length>0})+'</div>'+reservations(a,r);
  }
  function bank(s){
    const a=s.inn,stamps=Object.keys(a.cards).length,next=Object.keys(I.rooms)[a.rooms.length];
    let construction='<p>三间客房的灯都亮起来了。</p>';
    if(next){
      const plan=I.rooms[next],short=Math.max(0,plan.cost-s.coins),rep=Math.max(0,plan.rep-a.reputation);
      construction='<p>'+plan.name+' · '+plan.view+'。修好后每晚可以多接一组旅客。</p>'+button('expand','修缮'+plan.name+' · '+amt(plan.cost),next,{cls:'in-primary',disabled:!!(short||rep)})+
        '<small class="in-footnote">'+(short||rep?'还需 '+[short?amt(short):'',rep?rep+' 点口碑':''].filter(Boolean).join('、'):'资金和口碑已经备齐。')+'</small>';
    }
    return '<div class="in-grid"><figure class="in-postcard">'+art('exterior','','现有 '+a.rooms.length+' 间客房的河畔客栈')+'<figcaption><b>柳汀渡口</b><span>'+a.rooms.length+' 间客房 · '+weatherNames[I.weather(a)]+'</span></figcaption></figure>'+
      '<section class="in-panel in-projects"><h2>修缮老屋</h2>'+construction+'<h3>木匠的家具</h3>'+
      Object.entries(I.furniture).filter(([,f])=>f.price).map(([id,f])=>'<div class="in-project">'+art('item',id)+'<div><b>'+f.name+'</b><small>'+({screen:'琴师喜欢门边有隔挡。',scope:'观鸟人想在窗边等白鹭。'})[id]+'</small></div>'+
        button('buy',I.owned(a,id)?'已添置':amt(f.price),id,{disabled:I.owned(a,id)||s.coins<f.price})+'</div>').join('')+
      '<p class="in-footnote">收到三种住客印记会挂上回客灯。集齐六种，门前就有手写匾。现有 '+stamps+' 种。</p></section></div>';
  }
  function book(a){
    const keys=Object.keys(a.cards);
    const id=keys.includes(ui.card)?ui.card:keys[0],card=a.cards[id];
    return '<div class="in-book"><section class="in-panel"><div class="in-subhead"><h2>住客留下的印记</h2><small>'+keys.length+' / 6</small></div><div class="in-stampgrid">'+
      Object.entries(I.guests).map(([k,g])=>'<button type="button" class="'+(a.cards[k]?'':'waiting')+'" data-inn="card" data-id="'+k+'"'+(!a.cards[k]?' disabled':'')+' aria-pressed="'+(k===id)+'">'+
        art('stamp',k)+'<b>'+(a.cards[k]?g.seal:'待收印记')+'</b><small>'+g.name+'</small></button>').join('')+'</div></section>'+
      '<article class="in-panel in-cardnote">'+(card?art('stamp',id)+'<h2>'+I.guests[id].seal+'</h2><blockquote>“'+I.guests[id].note+'”<cite>'+I.guests[id].name+'</cite></blockquote><p>初次留印在第 '+card.night+' 夜的'+I.rooms[card.room].name+'。已在这里住完 '+a.visits[id]+' 趟。</p>':
        '<h2>第一页留给第一位旅客</h2><p>客人退房时会留下签章。点开印记，可以重读那天的留言。</p>')+'</article></div>';
  }
  function ledger(a){
    const bills=a.last?a.past.concat(a.last):[],last=bills.find(b=>b.night===ui.bill)||a.last;
    const at=bills.indexOf(last);
    const seals=last?Object.keys(a.cards).filter(id=>a.cards[id].night===last.night):[];
    const before=last?Object.values(a.cards).filter(c=>c.night<last.night).length:0;
    const gift=[6,3].find(n=>before<n&&before+seals.length>=n);
    const keepsakes=seals.length?'<section class="in-keepsakes"><h3>今晨留下的印记</h3><div>'+seals.map(id=>button('showCard',art('stamp',id)+I.guests[id].seal,id)).join('')+'</div>'+
      (gift?button('tab',gift===6?'去渡口看新挂的手写匾':'去渡口看亮起的回客灯','bank',{cls:'in-quiet'}):'')+'</section>':'';
    return '<div class="in-grid"><section class="in-panel"><div class="in-subhead"><h2>'+(last?'第 '+last.night+' 夜晨账':'第一张晨账')+'</h2>'+
      (last?'<b class="in-total">+'+amt(last.total)+'</b>':'')+'</div>'+
      (bills.length>1?'<div class="in-billpages">'+button('bill','前一夜',bills[at-1]?.night??'',{disabled:at===0})+'<span>近 '+bills.length+' 夜账页</span>'+button('bill','后一夜',bills[at+1]?.night??'',{disabled:at===bills.length-1})+'</div>':'')+
      (last?.floodAid!==undefined?'<div class="fl-billrow"><span>渡口大汛 · 安置与护箱谢礼</span><b>+'+amt(last.floodAid)+'</b></div>':'')+
      (last?last.rows.map(r=>'<article class="in-ledgerrow">'+art('guest',r.guest)+'<div><b>'+I.rooms[r.room].name+' · '+I.guests[r.guest].name+'</b><p>房钱 '+r.rent+' ＋ 心意 '+r.tip+' 枚'+(r.returning?' · 含再访 3 枚':'')+(r.reserved?' · 含预订 4 枚':'')+'</p><small>合心 '+r.score+' / 5 · 口碑 +'+r.rep+' · '+(r.checkout?'已退房留印':'明晚连住')+'</small></div></article>').join(''):
        '<p>安顿好一位住客、送上晚安盘后，熄灯就能收到第一晚房钱。</p>')+keepsakes+button('tab','去前台接待','desk',{cls:'in-primary'})+'</section>'+
      '<section class="in-panel"><h2>开业至今</h2><dl class="in-numbers"><div><dt>累计房钱与谢礼</dt><dd>'+amt(a.income)+'</dd></div><div><dt>累计住宿</dt><dd>'+a.roomNights+' 间夜</dd></div><div><dt>旅客印记</dt><dd>'+Object.keys(a.cards).length+' / 6</dd></div><div><dt>客栈口碑</dt><dd>'+a.reputation+'</dd></div></dl>'+
      button('tab','看河岸与修缮','bank')+' '+button('tab','翻旅客留言簿','book')+'</section></div>';
  }
  function render(options){
    if(bound?.host!==options.host){bound=options;bind(options.host)}else Object.assign(bound,options);
    draw();
  }
  function draw(){
    const {host,game}=bound,s=game.get(),a=s.inn;
    shownNight=a.night;
    const old=host.contains(document.activeElement)?document.activeElement:null;
    const r=a.rooms.find(q=>q.id===ui.room)||a.rooms[0];if(r)ui.room=r.id;
    if(a.flood.active&&['desk','bank'].includes(ui.tab))ui.tab='flood';
    const inner=!a.open?welcome():toolbar(a)+({desk:()=>frontDesk(a,r),flood:()=>window.FloodUI.panel(s),bank:()=>bank(s),book:()=>book(a),ledger:()=>ledger(a)})[ui.tab]();
    host.innerHTML=inner+'<p class="in-feedback" role="status">'+ui.notice+'</p>';
    paint(host,a,r,s.pottery);
    window.FloodUI.paint(host,s,bound.motion);
    if(old?.dataset.inn){
      const next=[...host.querySelectorAll('[data-inn]')].find(b=>b.dataset.inn===old.dataset.inn&&b.dataset.id===old.dataset.id);
      if(next&&!next.disabled)next.focus({preventScroll:true});
    }else if(old?.hasAttribute('data-inn-curtain'))host.querySelector('[data-inn-curtain]')?.focus({preventScroll:true});
  }
  function act(cmd,fields={},after){
    const result=bound.game.act('inn',{room:ui.room,at:shownNight,cmd,...fields});
    ui.notice=result.message;
    if(result.ok){
      if(after)after();
      const w=result.state.inn.flood.active;
      if(cmd==='floodMove'||cmd==='floodStart'){
        const sound=!w?'ebb':w.moves.length===I.flood.tides[w.profile].boat?'ferryBell':'watch';
        bound.chime(sound);
      }else bound.chime(['settle','expand','open'].includes(cmd)?'day':'tap');
    }else bound.toast(result.message);
    bound.onChange();draw();return result.ok;
  }
  function local(fn){fn();ui.notice='';draw()}
  function applyTo(target,hand){
    if(target.dataset.inn==='bed'){
      if(hand?.startsWith('tray-'))act('tray',{id:hand.slice(5)},()=>{ui.hand=null});
      else{ui.notice='先挑一份晚安盘，再送到床头。';draw()}return;
    }
    if(target.dataset.inn!=='spot')return;
    const to=Number(target.dataset.id);
    if(hand?.startsWith('slot-')){act('place',{from:Number(hand.slice(5)),to},()=>{ui.hand=null});return}
    if(hand==='clear'||hand?.startsWith('item-')){act('place',{item:hand==='clear'?null:hand.slice(5),to},()=>{ui.hand=null});return}
    if(target.dataset.carry&&!hand){ui.hand=target.dataset.carry;ui.notice='再选一个位置就能挪动或对调家具。'}
    else ui.notice=hand?.startsWith('tray-')?'把晚安盘送到床头。':'先从架上挑一件家具。';
    draw();
  }
  function bind(host){
    let drag=null,suppress=null;
    host.addEventListener('click',e=>{
      const b=e.target.closest('button[data-inn]');if(!b||!host.contains(b)||b.disabled)return;
      if(e.detail&&suppress?.source===b&&performance.now()<suppress.until){e.preventDefault();return}
      const cmd=b.dataset.inn,id=b.dataset.id;
      if(cmd==='fl-motion'){bound.toggleMotion();return}
      if(cmd.startsWith('fl-')){
        window.FloodUI.click(cmd,b,bound.game.get(),()=>{ui.notice='';draw()},act,night=>local(()=>{ui.bill=night;ui.tab='ledger'}));return;
      }
      switch(cmd){
        case 'tab':local(()=>{ui.tab=id;ui.hand=null});break;
        case 'room':local(()=>{ui.room=id;ui.hand=null;ui.length=1});break;
        case 'guest':local(()=>{ui.guest=id;ui.length=1});break;
        case 'length':local(()=>{ui.length=Number(id)});break;
        case 'pick':local(()=>{ui.hand=ui.hand===id?null:id});break;
        case 'card':local(()=>{ui.card=id});break;
        case 'showCard':local(()=>{ui.card=id;ui.tab='book'});break;
        case 'bill':local(()=>{ui.bill=Number(id)});break;
        case 'reservations':local(()=>{ui.reservations=!ui.reservations});break;
        case 'nextRate':local(()=>{ui.nextRate=id});break;
        case 'reserve':act(cmd,{guest:id,rate:ui.nextRate,night:bound.game.get().inn.night+1});break;
        case 'unreserve':act(cmd,{night:Number(id)});break;
        case 'spot':case 'bed':applyTo(b,ui.hand);break;
        case 'open':act(cmd,{},()=>{ui.tab='desk';ui.room='willow'});break;
        case 'openFlood':act('open',{},()=>{ui.tab='flood';ui.room='willow';ui.notice='桂姨把值更灯留在河堤。'});break;
        case 'rate':case 'buy':act(cmd,{id});break;
        case 'expand':act(cmd,{id},()=>{ui.room=id;ui.hand=null});break;
        case 'book':act(cmd,{guest:ui.guest,length:ui.length},()=>{ui.hand=null});break;
        case 'cancel':case 'extend':act(cmd,{},()=>{ui.hand=null;ui.length=1});break;
        case 'settle':act(cmd,{night:Number(id)},()=>{ui.tab='ledger';ui.bill=null;ui.hand=null;ui.length=1});break;
      }
    });
    host.addEventListener('input',e=>{
      if(e.target.hasAttribute('data-fl-aim')){window.FloodUI.aimRope(e.target,bound.game.get().inn);return}
      if(!e.target.hasAttribute('data-inn-curtain'))return;
      const result=bound.game.act('inn',{cmd:'curtain',at:shownNight,room:ui.room,value:Number(e.target.value)});
      if(!result.ok){ui.notice=result.message;bound.onChange();draw();return}
      const a=result.state.inn,r=a.rooms.find(q=>q.id===ui.room);e.target.parentNode.querySelector('output').textContent=r.curtain+'%';
      window.InnArt.paint(host.querySelector('[data-inn-art=room]'),'room',model(a,r,result.state.pottery));
    });
    host.addEventListener('change',e=>{if(e.target.hasAttribute('data-inn-curtain')){ui.notice='';draw()}});
    host.addEventListener('pointerdown',e=>{
      const source=e.target.closest('[data-carry]');if(!source||e.button!==0)return;
      drag={id:e.pointerId,source,hand:source.dataset.carry,x:e.clientX,y:e.clientY,moved:false};
    });
    const dest=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-drop]');
    host.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){drag.moved=true;host.setPointerCapture(e.pointerId);host.classList.add('in-drag')}
      if(!drag.moved)return;
      host.querySelector('.in-over')?.classList.remove('in-over');const target=dest(e);
      if(target&&host.contains(target))target.classList.add('in-over');
    });
    function finish(e,commit){
      if(!drag||drag.id!==e.pointerId)return;
      const d=drag;drag=null;host.classList.remove('in-drag');host.querySelector('.in-over')?.classList.remove('in-over');
      if(host.hasPointerCapture(e.pointerId))host.releasePointerCapture(e.pointerId);
      if(!d.moved||!commit)return;
      suppress={source:d.source,until:performance.now()+350};const target=dest(e);
      if(target&&host.contains(target))applyTo(target,d.hand);
    }
    host.addEventListener('pointerup',e=>finish(e,true));host.addEventListener('pointercancel',e=>finish(e,false));
  }
  window.InnUI={render,openBook(){ui.tab='book';ui.hand=null;ui.notice=''}};
})();
