(() => {
  'use strict';
  const themes = {
    postcard: {ink:'#873c30', paper:'#f5e6cb', name:'邮筒与明信片'},
    flowers: {ink:'#875061', paper:'#f4e1df', name:'鲜花手推车'},
    lantern: {ink:'#a04c32', paper:'#f6e5ca', name:'夜巷灯笼'},
    raincoat: {ink:'#356476', paper:'#dceae6', name:'雨伞与雨衣'},
    radio: {ink:'#566b43', paper:'#e8ead2', name:'街坊收音机'},
    cinema: {ink:'#5b5279', paper:'#e8e2ed', name:'露天电影放映机'}
  };
  const wording = {
    offered:'新委托', active:'进行中', completed:'已完成',
    expired:'已截止', declined:'已婉拒'
  };
  const safe = value => String(value??'').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const theme = id => themes[id] || themes.postcard;
  const colors = id => `--ev-ink:${theme(id).ink};--ev-paper:${theme(id).paper}`;

  function draw(canvas,id) {
    const g=canvas.getContext('2d');canvas.width=96;canvas.height=78;
    g.imageSmoothingEnabled=false;
    const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
    const line=(x,y,x2,y2,c,size=1)=>{
      const len=Math.max(Math.abs(x2-x),Math.abs(y2-y),1);
      for(let i=0;i<=len;i++)r(x+(x2-x)*i/len,y+(y2-y)*i/len,size,size,c);
    };
    const oval=(x,y,rx,ry,c)=>{
      for(let j=-ry;j<=ry;j++){
        const dx=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));
        r(x-dx,y+j,dx*2+1,1,c);
      }
    };
    const polygon=(points,c)=>{
      const bottom=Math.max(...points.map(p=>p[1]));
      for(let y=Math.min(...points.map(p=>p[1]));y<bottom;y++){
        const hits=[];
        for(let i=0;i<points.length;i++){
          const [ax,ay]=points[i],[bx,by]=points[(i+1)%points.length],scan=y+.5;
          if((ay<=scan&&by>scan)||(by<=scan&&ay>scan))hits.push(ax+(scan-ay)*(bx-ax)/(by-ay));
        }
        hits.sort((a,b)=>a-b);
        for(let j=0;j<hits.length;j+=2)r(Math.ceil(hits[j]),y,Math.ceil(hits[j+1])-Math.ceil(hits[j]),1,c);
      }
    };
    const cloud=(x,y,c)=>{r(x,y,17,3,c);r(x+3,y-2,9,5,c);r(x+8,y-4,6,5,c)};
    const wheel=(x,y,c)=>{oval(x,y,7,7,'#503f38');oval(x,y,5,5,c);oval(x,y,2,2,'#674d3b')};
    const night=(sky,roof)=>{
      r(0,0,96,78,sky);
      for(const [x,y] of [[5,10],[19,19],[58,7],[81,17],[92,6],[37,10],[69,29],[28,29]])r(x,y,1,1,'#f0d89b');
      polygon([[0,53],[14,43],[21,46],[28,39],[44,50],[53,42],[73,52],[86,41],[96,46],[96,78],[0,78]],roof);
    };
    if(id==='gift-postcard'){
      r(0,0,96,78,'#d5b392');r(0,57,96,21,'#b89a7e');
      r(15,10,58,56,'#9e8062');r(13,8,58,56,'#fbebc6');
      for(let x=14;x<71;x+=6){r(x,8,2,3,'#d5b392');r(x,62,2,2,'#b89a7e')}
      for(let y=12;y<63;y+=6){r(13,y,2,2,'#d5b392');r(69,y,2,2,'#bc9f80')}
      r(19,14,46,44,'#a14f3c');r(21,16,42,40,'#f0d599');
      r(23,18,38,36,'#7c9f84');oval(47,26,6,6,'#f6d696');polygon([[23,36],[34,29],[43,38],[54,32],[61,37],[61,53],[23,53]],'#456d5a');
      oval(39,40,12,3,'#f5d39b');polygon([[27,40],[51,40],[48,45],[44,48],[34,48],[30,45]],'#d4a373');r(31,40,17,1,'#a45a3f');line(45,39,51,31,'#70563d');line(47,39,53,31,'#70563d');
      for(let i=0;i<3;i++){line(53,45+i*4,60,47+i*4,'#815c4b');line(60,47+i*4,70,43+i*4,'#815c4b');line(70,43+i*4,81,45+i*4,'#815c4b')}
    }else if(id==='gift-flowers'){
      r(0,0,96,78,'#e5c4b3');r(0,55,96,23,'#c7ac95');
      polygon([[20,52],[56,28],[62,31],[59,39],[29,60],[20,60]],'#885f43');
      polygon([[21,51],[55,27],[63,28],[58,34],[27,56],[20,56]],'#c48953');
      line(27,53,54,34,'#e6b774',2);line(42,40,47,46,'#71776d',2);r(43,42,5,3,'#a4ad99');
      line(36,45,66,22,'#5d8055',3);line(48,36,48,27,'#597750',2);line(49,36,57,35,'#708958',2);
      for(const [x,y] of [[67,14],[72,18],[73,24],[68,28],[62,28],[58,24],[58,18],[62,14]])oval(x,y,3,4,'#fff1cf');
      oval(65,21,5,5,'#c98c3b');oval(65,20,4,3,'#edba58');
    }else if(id==='gift-radio'){
      r(0,0,96,78,'#b9c4a5');r(0,55,96,23,'#9aa387');
      r(12,20,73,39,'#6d715e');r(13,17,68,41,'#4c5650');r(15,19,64,36,'#77857a');
      r(19,23,56,21,'#eac49a');r(20,25,53,4,'#bb7454');r(20,30,53,2,'#bf9770');
      r(26,33,42,9,'#645c4e');for(const x of [32,61]){oval(x,37,6,6,'#c8b492');oval(x,37,3,3,'#5d6257')}
      r(41,34,10,6,'#463e37');r(43,35,6,1,'#946f54');
      polygon([[24,55],[29,47],[67,47],[73,55]],'#505a51');r(30,51,36,2,'#7c8775');
      for(const [x,y] of [[16,20],[74,20],[16,51],[74,51]])r(x,y,2,2,'#c9cdb3');
    }else if(id==='gift-cinema'){
      r(0,0,96,78,'#c8bac7');r(0,55,96,23,'#ad9ca5');
      r(12,27,72,30,'#8a7f81');r(10,24,72,30,'#dec8a8');r(13,27,66,24,'#6d788e');r(15,29,62,20,'#e5d3ab');
      for(let y=26;y<52;y+=5)r(62,y,1,3,'#9f917d');
      for(let x=17;x<58;x+=5){r(x,31,3,2,'#596d80');r(x,45,3,2,'#596d80')}
      polygon([[28,41],[36,34],[46,41],[53,36],[57,39],[57,43],[28,43]],'#667e81');oval(24,38,3,3,'#a77a58');
      for(let x=66;x<75;x+=3)r(x,33,1,12,'#707788');
      r(13,24,14,1,'#f6dfb5');r(46,51,14,1,'#b5a8a3');r(68,46,5,1,'#9c755f');
      for(const x of [10,80]){r(x,37,2,4,'#bdaeb8');r(x,38,3,2,'#bdaeb8')}
    }else if(id==='flowers'){
      r(0,0,96,78,'#f0d5ca');r(0,57,96,21,'#c9b78e');
      r(0,59,96,1,'#ebcfad');cloud(68,14,'#fff0d5');
      r(8,10,4,46,'#886759');r(60,10,4,46,'#886759');
      polygon([[5,9],[57,9],[69,19],[1,19]],'#684b48');
      for(let i=0;i<6;i++){const x=5+i*9;polygon([[x,10],[x+8,10],[x+11,17],[x-2,17]],i%2?'#edb4a1':'#b25362');r(x-2,17,10,5,i%2?'#ebc6ad':'#a44654');r(x,21,6,2,i%2?'#e5baa5':'#8f4952')}
      wheel(22,63,'#c7a67b');wheel(62,63,'#c7a67b');line(65,48,78,42,'#5b5442',3);
      for(const [x,y,a] of [[21,28,0],[28,34,1],[35,27,0],[42,31,1],[49,26,1],[56,33,0],[65,29,0],[17,38,1],[38,37,0],[53,38,1]]){
        line(x,y,x-2,50,'#496c49',2);line(x-2,y+12,x+3,y+7,'#78915e',2);
        oval(x,y,4,2,a?'#e4ad50':'#b84961');oval(x,y,2,4,a?'#efcb6a':'#d76e79');r(x-1,y-1,2,2,a?'#a9653d':'#f2c366');
      }
      r(10,46,60,3,'#705e42');r(12,49,57,11,'#427064');r(14,50,52,2,'#86a07f');
      for(let x=22;x<66;x+=10)r(x,52,1,7,'#648777');
      r(26,54,27,2,'#bfbd8e');oval(81,62,4,2,'#b49879');r(79,61,4,1,'#e6d1b0');
    }else if(id==='lantern'){
      night('#27394d','#1a3039');oval(80,16,7,7,'#f5d594');oval(83,14,6,6,'#27394d');
      polygon([[0,4],[0,0],[42,0],[21,7],[9,7]],'#182f37');
      line(0,7,35,13,'#503f40',2);line(35,13,95,0,'#503f40',2);
      for(const [x,y,rx,ry] of [[16,21,7,9],[75,25,8,10],[44,37,15,17]]){
        line(x,8,x,y-ry,'#d0a96d');r(x-rx+3,y-ry-2,rx*2-5,3,'#bca368');
        oval(x,y,rx,ry,'#8a3d33');oval(x-1,y-1,rx-2,ry-1,'#d0643e');oval(x,y-1,Math.max(2,rx-6),ry-1,'#ed9851');
        line(x-rx+3,y-ry+3,x+rx-4,y-ry+3,'#efad61');line(x-rx+4,y+ry-3,x+rx-4,y+ry-3,'#9c4933');
        r(x-rx+3,y+ry,rx*2-5,3,'#ce9954');line(x,y+ry+2,x,y+ry+8,'#d4ae61');r(x-2,y+ry+7,5,4,'#dcb554');
      }
      for(const [x,y] of [[8,57],[67,61],[87,53]]){r(x,y,5,6,'#b58f52');r(x+2,y,1,6,'#534b45')}
    }else if(id==='raincoat'){
      r(0,0,96,78,'#8dabb1');r(0,51,96,27,'#67898b');r(0,55,96,2,'#94aba5');
      for(let i=0;i<34;i++){const x=(i*31+2)%100-4,y=(i*17+3)%65;line(x,y,x-3,y+6,'#bed0c7')}
      for(const [x,y,w] of [[12,65,22],[60,69,24],[48,58,12],[20,72,36]]){r(x,y,w,1,'#b5c2ac');r(x+4,y+2,w/2,1,'#96aca5')}
      line(40,10,40,62,'#3a5153',2);line(40,62,38,66,'#3a5153',2);r(34,65,5,2,'#3a5153');r(33,62,2,4,'#3a5153');
      polygon([[8,33],[12,24],[22,17],[32,14],[40,13],[51,15],[60,19],[69,25],[73,33],[64,31],[56,35],[47,31],[38,35],[29,31],[20,35],[14,31]],'#455e65');
      polygon([[9,31],[14,24],[24,17],[35,15],[41,14],[29,20],[23,28],[19,32],[14,29]],'#ca6a52');
      polygon([[20,32],[25,24],[33,18],[41,14],[50,21],[55,31],[47,29],[38,33],[30,29]],'#e99b6b');
      polygon([[42,15],[51,17],[61,21],[70,29],[72,32],[64,29],[56,33],[53,26]],'#be5949');
      r(39,11,3,4,'#815b46');
      polygon([[54,42],[60,35],[65,33],[71,35],[75,41],[80,43],[85,53],[80,58],[77,53],[79,64],[53,64],[55,51],[51,56],[47,52]],'#916a3f');
      polygon([[55,42],[60,38],[74,40],[79,44],[83,52],[80,55],[75,48],[77,61],[55,61],[57,47],[51,54],[49,51]],'#e5b64f');
      polygon([[59,40],[60,35],[65,32],[70,33],[74,38],[72,43],[62,44]],'#f1cd69');
      polygon([[62,39],[65,36],[70,37],[72,40],[69,42],[64,42]],'#976d48');
      line(66,45,66,61,'#ac8649');for(let j=46;j<60;j+=4)r(68,j,2,1,'#936d42');
      r(56,63,5,6,'#804e42');r(53,67,9,3,'#a75c4d');r(71,63,5,6,'#804e42');r(71,67,9,3,'#a75c4d');
    }else if(id==='radio'){
      r(0,0,96,78,'#c9cfad');r(0,52,96,26,'#b39371');r(0,54,96,2,'#d5b287');
      for(let i=0;i<8;i++){r(0,3+i*6,96,1,'#c0c8a6');r((i*33)%91,58+i*2,15,1,'#a88667')}
      line(63,30,80,6,'#616c60',2);line(64,28,79,7,'#e7e4c9');r(79,5,3,3,'#68756a');
      r(25,24,35,11,'#604f41');r(28,27,29,7,'#c6cdab');
      r(13,33,67,32,'#544f40');r(16,29,61,38,'#554e40');r(16,31,60,32,'#ae6948');r(17,32,58,4,'#ca8963');
      r(19,38,34,21,'#dfbd8a');r(20,40,31,17,'#846f56');
      for(let y=41;y<57;y+=3)for(let x=22+(y%2);x<50;x+=4)r(x,y,2,1,'#cbb18a');
      r(55,38,16,8,'#504f41');r(57,39,12,5,'#e0d8ad');for(let x=58;x<69;x+=3)r(x,39,1,2,'#8b8d6b');r(63,39,1,5,'#b05749');
      for(const x of [59,68]){oval(x,53,4,4,'#634f41');oval(x-1,52,3,3,'#d4bd90');r(x-1,50,1,3,'#806c51')}
      r(21,65,8,3,'#4f4e40');r(66,65,8,3,'#4f4e40');
      line(14,10,18,9,'#866647',2);line(18,9,18,17,'#866647',2);oval(15,18,3,2,'#866647');
      line(35,12,42,10,'#a67547',2);line(35,12,35,20,'#a67547',2);oval(33,20,2,2,'#a67547');
    }else if(id==='cinema'){
      night('#324157','#263541');
      r(45,15,45,34,'#1d3039');r(47,17,41,28,'#efdcb2');r(48,18,39,26,'#d8c996');
      oval(77,25,4,4,'#f4daa0');polygon([[48,39],[59,28],[70,39],[77,33],[87,40],[87,44],[48,44]],'#8eaa90');
      polygon([[48,42],[60,38],[66,40],[78,35],[87,37],[87,44],[48,44]],'#6c8d78');
      r(49,48,2,10,'#a98c70');r(82,48,2,10,'#a98c70');polygon([[36,46],[47,27],[47,44],[36,49]],'#b7ac7d');
      for(const [x,y] of [[14,30],[29,28]]){
        oval(x,y,8,8,'#213541');oval(x,y,6,6,'#a7b4aa');oval(x,y,2,2,'#4a6060');
        for(const [dx,dy] of [[0,-4],[-4,1],[3,3]])oval(x+dx,y+dy,2,2,'#48616b');
      }
      r(8,36,25,15,'#927662');r(10,38,20,10,'#b29a78');r(32,40,5,7,'#52686b');r(36,38,4,10,'#b89972');
      for(let x=13;x<27;x+=3)r(x,40,1,6,'#6b7570');
      r(13,51,14,3,'#7c715d');line(16,54,11,67,'#8b836d',2);line(22,54,26,67,'#8b836d',2);
      for(const [x,y] of [[37,65],[49,70],[60,64],[73,69],[85,63]]){
        oval(x,y,3,4,'#202e37');oval(x,y+8,6,4,'#202e37');
      }
    }else{
      r(0,0,96,78,'#adc4b4');cloud(4,14,'#e9e8cc');cloud(57,12,'#d9e1c7');
      polygon([[0,47],[13,37],[22,42],[33,34],[42,41],[51,37],[72,45],[88,38],[96,42],[96,55],[0,55]],'#829c88');
      r(0,50,96,28,'#c6b08c');r(0,52,96,2,'#dfc7a0');
      oval(64,63,22,4,'#a79276');r(55,52,14,12,'#315650');r(52,63,21,3,'#35574b');
      r(48,17,32,38,'#783f36');r(50,14,28,40,'#ad513f');r(52,12,24,4,'#c97051');
      r(50,17,28,4,'#cf7250');r(47,20,34,4,'#954f3e');r(51,24,26,28,'#bd5941');r(74,24,3,28,'#9d493a');
      r(55,27,18,5,'#6a493b');r(56,27,16,1,'#e8aa70');r(58,36,11,7,'#e7c68d');r(60,38,7,1,'#995f48');
      r(48,52,32,4,'#874b3d');r(51,55,26,2,'#d48759');
      polygon([[7,48],[37,39],[47,59],[17,70]],'#a48b6a');
      polygon([[6,46],[36,37],[45,57],[15,67]],'#f1ddb0');
      line(7,47,27,52,'#b18d66');line(27,52,36,38,'#b18d66');
      for(let i=0;i<3;i++){r(14+i*7,61-i*2,4,2,i%2?'#618075':'#b75d4a')}
      polygon([[30,42],[35,41],[37,45],[32,47]],'#ad5946');r(33,43,2,1,'#f6ddad');
    }
  }

  function art(id,css=''){
    return `<canvas class="ev-art ${css}" data-ev-art="${safe(id)}" aria-hidden="true"></canvas>`;
  }
  function paint(host){host.querySelectorAll('[data-ev-art]').forEach(c=>draw(c,c.dataset.evArt))}
  function deadline(e){return `截至第 ${e.deadlineDay} 天第 ${e.deadlineTable} 桌结账`}
  function detail(e,ownsGift) {
    const extra=e.souvenir&&!ownsGift?` · ${safe(e.souvenir)}`:'';
    if(e.status==='completed')return `<p class="ev-resolution">${safe(e.outro)}</p><p class="ev-paid">委托酬谢 +${e.reward} 枚已入账</p>`;
    if(e.status==='expired')return '<p class="ev-resolution">约定的桌次已经过了。下次有新消息，还能再接街坊的委托。</p>';
    if(e.status==='declined')return '<p class="ev-resolution">这次先忙小馆，街坊下回有事还会来。</p>';
    const progress=e.status==='active'?`<b class="ev-tally" aria-label="任务进度">${e.progress} / ${e.target}</b>`:'';
    return `<p class="ev-story">${safe(e.story)}</p><div class="ev-goal"><b>要做的事</b><span>${safe(e.goal)}</span>${progress}</div>
      <div class="ev-pay"><span>完成酬谢</span><b>${e.reward} 枚${extra}</b></div>`;
  }
  function card(e,phase,ownsGift){
    const open=e.status==='offered',active=e.status==='active',live=open||active;
    const controls=open&&['order','cooking'].includes(phase)?`<div class="ev-actions"><button type="button" data-ev-act="eventAccept" class="ev-accept">接下委托</button><button type="button" data-ev-act="eventDecline" class="ev-decline">这次婉拒</button></div>`:'';
    const offerHint=controls?'接下后 '+e.limit+' 桌内完成':'下一桌开单时可答复，接下后 '+e.limit+' 桌内完成';
    const remaining=live?`<div class="ev-deadline"><b>${open?'邀约':'任务'}剩 ${e.remaining} 桌</b><span>${open?offerHint:deadline(e)}</span></div>`:'';
    return `<article class="ev-card ${live?'ev-live':'ev-finished'}" style="${colors(e.id)}" aria-label="街坊委托">
      <div class="ev-portrait">${art(e.id)}<span>${safe(e.person)}</span></div>
      <div class="ev-letter"><div class="ev-overline"><span>街坊委托</span><b>${wording[e.status]||''}</b></div>
      <h3>${safe(e.title)}</h3>${detail(e,ownsGift)}${active&&e.stepText&&e.stepText!==e.goal?`<p class="ev-next">${safe(e.stepText)}</p>`:''}${live?`<div class="ev-bottom">${remaining}${controls}</div>`:''}</div></article>`;
  }
  function bind({host,game,chime,toast,refresh}){
    host.onclick=ev=>{
      const button=ev.target.closest?.('[data-ev-act]');if(!button||!host.contains(button))return;
      const result=game.act(button.dataset.evAct);
      if(!result.ok){toast?.(result.message);refresh?.();return}
      chime?.(button.dataset.evAct==='eventAccept'?'light':'tap');refresh?.();
      if(result.message)toast?.(result.message);
    };
  }
  function home(options) {
    const {host,game}=options;if(!host)return;
    const s=game.get(),e=s.events?.current;
    const justResolved=e&&s.totalServed===e.deadline-e.left;
    const visible=e&&(['offered','active'].includes(e.status)||justResolved&&(
      e.status==='declined'?['order','cooking'].includes(s.phase):s.phase==='served'));
    host.hidden=!visible;host.innerHTML=visible?card(e,s.phase,s.events.souvenirs.some(g=>g.id===e.id)):'';
    if(visible){paint(host);bind(options)}
  }
  function book(options) {
    const {host,game}=options;if(!host)return;
    const s=game.get(),events=s.events;if(!events){host.hidden=true;return}
    host.hidden=false;
    const current=events.current,live=current&&['active','offered'].includes(current.status);
    const gifts=events.souvenirs||[],history=events.history||[];
    const giftsHtml=gifts.map(item=>`<figure class="ev-keepsake" style="${colors(item.id)}">${art('gift-'+item.id)}<figcaption><b>${safe(item.name)}</b><small>第 ${item.day} 天收到</small></figcaption></figure>`).join('');
    const historyHtml=history.map(entry=>`<li><details><summary><span>第 ${entry.endDay||entry.day} 天</span><b>${safe(entry.title)}</b><em style="${colors(entry.id)}">${wording[entry.status]||''}</em></summary><p>${safe(entry.person)} · ${safe(entry.story)}</p>${entry.status==='completed'?`<p>${safe(entry.outro)} 酬谢 ${entry.reward} 枚。</p>`:''}</details></li>`).join('');
    host.innerHTML=`<article class="journal-card ev-book"><div class="book-heading"><h2>街坊委托簿</h2><small>纪念物 ${gifts.length} 件</small></div>
      ${live?card(current,s.phase,gifts.some(g=>g.id===current.id)):''}
      ${gifts.length?`<div class="ev-gifts">${giftsHtml}</div>`:''}
      ${history.length?`<details class="ev-history"${!gifts.length?' open':''}><summary>往来记录 · ${history.length} 件</summary><ul>${historyHtml}</ul></details>`:(!gifts.length?'<p class="ev-empty">街坊送的纪念物会珍藏在这里。</p>':'')}</article>`;
    paint(host);bind(options);
  }
  function receipt(r){
    const e=r?.event;if(!e)return '';
    let text;
    if(e.status==='completed')text=`另收委托酬谢 <b>+${e.reward} 枚</b>${e.souvenir?`，收下「${safe(e.souvenir)}」`:''}。`;
    else if(e.status==='expired')text='约定桌次已到，本次委托结束。';
    else if(e.deferred)text='这桌照'+(r.riderBonus?'路餐':'招牌')+'出餐，委托顺延一桌。还剩 '+e.remaining+' 桌。';
    else text=`${e.advanced?'这桌计入委托':'这桌未达成委托条件'}，进度 ${e.progress} / ${e.target}，还剩 ${e.remaining} 桌。`;
    return `<aside class="ev-receipt" style="${colors(e.id)}"><strong>街坊委托 · ${safe(e.title)}</strong><span>${text}</span></aside>`;
  }
  window.StreetEventUI={home,book,receipt};
})();
