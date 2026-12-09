(() => {
  const shapes={
    boat:['2,13 6,18 17,18 22,12 17,14 5,14 2,13','7,13 8,8 11,6 15,7 17,12','3,20 7,21 12,20 17,21 21,20'],
    vase:['8,3 16,3 16,5 14,6 14,9 16,11 19,14 19,17 17,20 15,21 9,21 7,20 5,17 5,14 8,11 10,9 10,6 8,5 8,3','7,15 10,16 13,15 17,16'],
    key:['13,4 17,3 21,6 21,10 18,13 14,13 6,21 3,21 3,18 5,16 7,16 7,14 11,10 11,7 13,4','16,7 17,6 18,7 17,8 16,7'],
    store:['3,10 4,5 20,5 21,10 20,12 17,12 15,10 13,12 10,12 8,10 6,12 4,12 3,10','5,13 5,20 19,20 19,13','9,20 9,15 14,15 14,20'],
    hammer:['4,19 13,10 16,13 7,22 4,19','10,6 14,2 17,2 21,6 19,8 17,7 15,10 12,9 10,6'],
    book:['3,4 9,4 12,6 15,4 21,4 21,19 15,19 12,21 9,19 3,19 3,4','12,6 12,20'],
    mute:['3,9 7,9 12,5 12,19 7,15 3,15 3,9','16,9 21,15','21,9 16,15'],
    sound:['3,9 7,9 12,5 12,19 7,15 3,15 3,9','15,8 17,10 17,14 15,16','18,5 21,9 21,15 18,19'],
    help:['9,9 9,8 11,6 14,6 16,8 16,10 12,13 12,14','12,17 12,17.4'],
    sun:['12,1 12,3','12,21 12,23','1,12 3,12','21,12 23,12','4,4 6,6','18,18 20,20','4,20 6,18','18,6 20,4'],
    cloud:['4,16 2,14 2,11 4,9 7,9 9,5 13,4 16,6 17,9 20,9 22,12 21,15 19,16 4,16'],
    rain:['3,14 2,12 3,9 6,8 8,8 10,5 14,5 17,8 19,8 22,11 21,14 3,14','7,17 5,20','13,17 11,20','19,17 17,20'],
    pin:['12,22 5,13 4,9 5,6 8,3 12,2 16,3 19,6 20,10 18,14 12,22'],
    guest:['12,3 15,4 16,7 15,10 12,11 9,10 8,7 9,4 12,3','3,21 4,17 7,14 17,14 20,17 21,21 3,21'],
    arrow:['4,12 19,12','14,6 20,12 14,18'],save:['3,3 17,3 21,7 21,21 3,21 3,3','7,3 7,9 16,9 16,3','7,21 7,14 17,14 17,21'],
    pot:['3,11 21,11 18,18 15,20 9,20 6,18 3,11','8,8 7,6 9,3','13,8 12,6 14,3','17,8 18,5'],
    check:['3,12 9,18 21,5'],leaf:['4,20 6,11 10,7 20,4 18,14 14,18 8,18','5,20 14,11']
  };
  function drawIcon(el,name){
    const c=el.tagName==='CANVAS'?el:document.createElement('canvas');
    if(c!==el)el.replaceChildren(c);
    if(name==='brand'){
      c.width=c.height=40;const g=c.getContext('2d');
      const sq=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
      sq(5,3,29,33,'#ebead5');sq(2,7,35,24,'#ebead5');sq(5,14,30,5,'#3d583e');sq(7,19,26,5,'#3d583e');sq(10,24,20,4,'#3d583e');sq(14,28,12,3,'#3d583e');sq(13,31,14,2,'#334a37');
      sq(7,14,26,2,'#d79445');sq(10,16,19,2,'#f6df9b');sq(11,20,5,2,'#a7b687');sq(15,23,5,2,'#d0d2a2');
      for(let i=0;i<8;i++){sq(22+i,14-i,2,2,'#885f3e');sq(25+i,14-i,2,2,'#885f3e')}
      for(const [x,y] of [[11,7],[16,5]]){sq(x,y+3,2,3,'#6d8263');sq(x+2,y,2,3,'#6d8263')}return;
    }
    c.width=c.height=48;const g=c.getContext('2d');g.scale(2,2);g.strokeStyle=getComputedStyle(el).color;g.lineWidth=1.8;g.lineJoin='round';g.lineCap='round';
    const circle=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()};
    if(name==='help')circle(12,12,9.6);if(name==='sun')circle(12,12,4.7);if(name==='pin')circle(12,9,2.7);
    for(const p of shapes[name]||[]){g.beginPath();p.split(' ').forEach((v,i)=>{let [x,y]=v.split(',').map(Number);i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}
  }
  window.paintAssets=(root=document)=>{
    root.querySelectorAll('[data-icon]').forEach(el=>drawIcon(el,el.dataset.icon));
    root.querySelectorAll('canvas[data-sprite]').forEach(el=>window.drawSprite(el,el.dataset.sprite))
  };
  // Filled scan lines keep the still lifes crisp when the low-resolution canvas is enlarged.
  function brushes(g){
    const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
    function oval(x,y,rx,ry,col){
      if(rx<1||ry<1)return;
      for(let j=-Math.floor(ry);j<=ry;j++){
        const span=Math.round(rx*Math.sqrt(1-j*j/(ry*ry)));
        rect(x-span,y+j,span*2+1,1,col);
      }
    }
    function line(x,y,X,Y,w,col){
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
      for(let i=0;i<=n;i++)rect(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,col);
    }
    function poly(points,col){
      const lo=Math.min(...points.map(p=>p[1])),hi=Math.max(...points.map(p=>p[1]));
      for(let j=Math.ceil(lo);j<hi;j++){
        const cuts=[];
        points.forEach(([x,y],i)=>{
          const [X,Y]=points[(i+1)%points.length];
          if((y>j+.5)!==(Y>j+.5))cuts.push(x+(j+.5-y)*(X-x)/(Y-y));
        });
        cuts.sort((a,b)=>a-b);
        for(let i=0;i+1<cuts.length;i+=2)rect(Math.ceil(cuts[i]),j,Math.ceil(cuts[i+1])-Math.ceil(cuts[i]),1,col);
      }
    }
    return {rect,oval,line,poly};
  }
  window.NoodleArtBrushes=brushes;
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
  function mix(a,b,t){
    const rgb=c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16));
    const B=rgb(b);return 'rgb('+rgb(a).map((c,i)=>Math.round(c+(B[i]-c)*clamp(t,0,1))).join(',')+')';
  }
  // The side profile and rim are separate for porcelain, stoneware, lacquer and the octagonal dish.
  const vessels={
    tomato:{cx:122,cy:43,rx:72,ry:25,depth:52,foot:23,power:1.55,body:'#fff1cc',shade:'#d3b398',low:'#ab8071',edge:'#744c43',rim:'#a9443c',well:'#ffffd8'},
    mushroom:{cx:137,cy:47,rx:77,ry:26,depth:51,foot:33,power:2.7,body:'#8eb9a3',shade:'#598979',low:'#365e50',edge:'#293e37',rim:'#3c6255',well:'#c7d9a6'},
    pork:{cx:127,cy:47,rx:85,ry:25,depth:44,foot:26,power:1.2,body:'#523436',shade:'#37262f',low:'#2b2029',edge:'#301d27',rim:'#ab4436',well:'#e7ac72'},
    tofu:{cx:133,cy:51,rx:86,ry:31,depth:37,foot:41,power:1,body:'#f0e3be',shade:'#b6cbc6',low:'#809b9a',edge:'#41586a',rim:'#396e92',well:'#f7edd2'},
    plain:{cx:135,cy:43,rx:71,ry:25,depth:53,foot:25,power:1.65,body:'#b8cbb3',shade:'#91a991',low:'#69856e',edge:'#455b4d',rim:'#6f8c72',well:'#eef2d5'}
  };
  function leaves(b,x,y,flip=1,scale=1){
    const pt=(u,v)=>[x+u*scale*flip,y+v*scale];
    b.poly([pt(-2,1),pt(0,-8),pt(6,-15),pt(18,-17),pt(17,-8),pt(10,-2),pt(3,2)],'#214c43');
    b.poly([pt(0,0),pt(2,-7),pt(8,-13),pt(15,-14),pt(10,-7),pt(4,-2)],'#548861');
    const a=pt(-2,3),z=pt(13,-12);b.line(...a,...z,1,'#8bb372');
  }
  function star(b,x,y,r){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,side=a+.26;
      b.poly([[x,y],[x+Math.cos(side)*r*.6,y+Math.sin(side)*r*.6],[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a-.30)*r*.56,y+Math.sin(a-.30)*r*.56]],'#6c342e');
      b.line(x,y,x+Math.cos(a)*r*.72,y+Math.sin(a)*r*.72,1,'#bc7150');
    }
    b.oval(x,y,2,2,'#553431');
  }
  function counter(b,id){
    const {rect:r,oval:o,line:l,poly:p}=b;
    if(id==='tomato'){
      r(0,0,270,118,'#edd4ab');
      for(let x=-20;x<270;x+=26)r(x,0,12,118,'#e1a991');
      for(let y=-8;y<118;y+=26){r(0,y,270,12,'#dfa58b');for(let x=-20;x<270;x+=26)r(x,y,12,12,'#cd8a79')}
      p([[56,13],[200,4],[217,94],[72,111]],'#f7deaf');
      for(let i=0;i<9;i++)l(61+i*16,18-i,72+i*16,103-i,1,'#ecd1a1');
      l(39,-2,15,29,2,'#637249');leaves(b,29,13,1,.8);leaves(b,28,13,-1,.7);
      o(33,21,10,9,'#ad5147');o(32,19,9,8,'#d96950');o(30,16,3,2,'#f49769');l(30,9,33,13,2,'#578052');
    }else if(id==='mushroom'){
      r(0,0,270,118,'#375c57');
      for(let j=0;j<5;j++){r(0,j*25+7,270,1,'#2e514d');r(0,j*25+9,270,1,'#456b61')}
      for(let i=0;i<53;i++)r((i*73)%270,(i*51)%118,4+i%16,1,'#40645c');
      p([[46,35],[210,9],[233,83],[70,112]],'#b5a976');
      for(let i=0;i<35;i++){const x=46+i*4.7;l(x,35-i*.74,x+23,110-i*.82,2,i%4===0?'#8c8e61':'#cabc82')}
      for(const [x,y,sz] of [[12,27,1.3],[31,21,1],[228,117,1.5],[247,114,1]])leaves(b,x,y,1,sz);
      l(27,94,5,109,3,'#c4ab77');
    }else if(id==='pork'){
      r(0,0,270,118,'#703f42');
      for(let j=0;j<7;j++){r(0,j*19,270,1,'#61383d');r(0,j*19+2,270,1,'#814c49')}
      p([[47,-10],[119,-12],[224,119],[151,119]],'#a44b42');
      for(let j=0;j<4;j++)l(51+j*19,-10,161+j*19,119,1,'#c37453');
      for(const [x,y,r] of [[24,30,9],[32,40,5],[228,15,7],[242,102,8]])star(b,x,y,r);
      l(11,98,40,76,5,'#492c2a');l(12,97,39,76,2,'#b16f4d');l(17,102,43,81,3,'#ba7655');
    }else if(id==='tofu'){
      r(0,0,270,118,'#afd0cf');
      for(let y=-12;y<118;y+=27){r(0,y,270,2,'#e1e1c8');for(let x=y%2?-22:4;x<270;x+=43)r(x,y,2,27,'#d9dfca')}
      p([[77,6],[209,27],[193,112],[57,92]],'#d8bb7f');
      for(let i=0;i<29;i++)l(78+i*4.5,7+i*.72,59+i*4.5,90+i*.7,1,'#b79e69');
      for(const [x,y] of [[28,23],[32,32],[225,98]]){p([[x-9,y],[x-7,y-5],[x,y-8],[x+7,y-7],[x+10,y-2],[x+6,y+1],[x+2,y-4],[x-3,y-4],[x-5,y+2]],'#528350')}
    }else{
      r(0,0,270,118,'#c3a078');for(let y=5;y<118;y+=24){r(0,y,270,1,'#af8965');r(0,y+1,270,1,'#dbc097')}
    }
  }
  function vessel(b,id,s){
    const {cx:x,cy:y,rx,ry,depth,foot}=s;
    const profile=(yy,xx,rr,hh,col)=>{
      if(id!=='tofu'){b.oval(xx,yy,rr,hh,col);return}
      b.poly([[-.66,-1],[.60,-1],[1,-.40],[1,.32],[.60,1],[-.62,1],[-1,.32],[-1,-.38]].map(([dx,dy])=>[xx+dx*rr,yy+dy*hh]),col);
    };
    b.oval(x+3,y+depth+6,rx*.71,7,id==='mushroom'?'#656e52':id==='pork'?'#552f35':'#ac9978');
    b.oval(x,y+depth,foot,5,s.edge);b.oval(x,y+depth-1,foot-1,3,s.low);
    for(let i=0;i<depth;i++){
      const t=i/depth,w=rx-(rx-foot)*t**s.power;
      b.rect(x-w,y+i,w*2,1,s.edge);
      b.rect(x-w+2,y+i,w*2-4,1,t>.87?s.low:t>.63?s.shade:s.body);
      b.rect(x+w*.56,y+i,w*.42-1,1,t>.70?s.low:s.shade);
    }
    // Individual glaze motifs follow the curved face.
    if(id==='tomato')for(const [u,v] of [[-39,26],[-13,34],[14,35],[37,28]]){
      const X=x+u,Y=y+v;
      for(let k=0;k<5;k++){const a=k*1.256-1.57;b.oval(X+Math.cos(a)*4,Y+Math.sin(a)*3,2,2,'#ad4940')}
      b.oval(X,Y,2,1,'#e7ac48');b.line(X+4,Y+2,X+8,Y,1,'#71845d');
    }
    if(id==='mushroom')for(let i=-4;i<=4;i++){
      const X=x+i*14,Y=y+27-i*i*.45;b.line(X,Y,X-i*2,Y+11-i*i*.18,2,'#5f8d7a');b.line(X+2,Y+2,X+1-i*2,Y+9-i*i*.18,1,'#b6c8a5');
    }
    if(id==='pork')for(let i=-4;i<=4;i++){
      const X=x+i*14,Y=y+29-Math.abs(i)*1.5;b.line(X-4,Y,X,Y-2,1,'#da9a5e');b.line(X,Y-2,X+4,Y,1,'#da9a5e');
    }
    profile(y,x,rx+2,ry+2,s.edge);profile(y-1,x,rx,ry,s.rim);
    profile(y-1,x,rx-3,ry-2,s.well);profile(y,x,rx-9,ry-6,s.rim);
    if(id==='tofu')for(let i=-3;i<=3;i++){const X=x+i*13;b.rect(X,y+ry-3,6,2,'#326993');b.rect(X+2,y+ry-6,2,3,'#6499aa')}
  }
  function tomato(b,x,y,flip){
    const at=(dx,dy)=>[x+dx*flip,y+dy];
    const shape=(v,col)=>b.poly(v.map(([u,w])=>at(u,w)),col);
    shape([[-16,-7],[-9,-12],[10,-6],[17,1],[12,8],[3,11],[-6,10],[-14,5],[-17,0]],'#983c37');
    shape([[-14,-7],[-9,-11],[10,-6],[16,0],[10,6],[0,8],[-9,6],[-14,1]],'#ef6343');
    shape([[-11,-6],[-8,-8],[10,-4],[13,0],[4,4],[-6,3]],'#ff9963');
    shape([[-8,-5],[-3,-3],[-6,1],[-9,0]],'#cf4338');
    shape([[0,-3],[6,-2],[3,2],[-1,2]],'#d44e37');b.oval(...at(-6,-3),1,1,'#ffe78e');b.oval(...at(3,-1),1,1,'#ffdf80');
    b.line(...at(-13,1),...at(-7,5),1,'#ffae69');
  }
  function eggFold(b,x,y){
    b.poly([[x-13,y],[x-9,y-6],[x-4,y-6],[x-1,y-10],[x+5,y-9],[x+9,y-5],[x+15,y-4],[x+13,y+3],[x+5,y+7],[x-6,y+7],[x-10,y+4]],'#bb782e');
    b.oval(x-4,y,9,5,'#efb542');b.oval(x+3,y-4,7,5,'#f8c64c');b.oval(x+8,y-1,6,4,'#efae36');
    b.line(x-9,y-1,x-3,y-4,2,'#ffe28b');b.line(x,y-7,x+4,y-7,2,'#ffeaa1');
  }
  function cap(b,x,y,size){
    b.oval(x,y+size*.5,size*.37,6,'#ac8962');b.oval(x-1,y+size*.45,size*.29,5,'#e5c996');
    b.oval(x,y,size,size*.62,'#513c35');b.oval(x-1,y-2,size-1,size*.55,'#83533b');b.oval(x-3,y-4,size*.65,size*.33,'#a5724c');
    // Flower score on the shiitake cap and a pale gill edge.
    b.line(x-size*.48,y-6,x+size*.38,y,2,'#f9db9e');b.line(x-size*.24,y+1,x+size*.28,y-8,2,'#edc789');
    b.line(x-size*.55,y+size*.37,x+size*.18,y+size*.49,1,'#dfb47b');
  }
  function tofu(b,x,y,dx,dy){
    const w=11,h=6;
    b.poly([[x,y],[x+dx,y+dy],[x+dx+w,y+dy+3],[x+dx+w,y+dy+h+3],[x+w,y+h+4],[x,y+h]],'#97582f');
    b.poly([[x,y],[x+dx,y+dy],[x+dx+w,y+dy+3],[x+w,y+4]],'#efd289');
    b.line(x+1,y+1,x+dx,y+dy+1,2,'#ffe0a3');b.line(x+w,y+4,x+dx+w,y+dy+3,2,'#cd9250');
    b.rect(x+dx*.53+6,y+dy*.55+1,3,1,'#ba7b3d');
  }
  function pepper(b,x,y,flip){
    const v=(u,w)=>[x+u*flip,y+w];
    b.poly([[-12,4],[-10,-1],[-5,-6],[0,-7],[6,-4],[12,-3],[16,-6],[15,-2],[10,1],[5,0],[1,-2],[-3,-2],[-7,2],[-7,5]].map(([u,w])=>v(u,w)),'#296a46');
    b.line(...v(-9,0),...v(-4,-5),2,'#8fb956');b.line(...v(-3,-5),...v(3,-3),2,'#7ca84b');
  }
  function heap(b,id,x,y){
    if(id==='tomato'){
      tomato(b,x-19,y-7,-1);eggFold(b,x+5,y-7);tomato(b,x+20,y-2,1);eggFold(b,x-29,y+6);
      tomato(b,x-4,y+6,1);eggFold(b,x+21,y+7);
    }else if(id==='mushroom'){
      for(const [u,v,f,z] of [[-38,7,-1,1],[-24,-1,-1,1.25],[4,-5,1,1],[19,0,1,1.4],[31,10,1,1.30]]){
        leaves(b,x+u,y+v,f,z);b.line(x+u-5*f,y+v+5,x+u+3*f,y+v-3,3,'#b7c87b');
      }
      cap(b,x-12,y-7,14);cap(b,x+11,y+2,13);cap(b,x-26,y+6,11);
    }else if(id==='pork'){
      for(let i=0;i<17;i++){
        const X=x-41+(i*17)%48,Y=y-13+Math.floor(i/3)*4+(i%3),dir=i%4===0?-1:1;
        const dx=24+i%11,dy=-4+(i%4)*3,pt=(u,v)=>[X+u,Y+v*dir];
        b.poly([[-2,0],[5,-4],[13,-5],[dx-4,dy-3],[dx+4,dy-5],[dx+7,dy-2],[dx+1,dy+2],[dx-5,dy+3],[13,0],[6,1],[1,4]].map(([u,v])=>pt(u,v)),'#73372b');
        b.line(...pt(2,0),...pt(10,-3),3,i%2?'#b55a37':'#cf7545');b.line(...pt(10,-3),...pt(dx-2,dy),3,i%2?'#b6653a':'#a95231');
        b.line(...pt(10,-3),...pt(16,-2),1,'#f3b774');b.rect(X+21,Y,2,1,'#e4bb83');
      }
      for(const [u,v] of [[-24,0],[-2,-5],[9,10]]){b.line(x+u,y+v,x+u+17,y+v-6,2,'#dfcc8c');b.line(x+u+2,y+v+1,x+u+20,y+v-4,1,'#70934e')}
    }else if(id==='tofu'){
      for(const [u,v,dx,dy] of [[-39,-6,21,-9],[-14,-7,24,-9],[7,-3,23,-7],[-28,0,22,-10],[-3,5,22,-9],[-28,8,21,-9],[13,8,20,-10]])tofu(b,x+u,y+v,dx,dy);
      for(const [u,v,f] of [[-25,-6,1],[12,-8,-1],[-11,6,-1],[27,4,1]])pepper(b,x+u,y+v,f);
    }
  }
  window.drawPlatedBowl=function(canvas,recipe={}){
    canvas.width=270;canvas.height=118;
    const g=canvas.getContext('2d'),b=brushes(g),id=vessels[recipe.topping]?recipe.topping:'plain';
    const glaze=window.AlleyLife?.glazes[recipe.glaze],s=glaze?{...vessels[id],...glaze}:vessels[id];
    const {cx,cy,rx,ry}=s,{thickness=3,oil=3,stock=50,cuts=[],softness=1}=recipe;
    counter(b,id);
    // The utensils and rests are arranged differently at each place setting.
    if(id==='tofu'){b.oval(227,31,14,7,'#43748a');b.oval(225,29,13,6,'#d7e7d5');b.line(232,26,249,12,4,'#3d718a')}
    else if(id==='mushroom'){b.line(8,68,29,103,3,'#9f7957');b.line(14,67,35,101,2,'#d4b681')}
    else{const X=id==='pork'?210:208;b.line(X+3,10,X+25,89,3,'#624139');b.line(X+10,8,X+31,86,3,'#755242');b.line(X+4,10,X+8,25,1,'#e6bd88');b.line(X+11,9,X+15,23,1,'#ebc68e')}
    if(recipe.ceramic&&window.ClayArt){
      const opts={x:0,base:0,scale:1,fired:true,lipRatio:.30};
      const geo=window.ClayArt.geometry(recipe.ceramic,opts),sx=Math.min(1.35,94/Math.max(...geo.radii)),sy=Math.min(.95,65/geo.height);
      b.oval(cx+3,cy+geo.height*sy+4,Math.max(...geo.radii)*sx*.67,5,'#8e7e65');
      g.save();g.translate(cx,cy);g.scale(sx,sy);g.translate(-geo.cx,-geo.wellY);
      window.ClayArt.draw(g,recipe.ceramic,opts);g.restore();
      g.save();g.translate(cx,cy);g.scale(geo.wellRX*sx/(rx-11),geo.wellRY*sy/(ry-5));g.translate(-cx,-cy);
    }else vessel(b,id,s);
    const rich=clamp((recipe.dish==='scallion'?.36:0)+stock/130,0,1);
    b.oval(cx,cy,rx-13,ry-7,mix('#f9d58c','#9a6137',rich));
    const thicknessPx=clamp(Math.round(thickness*.8),1,5),amount=clamp(25-thicknessPx*2,12,23);
    for(let i=0;i<amount;i++){
      const yy=cy-(ry-10)+i*(ry-10)*2/amount;
      const span=(rx-17)*Math.sqrt(Math.max(.16,1-((yy-cy)/(ry-7))**2));
      const thick=cuts.length?clamp(Math.round(cuts[i%cuts.length]*.8),1,5):thicknessPx;
      const sc=i%4===0?'#e6b567':'#eed087';
      for(let j=-span;j<span;j++){
        const yy2=yy+Math.sin(j/(7+softness)+i*1.7)*(2+clamp(softness,0,2))+Math.sin(j/3+i)*.5;
        b.rect(cx+j,yy2,1,thick+1,'#ab7848');b.rect(cx+j,yy2,1,thick,sc);
      }
    }
    for(let i=0;i<3+oil*2.5;i++){const a=i*2.399;const radius=.6+.34*Math.sin(i*3.34);b.rect(cx+Math.cos(a)*(rx-19)*radius,cy+Math.sin(a)*(ry-9)*radius,2,1,'#eba945')}
    heap(b,id,cx-4,cy-1);
    for(let i=0;i<(id==='plain'?19:6);i++)b.rect(cx-28+(i*13)%57,cy-10+(i*7)%22,3,2,i%2?'#527044':'#96a94e');
    if(recipe.egg){b.oval(cx+rx*.53,cy-1,12,7,'#b58751');b.oval(cx+rx*.53,cy-2,11,7,'#fff0c1');b.oval(cx+rx*.54,cy-3,5,4,'#e6a735')}
    if(recipe.herb==='scallion'){
      for(let i=0;i<16;i++){const x=cx-27+i*11%54,y=cy-9+i*7%18;b.oval(x,y,3,2,'#44744c');b.oval(x,y,1,1,'#bad17d')}
    }else if(recipe.herb==='shiso'){
      for(const d of [-1,1]){const x=cx+15;b.poly([[x,cy],[x+6*d,cy-9],[x+11*d,cy-10],[x+17*d,cy-14],[x+14*d,cy-5],[x+6*d,cy+2]],'#813e61');b.line(x,cy,x+14*d,cy-10,1,'#cd8a99')}
    }
    for(let i=0;i<2;i++){const X=cx-12+i*35,Y=cy-ry-6+i*2;b.line(X,Y+4,X-2,Y+1,1,'#e8dec6');b.line(X-2,Y+1,X,Y-3,1,'#e8dec6')}
    if(recipe.ceramic&&window.ClayArt)g.restore();
  };
})();
