(() => {
  'use strict';
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const glassStyles={
    citrus:{left:25,right:65,top:29,bottom:81,foot:2,base:'#f4b035',dark:'#cb782a',ink:'#446d64',rim:'#e7f0c5'},
    plum:{left:19,right:74,top:42,bottom:81,foot:10,base:'#a42c60',dark:'#5d2447',ink:'#5b4558',rim:'#f7dccc'},
    highball:{left:34,right:62,top:15,bottom:84,foot:1,base:'#de872b',dark:'#8b522a',ink:'#4a4848',rim:'#faf2c8'},
    spritz:{left:17,right:76,top:34,bottom:62,foot:14,base:'#afd575',dark:'#6b985e',ink:'#487776',rim:'#e6f3cf'}
  };
  function rgb(hex){
    const c=(hex||'#a7aa81').replace('#','');
    const value=parseInt(c.length===3?c.split('').map(k=>k+k).join(''):c,16);
    return [(value>>16)&255,(value>>8)&255,value&255];
  }
  function blend(a,b,alpha){
    const A=rgb(a),B=rgb(b);
    return '#'+A.map((n,i)=>Math.round(n+(B[i]-n)*alpha).toString(16).padStart(2,'0')).join('');
  }
  function brushes(g){
    const r=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
    function line(x,y,X,Y,color,width=1){
      const n=Math.ceil(Math.max(Math.abs(x-X),Math.abs(y-Y),1));
      for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,width,width,color)
    }
    function oval(x,y,rx,ry,color){
      const ryInt=Math.max(1,Math.round(ry));
      for(let j=-ryInt;j<=ryInt;j++){
        const dx=Math.round(rx*Math.sqrt(Math.max(0,1-(j/ryInt)**2)));r(x-dx,y+j,dx*2+1,1,color);
      }
    }
    function polygon(points,color){
      const low=Math.floor(Math.min(...points.map(p=>p[1]))),high=Math.ceil(Math.max(...points.map(p=>p[1])));
      for(let y=low;y<high;y++){
        const intersections=[];
        for(let i=0;i<points.length;i++){
          const a=points[i],b=points[(i+1)%points.length];
          if((a[1]>y+.5)!==(b[1]>y+.5))intersections.push(a[0]+(b[0]-a[0])*(y+.5-a[1])/(b[1]-a[1]));
        }
        intersections.sort((a,b)=>a-b);
        for(let i=0;i+1<intersections.length;i+=2)r(Math.ceil(intersections[i]),y,Math.ceil(intersections[i+1])-Math.ceil(intersections[i]),1,color);
      }
    }
    return {r,line,oval,polygon};
  }
  function recipeFor(id){
    return window.NoodleMenu?.drinks?.find?.(d=>d.id===id)||window.NoodleMenu?.drinks?.[id]||null;
  }
  function glass(g,id,drink,prep){
    const s=glassStyles[id]||glassStyles.citrus,{r,line,oval,polygon}=brushes(g);
    const ready=!prep||prep.ready,parts=drink?.components||[];
    const vols=parts.map(p=>Math.max(0,prep?Number(prep.volumes?.[p.id]||0):p.ml));
    const total=parts.length?vols.reduce((a,b)=>a+b,0):prep?0:120;
    const mix=prep?.mix??4,ice=prep?.ice??drink?.ice??2;
    const depth=clamp(.93*Math.pow(clamp(total/132,0,1),.84),0,.95),rX=(s.left+s.right)/2,w=(s.right-s.left)/2;
    const bottom=s.bottom-3,minY=s.top+3,top=bottom-Math.round((bottom-minY)*depth);
    const layers=[];
    for(let i=0;i<parts.length;i++)if(vols[i])layers.push({color:parts[i].color,amount:vols[i]});
    let liquidColor=s.base,amount=0;
    layers.forEach(m=>{liquidColor=amount?blend(liquidColor,m.color,m.amount/(amount+m.amount)):m.color;amount+=m.amount});
    const ideal=parts.length?vols.reduce((v,q,i)=>v+Math.abs(q/Math.max(total,1)-parts[i].ml/120),0):0;
    if(ready)liquidColor=blend(liquidColor,s.base,clamp(.89-ideal*.4,.2,.89));
    const curve=y=>{
      const t=clamp((y-s.top)/(s.bottom-s.top),0,1);
      if(id==='citrus')return w+(t>.09&&t<.18?-2:t>.22&&t<.89?2:0);
      if(id==='plum')return w*(1+.16*Math.sin(t*Math.PI))-(t**2)*s.foot;
      if(id==='spritz')return w*(1-.92*(t**1.7));
      return w-t*s.foot;
    };
    oval(49,90,id==='spritz'?20:24,3,'rgba(67,65,45,.18)');
    if(id==='spritz'){
      r(44,60,5,24,s.ink);r(45,60,2,22,'#b2daba');oval(46,86,16,3,s.ink);oval(46,85,15,2,'#beddd0');r(45,80,3,4,'#e0edcb');
    }else if(id==='citrus'){
      // A stepped transparent loop reads as a handle even against the counter.
      for(const [width,col] of [[5,s.ink],[2,'#d6e8c5']]){
        line(61,38,72,38,col,width);line(72,38,77,43,col,width);line(77,44,77,58,col,width);
        line(77,58,70,65,col,width);line(69,65,61,65,col,width);
      }
    }else if(id==='plum'){
      oval(47,82,17,4,s.ink);oval(47,80,17,3,'#b0808d');
    }
    for(let y=s.top;y<=s.bottom;y++){
      const hw=curve(y),edge=Math.round(rX-hw),right=Math.round(rX+hw);
      r(edge,y,right-edge,1,s.ink);
      let inside=blend('#faf7de','#adc0ab',.28+(y-s.top)/(s.bottom-s.top)*.34);
      if(y>=top&&y<bottom&&total){
        const pct=(bottom-y)/Math.max(1,bottom-top);
        let cumulative=0,layer=liquidColor;
        for(const m of layers){cumulative+=m.amount/total;if(pct<=cumulative){layer=m.color;break}}
        inside=blend(layer,liquidColor,clamp(mix/Math.max(1,drink?.mix||3),.10,1));
        inside=blend(inside,s.dark,.06+.18*(1-pct));
      }
      if(y<s.bottom-1){r(edge+2,y,right-edge-4,1,inside);r(right-4,y,2,1,blend(inside,s.ink,.22))}
    }
    const iceY=total?top+4:bottom-4;
    if(total){oval(rX,top,Math.max(2,curve(top)-3),2,blend(liquidColor,'#ffe9bd',.30))}
    for(let i=0;i<Math.min(ice,5);i++){
      const x=Math.round(rX+(i%2?7:-7)+(i===4?5:0)),y=clamp(iceY+(i<2?0:8)+i%2*2,s.top+4,bottom-4-i%3);
      polygon([[x-4,y-2],[x+1,y-4],[x+5,y-1],[x+4,y+3],[x-2,y+4],[x-4,y+1]],'#c8d5bb');
      line(x-3,y-2,x+1,y-3,'#f3f2d4');r(x+3,y,1,2,'#9db4a6');
    }
    if(total){
      if(id==='highball'&&ice>=2){
        const y=Math.max(s.top+5,top+1);
        polygon([[40,y+1],[45,y-2],[52,y+1],[50,bottom-8],[45,bottom-5],[41,bottom-9]],blend(liquidColor,'#faf4c9',.55));
        line(41,y+1,46,y-1,'#f9f0d4',2);line(41,y+3,43,bottom-12,'#f7e7b7');line(50,y+5,48,bottom-12,'#d5bb8d');
      }
      if(id==='citrus'&&total>=50){
        const yy=bottom-10;oval(47,yy,8,7,'#cf782e');oval(47,yy-1,7,6,'#ffd46a');
        for(let a=0;a<6;a++){const k=a*Math.PI/3;line(47,yy-1,47+Math.cos(k)*5,yy-1+Math.sin(k)*4,'#ffe797')}
      }
      if(id==='plum'&&total>=50){
        oval(43,bottom-8,6,4,'#732849');oval(51,bottom-6,4,3,'#8b3651');r(40,bottom-10,3,1,'#df8295');
      }
      for(let i=0;i<13;i++){
        const y=top+3+(i*17)%Math.max(2,bottom-top-4),sw=curve(y)-5,x=rX+Math.sin(i*3.7)*sw*.86;
        if(id==='plum'){if(i<5)r(x,y,1,1,'#d59d86')}else r(x,y,1,i%3?1:2,blend(liquidColor,'#fff9d7',.6))
      }
    }
    line(s.left+3,s.top+5,rX-curve(s.bottom-6)+3,s.bottom-7,'#f1eed3');line(s.left+6,s.top+7,s.left+7,s.top+13,'#f9f4df');
    if(id==='citrus')for(let i=0;i<3;i++)line(33+i*10,68,33+i*10,76,'#f9d583');
    if(id==='plum')for(let i=-2;i<=2;i++){
      const X=rX+i*9;line(X,61,X-i*1.8,76,blend(liquidColor,'#f7c8b0',.33),2);
    }
    if(id==='highball'){r(36,80,22,3,'#c1aa87');r(38,80,18,1,'#fff1c3')}
    oval(rX,s.top,w,2,s.ink);oval(rX,s.top,w-2,1,s.rim);
    if(!ready)return;
    if(id==='citrus'){
      line(51,38,66,6,'#466d5a',3);line(51,37,66,6,'#e8ecc2');for(let j=0;j<4;j++)r(57+j*2,23-j*4,3,2,'#b95e43');
      oval(28,27,10,10,'#ab672a');oval(28,26,9,9,'#ef9d28');oval(28,26,7,7,'#ffca4c');
      for(let a=0;a<7;a++){const k=a*.898;line(28,26,28+Math.cos(k)*6,26+Math.sin(k)*6,'#fff1aa')}
      polygon([[28,18],[25,10],[17,8],[18,13],[23,17]],'#44815a');
    }else if(id==='plum'){
      line(31,43,69,28,'#9b724f',2);oval(59,32,7,6,'#572b42');oval(57,30,5,4,'#923e5b');r(54,28,3,2,'#e49ba1');
      for(const [x,y] of [[32,41],[38,46],[45,42],[51,47],[65,25]]){r(x-2,y,5,2,'#edab38');r(x,y-2,2,5,'#ffe280');r(x,y,1,1,'#ad6c33')}
    }else if(id==='highball'){
      line(38,27,33,6,'#90a69a');r(32,3,3,5,'#bcc8a9');
      polygon([[51,20],[56,10],[62,7],[70,8],[70,13],[64,13],[61,16],[61,21],[65,24],[69,22],[67,27],[62,29],[56,25],[56,20],[60,14],[56,17],[52,24]],'#e78230');
      line(59,10,68,9,'#ffd06a',2);line(58,20,61,24,'#ffcb6a',2);
    }else{
      line(31,37,69,15,'#5e6c4b',2);oval(59,22,7,6,'#648947');oval(58,20,5,4,'#a6ba65');
      oval(49,28,6,6,'#7c9d48');r(46,24,3,2,'#ccdf87');polygon([[64,19],[62,10],[73,7],[72,14]],'#3f7d5d');
    }
  }
  window.drawMixedDrink=function(canvas,id,prep){
    if(!canvas)return;canvas.width=96;canvas.height=96;
    const g=canvas.getContext('2d');if(!g)return;
    g.imageSmoothingEnabled=false;glass(g,id,recipeFor(id),prep?{ready:true,...prep}:null);
    if(prep?.herb){
      const {polygon,line}=brushes(g),purple=prep.herb==='shiso';
      for(const dir of [-1,1]){polygon([[62,25],[62+dir*3,16],[62+dir*13,10],[62+dir*12,18],[62+dir*5,24]],purple?'#8a496a':'#438566');
        line(62,25,62+dir*10,14,purple?'#d390a2':'#9ec283')}
    }
  };
  const SW=320,SH=150,stations=[29,66,103],coaster={x:217,y:106};
  function bottle(g,x,y,color,index,selected,tilt=0){
    g.save();g.translate(x,y);g.rotate(tilt);
    const {r,oval,polygon}=brushes(g),ink='#535c4c',pale=blend(color,'#f5edc7',.67);
    const shapes=[[[-5,-49],[5,-49],[5,-42],[11,-34],[11,-3],[8,0],[-8,0],[-11,-3],[-11,-34],[-5,-42]],[[-4,-60],[4,-60],[4,-49],[10,-43],[10,-3],[7,0],[-7,0],[-10,-3],[-10,-43],[-4,-49]],[[-5,-43],[5,-43],[5,-38],[12,-31],[12,-2],[9,0],[-9,0],[-12,-2],[-12,-31],[-5,-38]]];
    const sy=[-50,-61,-44][index];polygon(shapes[index],ink);
    r(-4,sy+2,8,10,pale);r(-6,sy,12,4,'#816c4e');r(-5,sy,10,1,'#ceb48a');
    r(-8,sy+19,16,-sy-22,blend(color,ink,.18));r(-7,sy+19,12,-sy-26,color);
    r(-6,sy+21,2,11,pale);r(-8,-24,17,14,selected?'#f9e0a5':'#eaddbb');
    oval(0,-18,4,4,color);r(-1,-20,2,4,ink);
    r(-5,-9,11,2,blend(color,ink,.26));g.restore();
  }
  function drawCounter(a){
    const c=a.canvas;if(!c)return;
    if(c.width!==SW||c.height!==SH){c.width=SW;c.height=SH}
    const g=c.getContext('2d');if(!g)return;g.imageSmoothingEnabled=false;
    const {r,line,oval,polygon}=brushes(g),rec=a.recipe,prep=a.state.bar;
    const stationColors={
      citrus:['#95c5b8','#7da79c','#b6d4bb','#e2bf85','#d2ac75'],
      plum:['#79697d','#66576b','#94818c','#d2a19a','#be8f8c'],
      highball:['#53444d','#433740','#75615b','#b57d54','#9f654a'],
      spritz:['#c0ceaa','#a3b99b','#d4dcb9','#a4b8a0','#94ac96']
    };
    const [wall,grout,light,runner,thread]=stationColors[rec.id]||stationColors.citrus;
    r(0,0,SW,SH,wall);
    if(rec.id==='highball'){
      for(let x=0;x<SW;x+=18){r(x,0,2,60,grout);r(x+3,0,1,60,light)}
      for(let j=0;j<3;j++)polygon([[102+j*16,0],[109+j*16,0],[159+j*16,58],[153+j*16,58]],'#645058');
    }else if(rec.id==='spritz'){
      for(let x=-65;x<SW+62;x+=28){line(x,0,x+61,61,grout);line(x,60,x+61,0,light)}
    }else{
      for(let y=0;y<64;y+=14){r(0,y,SW,1,grout);for(let x=(y%28?0:-16);x<SW;x+=32){r(x,y,1,14,grout);r(x+2,y+1,28,1,light)}}
    }
    r(0,59,SW,5,grout);r(0,63,SW,87,'#bc926d');r(0,64,SW,2,'#d7b38a');
    for(let y=80;y<SH;y+=17){r(0,y,SW,1,'#ab825f');r(0,y+1,SW,1,'#cb9f78')}
    for(let i=0;i<44;i++)r((i*43)%SW,68+i*31%77,3+i%10,1,'#b48a64');
    r(3,21,68,4,'#8b785c');r(7,25,4,6,'#9f8b69');r(61,25,4,6,'#9f8b69');
    for(let i=0;i<3;i++){r(9+i*17,10-i%2*4,11,10+i%2*4,['#a4b597','#bd9a76','#9dafa3'][i]);r(9+i*17,9-i%2*4,11,3,'#756f55');r(12+i*17,14,5,3,'#e9dab6')}
    // A low wooden bottle rack, the liquid ingredients, a woven service mat and a strainer.
    r(7,99,117,7,'#806546');r(9,96,112,4,'#d5b27c');r(9,106,111,4,'#9b784f');
    for(let j=0;j<56;j++){const x=154+j*.13;r(x,74+j,110,1,j%5===0?thread:runner)}
    for(let i=0;i<13;i++)r(161+i*8,129,3,3,thread);
    rec.components.forEach((v,i)=>{
      if(a.drag?.mode==='bottle'&&a.drag.index===i)return;
      bottle(g,stations[i],96,v.color,i,i===a.active);
    });
    const moving=a.drag?.mode==='mix',shaking=moving&&isShake(rec);
    const wobble=moving?clamp((a.drag.x-coaster.x)*.09,-4,4):0;
    const lift=shaking?clamp((a.drag.y-83)*.24,-14,3):0;
    if(!a.glassCanvas){a.glassCanvas=document.createElement('canvas');a.glassCanvas.width=96;a.glassCanvas.height=96}
    const layer=a.glassCanvas.getContext('2d');
    layer.clearRect(0,0,96,96);glass(layer,rec.id,rec,prep);
    if(shaking){
      const cap=brushes(layer);
      cap.polygon([[23,43],[26,37],[35,33],[39,25],[55,25],[60,34],[69,37],[73,42]],'#5c6e66');
      cap.polygon([[26,41],[29,37],[37,34],[40,28],[54,28],[58,35],[68,39],[69,41]],'#acbcaa');
      cap.r(38,23,18,5,'#687c73');cap.r(40,23,12,2,'#d1d8bf');cap.line(31,37,39,34,'#e1e5cd',2);
    }
    g.drawImage(a.glassCanvas,Math.round(153+wobble),Math.round(5+lift),123,123);
    if(shaking){
      line(174+wobble,61+lift,174+wobble,71+lift,'#d8dfc0',2);
      line(252+wobble,78+lift,252+wobble,87+lift,'#ebefce',2);
    }
    if(!prep.ready){
      const garnish={citrus:'#e7a342',plum:'#8c5760',highball:'#c88e49',spritz:'#a3ad61'}[rec.id]||'#a6a969';
      oval(292,113,17,5,'#a39776');oval(291,110,17,5,'#e2ddbc');oval(289,106,7,6,garnish);oval(298,108,5,4,garnish);r(286,102,2,2,'#e8c994');
    }
    if(a.drag?.mode==='bottle'){
      const d=a.drag;const pour=!!a.holding;
      bottle(g,d.x,d.y,rec.components[d.index].color,d.index,true,pour?-.95:-.22);
      if(pour)line(d.x-35,d.y-24,213,75,rec.components[d.index].color,2);
    }else if(a.holding?.kind==='dose'){
      line(233,25,218,64,blend(rec.components[a.active].color,'#fff7d0',.23),3);
      polygon([[224,19],[236,11],[247,18],[239,29],[232,31],[226,27]],'#9caa95');
      line(239,17,252,4,'#687765',2);
    }else if(a.drag?.mode==='mix'&&rec.id!=='plum'){
      line(213,68,218+(a.drag.x-coaster.x)*.2,19,'#788d78',2);
    }
    if(a.hintMix&&performance.now()<a.hintMix){r(228,37,2,5,'#f2e7bb');r(233,40,4,2,'#f2e7bb');r(225,33,1,3,'#f2e7bb')}
  }
  let current=null;
  const totalVolume=b=>Object.values(b.volumes).reduce((sum,n)=>sum+n,0);
  const isShake=r=>r.method==='shake';
  const button=(key,label,cls='',attr='')=>'<button type="button" data-nb="'+key+'" class="'+cls+'" '+attr+'>'+label+'</button>';
  function layout(a){
    const r=a.recipe,shake=isShake(r);
    const ingredients=r.components.map((item,i)=>
      '<button type="button" data-nb="ingredient" data-index="'+i+'" class="nb-ingredient">'+
      '<i style="--tone:'+escape(item.color)+'"></i><span>'+escape(item.name)+'</span>'+
      '<small><b data-volume="'+i+'">0</b> / '+item.ml+' ml</small></button>').join('');
    a.host.innerHTML='<section class="nb-mixer" aria-label="饮品调制台">'+
      '<div class="nb-title"><div><small>'+ (r.alcohol?'含酒精 · 自调酒':'无酒精 · 自调饮品')+'</small><h3>'+escape(r.name)+'</h3></div><div class="nb-total"><strong data-field="total">0</strong> / 120 ml</div></div>'+
      '<div class="nb-body"><div class="nb-work"><div class="nb-scene"><canvas width="320" height="150" aria-label="调饮工作台，左侧为三只原料瓶，右侧为调饮杯。也可使用下方按钮。"></canvas></div>'+
      '<p class="nb-instruction">'+(shake?'拖瓶到杯口上方倒入，再按住杯子上下摇。':'拖瓶到杯口上方倒入，再按住杯子绕圈搅拌。')+'</p>'+
      '<div class="nb-ingredients" aria-label="原料与配方">'+ingredients+'</div>'+
      '<div class="nb-measure">'+button('minus','取出 5 ml','','aria-label="取出所选原料 5 毫升"')+button('dose','按住倒入','nb-dose')+'</div></div>'+
      '<div class="nb-tools"><div class="nb-ticket"><small>配方手记</small><p>'+escape(r.description)+'</p><strong>'+escape(r.note)+'</strong></div>'+
      '<div class="nb-control"><div><b>冰块</b><small>目标 '+r.ice+' 块</small></div><div class="nb-counter">'+button('iceLess','−','','aria-label="取出一块冰"')+'<output data-field="ice">0</output>'+button('iceMore','＋','','aria-label="加入一块冰"')+'</div></div>'+
      '<div class="nb-control"><div><b>'+ (shake?'摇匀':'轻搅')+'</b><small>目标 '+r.mix+(shake?' 次':' 圈')+'</small></div><div class="nb-counter"><output data-field="mix">0</output>'+button('mix',shake?'摇一次':'搅一圈')+'</div></div>'+
      '<div class="nb-foot">'+button('reset','倒空重调','nb-reset')+button('finish','装饰出杯','nb-finish')+'</div>'+
      '<p class="nb-status" aria-live="polite"></p></div></div></section>';
    a.canvas=a.host.querySelector('canvas');
    a.status=a.host.querySelector('.nb-status');
    a.ui={};a.readings={};
    a.host.querySelectorAll('[data-field]').forEach(el=>{a.readings[el.dataset.field]=el});
    a.host.querySelectorAll('[data-nb]').forEach(el=>{if(el.dataset.nb!=='ingredient')a.ui[el.dataset.nb]=el});
    a.ingredients=[...a.host.querySelectorAll('.nb-ingredient')];
  }
  function refresh(a){
    const b=a.state.bar,r=a.recipe,selected=r.components[a.active],total=totalVolume(b),ui=a.ui;
    a.readings.total.textContent=total;a.readings.mix.textContent=b.mix;a.readings.ice.textContent=b.ice;
    for(const [i,el] of a.ingredients.entries()){
      const val=b.volumes[r.components[i].id]||0;
      el.querySelector('b').textContent=val;el.setAttribute('aria-pressed',String(i===a.active));
      el.classList.toggle('nb-matched',val===r.components[i].ml);
      el.disabled=b.ready;
    }
    ui.dose.textContent='按住倒入'+selected.name;
    ui.dose.disabled=b.ready||total>=200;ui.minus.disabled=b.ready||!b.volumes[selected.id];
    ui.iceLess.disabled=b.ready||b.ice===0;ui.iceMore.disabled=b.ready||b.ice===5;
    ui.mix.disabled=b.ready||total===0||b.mix>=12;
    ui.reset.disabled=b.ready||(!total&&!b.ice&&!b.mix);ui.finish.disabled=!total&&!b.ready;
    ui.finish.textContent=b.ready?'已出杯 · 返回灶台':'装饰出杯';
    if(b.ready)a.status.textContent='已放上出餐托盘。';
    drawCounter(a);
  }
  function apply(a,key,value){
    if(current!==a)return false;
    const res=a.game.act(key,value);
    a.state=res.state||a.game.get();
    if(!res.ok){a.status.textContent=res.message||'';return false}
    a.status.textContent='';
    refresh(a);a.onChange?.(a.state);
    return true;
  }
  function pour(a,ml){
    return apply(a,'barPour',{id:a.recipe.components[a.active].id,ml});
  }
  function stopPour(a){
    if(!a.holding)return;
    clearInterval(a.holding.timer);a.holding=null;
  }
  function startPour(a,kind){
    if(a.holding||!pour(a,5))return;
    a.chime?.('pour');
    a.holding={kind,timer:setInterval(()=>{
      if(current!==a||!a.host.isConnected||document.hidden||totalVolume(a.state.bar)>=200||!pour(a,5)){
        stopPour(a);if(current===a)drawCounter(a);
      }
    },130)};
    drawCounter(a);
  }
  function mix(a){
    a.hintMix=performance.now()+250;
    if(apply(a,'barMix'))a.chime?.('season');
  }
  function release(a){
    stopPour(a);
    a.drag=null;
    const target=a.pointerTarget,id=a.pointer;
    a.pointerTarget=null;a.pointer=null;
    if(target?.hasPointerCapture?.(id))target.releasePointerCapture(id);
    if(current===a&&a.canvas)drawCounter(a);
  }
  function point(a,event){
    const bounds=a.canvas.getBoundingClientRect();
    return {x:(event.clientX-bounds.left)*SW/bounds.width,y:(event.clientY-bounds.top)*SH/bounds.height};
  }
  function capture(a,event,el){
    a.pointer=event.pointerId;a.pointerTarget=el;el.setPointerCapture?.(event.pointerId);event.preventDefault();
  }
  function down(a,e){
    if(a.state.bar.ready||a.pointer!=null||e.button!==0)return;
    if(e.target===a.ui.dose){
      capture(a,e,e.target);startPour(a,'dose');return;
    }
    if(e.target!==a.canvas)return;
    const p=point(a,e),i=stations.findIndex(x=>Math.abs(p.x-x)<=18);
    if(i>=0&&p.y>=30&&p.y<=107){
      capture(a,e,a.canvas);a.drag={...p,index:i,mode:'bottle'};a.active=i;refresh(a);
    }else if(p.x>165&&p.x<267&&p.y>14&&p.y<125&&totalVolume(a.state.bar)){
      capture(a,e,a.canvas);
      a.drag={...p,mode:'mix',angle:Math.atan2(p.y-75,p.x-214),arc:0,anchor:p.y,up:false};
      drawCounter(a);
    }
  }
  function move(a,e){
    if(a.pointer!==e.pointerId||!a.drag)return;
    const d=a.drag,p=point(a,e);
    d.x=p.x;d.y=p.y;
    if(d.mode==='bottle'){
      if(p.x>=179&&p.x<=257&&p.y<100&&p.y>=0){startPour(a,'bottle')}else stopPour(a);
    }else if(isShake(a.recipe)){
      if(!d.up){
        d.anchor=Math.max(d.anchor,p.y);
        if(d.anchor-p.y>=14){d.up=true;d.anchor=p.y}
      }else{
        d.anchor=Math.min(d.anchor,p.y);
        if(p.y-d.anchor>=14){d.up=false;d.anchor=p.y;mix(a)}
      }
    }else{
      const next=Math.atan2(p.y-75,p.x-214);
      if(Math.hypot(p.x-214,p.y-75)>=7){
        const delta=next-d.angle;
        d.arc+=Math.atan2(Math.sin(delta),Math.cos(delta));
        if(Math.abs(d.arc)>=Math.PI*1.90){d.arc-=Math.sign(d.arc)*Math.PI*2;mix(a)}
      }
      d.angle=next;
    }
    drawCounter(a);
  }
  function click(a,e){
    const el=e.target.closest?.('[data-nb]');
    if(!el||el.disabled||!a.host.contains(el))return;
    const key=el.dataset.nb,b=a.game.get().bar;
    switch(key){
      case 'ingredient':
        a.active=Number(el.dataset.index);a.status.textContent='';refresh(a);break;
      case 'dose':
        if(e.detail===0&&pour(a,5))a.chime?.('pour');
        break;
      case 'minus':pour(a,-5);break;
      case 'iceLess':
      case 'iceMore':
        if(apply(a,'barIce',b.ice+(key==='iceMore'?1:-1)))a.chime?.('drop');
        break;
      case 'mix':mix(a);break;
      case 'reset':
        release(a);
        if(apply(a,'barReset'))a.status.textContent='杯子已清空，可以重新调制。';
        break;
      case 'finish':
        release(a);
        if(!b.ready&&!apply(a,'barFinish'))return;
        a.chime?.('scoop');a.onDone?.(a.game.get());break;
    }
  }
  function unmount(){
    const a=current;if(!a)return;
    current=null;a.controller.abort();release(a);
    a.host.replaceChildren();
  }
  function mount(options){
    unmount();
    const a={...options,state:options.game.get(),controller:new AbortController(),active:0,drag:null,holding:null,pointer:null};
    current=a;a.recipe=a.state.order?.drink;
    if(!a.recipe||!a.state.bar){
      a.host.textContent='这张小票没有点饮品。';return;
    }
    layout(a);refresh(a);
    const listen=(node,event,fn)=>node.addEventListener(event,fn,{signal:a.controller.signal});
    listen(a.host,'click',e=>click(a,e));
    listen(a.host,'pointerdown',e=>down(a,e));
    listen(a.host,'pointermove',e=>move(a,e));
    for(const name of ['pointerup','pointercancel','lostpointercapture']){
      listen(a.host,name,e=>{if(a.pointer===e.pointerId)release(a)});
    }
    listen(window,'blur',()=>release(a));
    listen(window,'pagehide',()=>release(a));
    listen(document,'visibilitychange',()=>{if(document.hidden)release(a)});
    return a;
  }
  window.NoodleBar={mount,unmount,drawMixedDrink:window.drawMixedDrink};
})();
