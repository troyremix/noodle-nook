(() => {
  'use strict';
  const heatNames = ['', '微火', '小火', '中火', '旺火', '猛火'];
  const inPan = ({x,y}) => ((x-166)/104)**2 + ((y-90)/46)**2 <= 1;
  const trayAt = ({x,y}) => y >= 49 && y <= 106 ? x < 60 ? 0 : x > 278 ? 1 : -1 : -1;
  // Sprites share a light source, but each ingredient keeps its own silhouette.
  const foodSprites={
    tomato:[
      '    oooooo','   orrrrrooo','  orhrrrrrroo',' oraahhhhrrro','oraayyaaahhrro','oraassyaaayrro',
      ' oraasaaaysrrro','  oraayyassrro','   orraayyrroo','    orrrrrroo','      ooooo'
    ],
    egg:[
      '        aa','   aahhaaahhh','  ahhllhlllhhaa',' ahlllllllhhhaa','ahllhhllhhaaaahha','ahhhhaahhahahllhha',
      ' ahhhhaaahhlllhhha','  aahahhlllllhhha','     ahhhllhhhaa','      aahhhhaa','        aaaa'
    ],
    mushroom:[
      '      ooooo','    oobbbmboo','   obbhbbbmhbo','  obbhhhmmhhbbo',' obbbbhhllhbbbbo','obbbmmhlllhbbmmbo','obmmmhhlhhhlmmbbo',
      ' obbmhmmmbhbbmbo','  obbbbbbbbbboo','   ooddddddtoo','     ttwwtt','      tttt'
    ],
    greens:[
      '          ooooo','        oogggggo','       oggglggggo','    oooggglggglgo','   ogggggllgglggo','   ogggllgllggggo',
      '    ogglggllgggo','     ogllgglgoo','       ppppgo','      ppwwpp','    ppwwwwp','   pwwwpp','  ppppp'
    ],
    pork:[
      '                 dd','                dbbd','            dddebbed','          ddbbehhbd','    ddd  dbbehhebd','   dbbeddbehhbbbd',
      '  dbehhbbhhbbddd',' dbbhhhbbbddd','dbbhhbbddd','dbbbddd',' ddd'
    ],
    tofu:[
      '             ooo','           oohhho','         oohhllhho','       oohhlllhhboo','     oohhlllhhbbbo','   oohhlllhhbbboo',
      ' oohhlllhhbbboo','ohhlllhhbbboo','ohllhhbbboo',' ohhbbboo','  obboo','   oo'
    ],
    pepper:[
      '    oooo   oooo','   ogllgooogllgo','  ogllggllglllggo',' oglggoooogggllgo',' ogggo    ooggggo',' ogggo      ogggo',
      ' oglggo    oglggo','  ogllggoogllggo','   oggllggllggo','    ogggllgggo','     oooooooo'
    ]
  };
  const foodColors={
    tomato:{o:'#8f342b',r:'#d74931',h:'#fa7150',a:'#f98d58',y:'#ffdd87',s:'#d66738'},
    egg:{a:'#c88b32',h:'#f2b837',l:'#ffe682'},
    mushroom:{o:'#4d352b',b:'#74442e',m:'#946348',h:'#d8ab77',l:'#f5dcb2',d:'#a58862',t:'#c9b48b',w:'#f0dcb3'},
    greens:{o:'#345f40',g:'#448f4b',l:'#83bb62',p:'#b3c884',w:'#e5e4a7'},
    pork:{d:'#754330',b:'#a65438',e:'#c7714a',h:'#e1a077'},
    tofu:{o:'#86552f',h:'#efbd72',l:'#ffe3a2',b:'#c38542'},
    pepper:{o:'#31653e',g:'#529245',l:'#96c555'}
  };
  const cuts=Object.fromEntries(Object.entries(foodSprites).map(([id,rows])=>{
    const width=Math.max(...rows.map(row=>row.length)),runs=[];
    rows.forEach((row,y)=>{for(const match of row.matchAll(/([^ ])\1*/g))runs.push([match.index,y,match[0].length,foodColors[id][match[1]]])});
    return [id,{width,height:rows.length,runs}];
  }));
  function html(s) {
    const r=s.order.topping;
    return '<p class="nk-note"><b>'+r.name+'</b>　'+r.note+'</p><div class="nk-grid nk-wok-grid"><div><div class="nk-view"><canvas width="336" height="172" class="nk-scene manual nk-wok-scene" tabindex="0" role="group" aria-label="炒锅。把两侧配菜拖进锅，横划锅底翻炒，也可以按空格翻炒。"></canvas><div class="nk-legend"><span>炒锅 · '+r.name+'</span><b data-val="wok-clock"></b></div></div><p class="nk-instr">把两侧配菜拖进锅，再沿锅底划动锅铲。香气指针到绿区时起锅。</p></div>'+
      '<section class="nk-controls"><h3>配菜碟</h3><div class="nk-wok-trays">'+r.ingredients.map((item,i)=>'<button type="button" class="nk-small" data-nk="wok-add-'+item.id+'"><i style="background:'+item.color+'"></i>'+item.name+'<small>'+(i===0?'先下锅':'后下锅')+'</small></button>').join('')+'</div>'+
      '<div class="nk-pair"><label for="wokHeat">炒锅炉火</label><strong data-val="wok-heat"></strong></div><input id="wokHeat" class="nk-range" type="range" min="1" max="5" step="1" data-range="wok-heat" value="'+s.wok.heat+'"><div class="nk-ticks"><span>微火</span><span>建议'+heatNames[r.heat]+'</span><span>猛火</span></div>'+
      '<div class="nk-meter-title"><span>浇头香气</span><b data-val="wok-aroma"></b></div><div class="nk-meter nk-wok-meter"><i class="zone"></i><i class="pin"></i></div><div class="nk-ticks"><span>刚下锅</span><span>正合适</span><span>焦香</span></div>'+
      '<div class="nk-pair nk-wok-count"><span>翻炒 <b data-val="wok-turns"></b></span><button type="button" class="nk-small" data-nk="wok-toss">翻一铲</button></div></section></div>'+
      '<div class="nk-actions"><span class="nk-status" role="status"></span><button type="button" class="nk-small" data-nk="wok-reset">重新备料</button><button type="button" class="nk-small" data-nk="wok-pause">暂时离火</button><button type="button" class="action" data-nk="wok-finish">起锅装碟</button><button type="button" class="action" data-nk="wok-next" hidden>继续备餐</button></div>';
  }
  function readout(host,s,running) {
    const w=s.wok,r=s.order.topping,ratio=w.dose/r.targetDose;
    const q=sel=>host.querySelector(sel);
    const value=(key,v)=>{const el=q('[data-val="wok-'+key+'"]');if(el&&el.textContent!==v)el.textContent=v};
    const button=key=>q('[data-nk="wok-'+key+'"]');
    value('clock',w.ready?'已装碟':w.elapsed.toFixed(1)+' 秒');
    value('heat',heatNames[w.heat]+' '+w.heat+' / 5');
    value('aroma',w.ready?'已起锅':ratio<.45?'还在受热':ratio<.85?'香气渐浓':ratio<=1.15?'正合适':'焦香渐重');
    value('turns',w.tosses+' / '+r.tosses+' 铲');
    q('.nk-wok-meter .pin').style.left=Math.min(100,ratio/1.65*100)+'%';
    const heat=q('#wokHeat');
    heat.disabled=w.ready;if(Number(heat.value)!==w.heat)heat.value=w.heat;
    r.ingredients.forEach(item=>{
      const b=button('add-'+item.id),added=w.ingredients.includes(item.id);
      b.disabled=added||w.ready;b.querySelector('small').textContent=added?'已下锅':r.ingredients[0]===item?'先下锅':'后下锅';
    });
    button('toss').disabled=w.ready||!w.ingredients.length;
    button('pause').hidden=w.ready;button('pause').disabled=!w.ingredients.length;
    button('pause').textContent=running?'暂时离火':'继续加热';
    button('reset').hidden=w.ready;button('reset').disabled=!w.ingredients.length;
    button('finish').hidden=w.ready;button('finish').disabled=w.ingredients.length!==r.ingredients.length||w.elapsed<1;
    button('next').hidden=!w.ready;
    button('next').textContent=s.kitchen.stage==='mix'&&s.order.drink&&!s.bar?.ready?'去调饮台':'回面案';
    const next=r.ingredients.find(item=>!w.ingredients.includes(item.id));
    const secondHint=next&&(ratio<r.secondAt-.1?'先翻炒，等香气起来再加'+next.name:'现在可以加入'+next.name);
    const status=w.ready?'浇头已装碟 · '+(w.result?.comment||'可以配面了'):!w.ingredients.length?'先放'+r.ingredients[0].name+'，炒锅就会加热':!running?'炒锅已离火，可以继续加热':secondHint|| (w.tosses<r.tosses?'还差 '+(r.tosses-w.tosses)+' 铲，分开翻炒更均匀':'看香气刻度，随时可以起锅');
    const note=q('.nk-status');if(note.textContent!==status)note.textContent=status;
  }
  function paint(canvas,s,o) {
    const r=s.order.topping,w=s.wok,c=canvas.getContext('2d');
    c.imageSmoothingEnabled=false;
    const rect=(x,y,width,height,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(width),Math.round(height))};
    function oval(x,y,rx,ry,color){
      for(let j=-ry;j<=ry;j++){const span=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));rect(x-span,y+j,span*2+1,1,color)}
    }
    function stroke(x,y,X,Y,n,color) {
      const count=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
      for(let i=0;i<=count;i++)rect(x+(X-x)*i/count,y+(Y-y)*i/count,n,n,color);
    }
    function poly(points,color){
      c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));
      c.closePath();c.fillStyle=color;c.fill();
    }
    const phase=o.running&&!o.reduced?o.now:0;
    rect(0,0,336,172,'#bd986c');
    for(let y=0;y<67;y+=13){rect(0,y,336,13,y%26?'#aebaaa':'#b8c3af');rect(0,y,336,1,'#97a48f');for(let x=y%26?-2:-23;x<336;x+=41){rect(x,y,1,13,'#95a28e');rect(x+2,y+1,38,1,'#d0d4be')}}
    rect(0,65,336,5,'#7e7256');rect(0,70,336,2,'#daba8a');
    for(let y=76;y<172;y+=24){rect(0,y+18,336,2,'#a07b58');rect(0,y+20,336,1,'#cba779')}
    for(let i=0;i<45;i++)rect(i*73%336,74+i*49%97,3+i%13,1,'#b68d61');
    // Wall rack with ladle, seasoning crocks and a folded linen towel.
    rect(12,18,68,4,'#7a7860');rect(12,19,66,1,'#b5b8a1');
    [22,36,50].forEach((x,i)=>{stroke(x,20,x+i,36-i*2,2,'#68756a');oval(x+i+1,38-i*2,3,4,i===1?'#ae8959':'#7f8a7a')});
    rect(230,40,91,4,'#90744f');
    for(let i=0;i<3;i++){const x=239+i*21,y=22+i%2*4;rect(x,y,14,39-y,'#6b6550');rect(x+1,y+1,12,38-y,['#899b82','#a77854','#ba9d6b'][i]);rect(x+2,y-2,10,3,'#735f47');rect(x+3,y+4,8,6,'#ded1a5')}
    rect(61,22,11,19,'#d5d6b9');rect(65,22,2,18,'#9ca08b');
    rect(74,123,175,28,'#565d50');rect(77,121,171,6,'#969b81');rect(78,149,14,4,'#485044');rect(230,149,13,4,'#485044');
    oval(163,124,70,12,'#484c40');
    if(o.running)for(let i=0;i<12;i++){const x=104+i*10,h=6+w.heat*1.7+Math.sin(phase*.012+i)*2;poly([[x,124],[x+3,118],[x+6,123-h],[x+10,124]],'#db8744');poly([[x+3,124],[x+6,123-h*.55],[x+8,124]],'#f2c465')}
    // A loop handle and a long wooden grip frame the hammered iron bowl.
    oval(81,80,12,7,'#414d49');oval(80,79,7,3,'#b7956c');
    stroke(229,82,267,60,6,'#444e47');stroke(248,69,280,51,7,'#704d34');stroke(250,69,279,52,3,'#ad7e4f');
    poly([[77,84],[243,84],[230,103],[211,118],[187,125],[145,125],[122,119],[103,108],[87,95]],'#394744');
    stroke(100,101,122,116,2,'#617267');stroke(126,118,146,123,2,'#63756a');
    oval(160,84,84,26,'#869186');oval(160,83,82,24,'#3d4a49');oval(160,83,75,20,'#53605a');oval(160,85,58,15,'#4b5651');oval(160,85,43,9,'#6c6a52');
    function piece(x,y,index,seed){
      const id=r.ingredients[index].id;
      if(id==='sauce'){
        oval(x,y,5,2,'#59352b');oval(x-1,y-1,3,1,'#885039');rect(x-2,y-2,2,1,'#d6a078');return;
      }
      const sprite=cuts[id],flip=seed%3===1,top=Math.round(y-sprite.height/2),left=Math.round(x-sprite.width/2);
      for(const [dx,dy,width,color] of sprite.runs)rect(left+(flip?sprite.width-width-dx:dx),top+dy,width,1,color);
    }
    const trayX=[31,304];
    r.ingredients.forEach((item,i)=>{
      const x=trayX[i],full=!w.ingredients.includes(item.id)&&o.drag?.ingredient!==i;
      oval(x+1,94,25,5,'#a7845e');
      if(item.id==='egg'||item.id==='sauce'){
        const bowl=item.id==='egg'?['#54767b','#a9c7bf','#d9e1cb']:['#824f35','#be7850','#e5b67f'];
        oval(x,87,16,9,bowl[0]);oval(x,83,20,8,bowl[1]);oval(x,81,20,8,bowl[0]);oval(x,81,18,6,bowl[2]);
        if(full){
          const egg=item.id==='egg';
          oval(x,81,16,4,egg?'#eab849':'#693d2f');oval(x-4,80,9,2,egg?'#f7ce65':'#81503c');
          rect(x-10,79,6,1,egg?'#ffe497':'#bb8664');
        }
        return;
      }
      if(item.id==='tofu'||item.id==='mushroom'){
        rect(x-23,75,45,19,'#8a694a');rect(x-25,77,49,14,'#8a694a');rect(x-22,76,43,15,'#cfac72');
        for(let j=0;j<3;j++)rect(x-20,77+j*5,40,1,'#b28b5d');
        if(item.id==='mushroom')for(let j=0;j<8;j++)rect(x-18+j*5,77,1,13,'#bd9a64');
      }else{
        oval(x,85,25,10,'#7c9384');oval(x,83,25,9,'#eae5cc');oval(x,83,22,7,item.id==='pork'?'#8ca9b3':'#a1ba9b');oval(x,83,20,5,'#e8e5cf');
      }
      if(full){for(const [offset,dy,n] of [[-8,-4,0],[8,-3,1],[-3,2,2]])piece(x+offset,83+dy,i,n)}
    });
    const delta=(o.now-o.lastToss)/520,arc=!o.reduced&&delta>=0&&delta<1?Math.sin(Math.PI*delta):0;
    if(w.ready){oval(161,146,53,12,'#45594b');oval(161,143,53,12,'#e5dfbc');oval(161,143,46,8,'#acba9d')}
    const cooked=w.dose/r.targetDose;
    if(!w.ready&&r.id==='tomato'&&w.ingredients.includes('egg')&&cooked<.24){
      oval(155,86,28,7,'#c99847');oval(155,85,24,5,'#e8ba57');oval(151,83,8,3,'#eac66c');
    }
    if(!arc&&((r.id==='tomato'&&w.ingredients.includes('tomato')&&cooked>.47)||w.ingredients.includes('sauce'))){
      const pork=r.id==='pork';
      oval(160,w.ready?138:86,41,8,pork?'#664334':'#a54b35');oval(159,w.ready?137:85,36,6,pork?'#88543a':'#d66c3f');
    }
    const scattered=[];
    r.ingredients.forEach((item,i)=>{
      if(!w.ingredients.includes(item.id))return;
      const count=item.id==='pork'?12:item.id==='sauce'?4:6;
      for(let n=0;n<count;n++){
        const angle=i*2.9+n*2.4+w.tosses*.52,radius=11+Math.sqrt((n+.5)/count)*(w.ready?30:41);
        let x=160+Math.cos(angle)*radius,y=(w.ready?139:85)+Math.sin(angle)*radius*.24;
        if(!w.ready){x+=arc*Math.sin(angle+.4)*10;y-=arc*(13+n*2);if(o.drag?.ingredient===-1){x+=(o.drag.x-160)*.1;y+=(o.drag.y-83)*.055}}
        if(!w.ready&&r.id==='tomato'&&i===0&&cooked<.24&&n%2)continue;
        scattered.push({x,y,i,n});
      }
    });
    scattered.sort((a,b)=>a.y-b.y).forEach(({x,y,i,n})=>{
      piece(x,y,i,n);
      if(cooked>.65&&n%3===0&&i===0)rect(x-1,y+1,3,1,r.id==='mushroom'?'#78513e':'#a57742');
      if(cooked>1.2&&n%3===0)rect(x,y,2,1,'#654f39');
    });
    if(o.running)for(let n=0;n<5;n++){const y=(phase*.023+n*9)%34,x=137+n*11+Math.sin(y*.12+n)*3;rect(x,65-y,2,4,'#dbddc5');rect(x+2,62-y,2,3,'#e8e6ce')}
    if(o.drag?.ingredient>=0){for(let n=0;n<3;n++)piece(o.drag.x+n*4-5,o.drag.y-n%2*3,o.drag.ingredient,n)}
    const spoon=o.drag?.ingredient===-1?o.drag:{x:205,y:90};
    stroke(spoon.x,spoon.y,spoon.x+30,spoon.y+23,3,'#677367');stroke(spoon.x+23,spoon.y+18,spoon.x+42,spoon.y+32,4,'#7f5a3e');
    oval(spoon.x,spoon.y,8,4,'#a7b09f');rect(spoon.x-5,spoon.y-2,7,1,'#d2d4bd');
  }
  window.NoodleWok={html,readout,paint,inPan,trayAt};
})();
