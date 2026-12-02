/* The view is painted on a small grid, like a side-scrolling town map. */
(() => {
  'use strict';
  const W = 560, H = 294;
  const ink = '#45413a', timber = '#654637', wood = '#956446', honey = '#c08a58';
  const cream = '#ffe9bd', stone = '#c7ae86', tileDark = '#794b43';
  window.drawShop = function drawShop(canvas, state = {}) {
    if (!canvas) return;
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    const owned = new Set(state.upgrades || []);
    const art=window.EstateArt;
    const modern=!!(state.estate&&art&&window.ShopEstate);
    const layout=modern?window.ShopEstate.layout(state):[];
    const installed=id=>layout.find(item=>item.id===id);
    if(state.view==='home'&&art){art.room(g,state,layout);return}
    const mood=window.StreetLife.describe(state),leaf=mood.leaf;
    const evening=mood.time==='night',rain=mood.wet;
    const day = Number(state.day) || 1;
    let seed = 30217;
    function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    function r(x, y, w, h, c) {
      if (w > 0 && h > 0) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    }
    function p(points, c) {
      let lo = Math.floor(Math.min(...points.map(pt => pt[1])));
      const hi = Math.ceil(Math.max(...points.map(pt => pt[1])));
      for (; lo < hi; lo++) {
        const hits = [], y = lo + 0.5;
        for (let i = 0; i < points.length; i++) {
          const [x1,y1] = points[i], [x2,y2] = points[(i + 1) % points.length];
          if ((y1 <= y && y < y2) || (y2 <= y && y < y1)) hits.push(x1+(y-y1)*(x2-x1)/(y2-y1));
        }
        hits.sort((a,b) => a-b);
        for (let n=0;n<hits.length;n+=2) r(Math.ceil(hits[n]),lo,Math.ceil(hits[n+1])-Math.ceil(hits[n]),1,c);
      }
    }
    function l(x1,y1,x2,y2,c,w=1) {
      const d=Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1)));
      if (!d) {r(x1,y1,w,w,c);return;}
      for(let i=0;i<=d;i++) r(x1+(x2-x1)*i/d,y1+(y2-y1)*i/d,w,w,c);
    }
    function ellipse(x,y,rx,ry,c) {
      for(let j=-ry;j<=ry;j++) { const dx=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));r(x-dx,y+j,dx*2+1,1,c); }
    }
    function label(txt,x,y,size,c,align='center') {
      g.save();g.textAlign=align;g.textBaseline='top';g.fillStyle=c;
      g.font='bold '+size+'px "STKaiti","KaiTi","Noto Serif CJK SC","Microsoft YaHei",serif';
      g.fillText(txt,x,y);g.restore();
    }
    function canopy(x,y,rx,ry,colors=leaf) {
      const blobs=Math.round(rx*ry/45);
      for(let j=0;j<blobs;j++) {
        const a=rand()*Math.PI*2, rad=Math.sqrt(rand()), dx=Math.cos(a)*rx*rad, dy=Math.sin(a)*ry*rad;
        const size=3+Math.round(rand()*4);
        const tone=Math.max(0,Math.min(colors.length-1,Math.floor(((1-dy/ry)*0.4+rand()*0.33)*colors.length)));
        r(x+dx-size+1,y+dy-size,size*2-2,size*2,colors[tone]);r(x+dx-size-1,y+dy-size+2,size*2+2,size*2-4,colors[tone]);
        if(rand()>.6)r(x+dx-2,y+dy-size,3,2,colors[Math.min(colors.length-1,tone+1)]);
      }
    }
    function pot(x,y,s=1,flowers=false,body='#bb7452') {
      const z=(a,b,w,h,c)=>r(x+a*s,y+b*s,w*s,h*s,c);
      const line=(a,b,c,d,e)=>l(x+a*s,y+b*s,x+c*s,y+d*s,e,Math.max(1,s));
      for (const [a,b,c,d] of [[0,0,-7,-10],[0,-1,4,-15],[0,-1,8,-8],[-1,-1,-3,-15],[2,-2,10,-12]]) {
        line(a,b,c,d,leaf[0]);z(c-2,d-2,4,3,leaf[2]);z(c-1,d-3,3,2,leaf[3]);if(flowers)z(c-1,d-4,2,2,'#f7bf7e');
      }
      z(-6,0,13,3,timber);z(-5,3,11,5,body);z(-4,8,9,2,timber);z(-5,1,11,1,'#dd9d6d');z(-3,4,2,3,'#d89b72');
    }
    function bushPot(x,y,s=1) {
      r(x-7*s,y,14*s,8*s,timber);r(x-6*s,y+1*s,12*s,6*s,'#b17752');
      r(x-8*s,y-2*s,16*s,3*s,'#d09869');l(x,y,x+1*s,y-18*s,timber,2*s);
      canopy(x,y-14*s,8*s,7*s);
    }
    function lantern(x,y,s=1) {
      const z=(a,b,w,h,c)=>r(x+a*s,y+b*s,w*s,h*s,c);
      z(0,-5,1,5,ink);z(-3,0,7,2,'#644633');z(-4,2,9,2,'#bc643e');z(-6,4,13,6,'#9e493b');
      z(-5,3,11,8,'#cf6246');z(-3,3,6,9,'#ea8156');z(-2,4,3,6,'#ffab72');
      z(-5,6,11,1,'#da7652');z(-4,10,9,2,'#b3573c');z(-3,12,7,2,'#704630');z(0,14,1,3,'#e8a354');z(-1,17,3,3,'#ba573e');
    }
    function bowl(x,y,s=1) {
      r(x-5*s,y,10*s,2*s,'#ecdbb0');r(x-4*s,y+2*s,8*s,2*s,'#9ab3a2');r(x-2*s,y+4*s,4*s,s,'#e9d7ad');r(x-4*s,y,8*s,s,'#d6a569');r(x-1*s,y-1*s,2*s,s,'#79925b');
    }
    function steam(x,y) {
      const a=evening?'#eac6a7':'#f4e4c4';
      for(const [dx,dy,w,h] of [[0,0,2,3],[2,-3,1,3],[1,-6,2,3],[0,-9,1,3],[2,-12,1,2]])r(x+dx,y+dy,w,h,a);
    }
    window.StreetLife.sky(g,state);
    // Neighboring facades and the narrow lane receding on the right.
    r(-6,85,108,140,'#bfc7b1');r(0,98,97,10,'#9eaf9b');
    r(1,91,92,3,'#e2dfb8');r(4,109,6,118,'#89a08c');
    for(let i=0;i<4;i++){r(i*26-2,116,17,31,'#837e6a');r(i*26,118,13,26,'#b2b79e');r(i*26+6,118,2,26,'#8c8c70');r(i*26,132,13,2,'#928c74');}
    p([[-9,90],[8,72],[78,65],[101,84],[98,91]],'#747c71');
    for(let i=-7;i<98;i+=7)l(i,89,i+10,73,'#969785',2);
    p([[-8,90],[101,84],[98,92],[-8,100]],'#666e62');
    r(7,162,63,60,'#8b826b');r(9,165,59,54,'#a6a38b');
    for(let i=12;i<67;i+=6)r(i,165,1,54,'#94957e');
    r(1,156,80,7,'#7f7c65');r(1,155,81,2,'#b1a68a');
    r(38,105,19,4,'#8b795f');r(39,105,16,1,'#ba9f75');
    r(69,125,9,26,'#957760');r(70,126,7,24,'#b98566');
    label('杂',74,129,7,'#faddb0');label('货',74,139,7,'#faddb0');
    r(22,168,13,10,'#b9a783');r(22,167,12,9,'#dece9e');r(24,169,8,1,'#a69c7e');r(24,171,6,1,'#b4a384');r(24,173,7,1,'#b4a384');
    r(473,104,95,117,'#bfbaae');r(469,101,100,6,'#627b7a');r(482,111,4,108,'#9f9b8a');
    for(let i=0;i<3;i++){r(489+24*i,118,17,27,'#847c64');r(491+24*i,120,13,23,'#b2b9a1');r(497+24*i,120,2,23,'#817e68');r(491+24*i,132,13,2,'#817e68');}
    r(486,152,69,64,'#ab9b7e');r(491,155,27,60,'#797a64');r(494,159,21,55,'#8f9177');
    r(484,165,4,48,'#ad9376');r(484,165,1,50,'#cfbc96');r(483,179,6,2,'#8e846e');r(483,202,6,2,'#8e846e');
    r(520,154,8,12,'#af7157');r(521,155,6,10,'#cf8c69');label('春',524,157,5,'#edd4a1');
    p([[463,101],[485,81],[554,73],[574,95],[567,104]],'#7a8275');
    for(let i=467;i<569;i+=8)l(i,99,i+13,82,'#98a08a',2);
    // Weathered paving, with decreasing course sizes toward the lane.
    r(0,215,W,79,'#b4bba3');
    const courses=[216,221,227,235,245,258,274,294];
    const stones=rain?['#a9bdba','#bbceca','#94b1ae','#8ea5a4','#c7d0c1','#9db8b3']:['#c3c6ac','#cdd1b6','#b5c1a9','#a9b49d','#d7d3b6','#c0bea2'];
    for(let j=0;j<courses.length-1;j++){
      const y=courses[j],h=courses[j+1]-y-1,width=22+j*4;
      let x=-(j%2?width/2:5);
      while(x<560){const w=width+Math.floor(rand()*10);
        p([[x+2,y],[x+w-1,y],[x+w-4,y+h],[x-2,y+h]],stones[Math.floor(rand()*stones.length)]);
        l(x+3,y,x+w-3,y,'#e0dbc0');l(x+w-1,y+1,x+w-4,y+h,'#99a58e');
        if(rand()>.5)r(x+5+rand()*9,y+2+rand()*2,2+rand()*4,1,'#b2b79d');x+=w;
      }
    }
    // Overhead wires and tall vegetation occupy the margins of the vignette.
    for(const [a,b,c,d] of [[0,41,55,50],[55,50,118,55],[118,55,170,51],[394,37,450,43],[450,43,511,39],[511,39,560,31]])l(a,b,c,d,'#817e67');
    r(53,58,4,134,'#777d69');r(48,58,17,2,'#898a71');
    for(const xy of [[72,65,27,20],[96,77,26,17],[421,61,27,21],[449,79,36,24]])canopy(...xy);
    // Store shadows, walls and right gable.
    p([[82,229],[433,215],[480,226],[428,242],[118,248],[67,240]],'#b6a180');
    p([[98,86],[396,85],[438,78],[445,219],[410,232],[97,232]],'#b08662');
    r(103,87,298,138,'#f1dcb0');
    p([[401,87],[442,74],[442,215],[401,228]],'#bb956d');
    p([[405,96],[436,85],[436,215],[405,225]],'#cfb987');
    p([[432,87],[442,83],[442,216],[432,220]],'#997858');
    // Plaster scraps, masonry and wood grain.
    for(let i=0;i<125;i++){const x=106+rand()*290,y=92+rand()*127;r(x,y,1+rand()*4,1,rand()>.6?'#e6c894':'#f3d9ad');}
    for(let n=0;n<4;n++){r(103,205+n*5,299,1,'#baa17c');for(let i=0;i<10;i++)r(108+i*30+(n%2)*12,205+n*5,1,5,'#c7ac82');}
    for(const x of [104,164,350,395]){r(x,87,6,139,timber);r(x+1,88,2,136,'#936748');r(x+5,93,1,133,'#4e4839');}
    // Layered terracotta barrel tiles in tapering perspective.
    if(installed('loft')){
      art.upperFloor(g,installed('loft').variant,evening);
      const balcony=installed('balcony');
      if(balcony)art.paintItem(g,'balcony',balcony.x*W,balcony.y*H,balcony.variant,{scale:1.25});
    }else{
    p([[75,85],[106,61],[122,37],[338,37],[379,33],[418,47],[457,66],[446,81],[402,96],[81,96]],'#704e42');
    p([[82,85],[107,60],[122,39],[365,39],[383,53],[406,83],[394,90]],'#ad6d54');
    const rows=[[39,47,122,367],[47,55,118,374],[55,64,111,380],[64,74,103,388],[74,85,91,396]];
    const reds=['#a55d45','#b86b4d','#c88659','#a5634b','#d39868','#b87750','#bb7756'];
    rows.forEach(([top,bottom,left,right],i)=>{
      const span=right-left, roofWidth=[8,9,10,11,12][i];
      for(let x=left;x<right;x+=roofWidth){const w=Math.min(right-x,roofWidth),m=(x-left)/span,slant=Math.round(-4+6*m);
        const col=reds[Math.floor(rand()*reds.length)];
        p([[x,top],[x+w-1,top],[x+w+slant-1,bottom],[x+slant,bottom]],col);
        l(x+1,top+1,x+slant+1,bottom-2,'#da9c71',1);
        l(x+w-1,top,x+w+slant-1,bottom-1,'#935a49',1);
        r(x+slant,bottom-2,w,2,'#965b4a');r(x+slant+1,bottom-2,Math.max(1,w-4),1,'#ce8a65');
      }
    });
    p([[369,38],[379,34],[451,65],[448,74],[404,88],[385,60]],'#8e5c49');
    for(let i=0;i<9;i++)l(377+i*6,38+i*2,400+i*5,84-i*1.5,'#ac7357',2);
    for(let i=1;i<5;i++)l(379+i*6,39+i*9,386+i*14,38+i*6,'#785446',2);
    p([[118,39],[122,34],[358,34],[371,31],[380,30],[383,32],[372,38],[122,41]],'#925d49');
    for(let x=123;x<365;x+=9){r(x,34,8,3,'#c78d67');r(x+1,34,5,1,'#e0aa7c');}
    p([[72,81],[83,85],[397,85],[412,80],[405,91],[395,95],[85,95],[77,92]],'#6b4b3c');
    for(let x=84;x<400;x+=9){r(x,85,8,4,'#b47555');r(x+1,85,5,1,'#e0a67a');r(x+2,90,4,3,'#936046');}
    p([[401,88],[453,65],[461,62],[457,71],[405,95]],'#664c3e');l(406,87,456,66,'#bc845e',2);
    r(109,96,283,3,'#ac825a');r(111,99,280,4,'#d6ad7c');
    for(let i=0;i<27;i++){const x=109+i*11,y=69+(i*7)%17;r(x,y,4,2,i%3?'#71815b':'#91a36a');r(x+1,y-1,2,1,'#b3b479')}
    }
    // Central marque, lacquered frame and inset brass corner studs.
    r(193,88,134,25,'#654b39');r(191,88,134,23,'#3a4034');r(193,89,130,20,'#ba9159');
    r(195,91,126,16,'#314c48');r(198,92,120,1,'#687a63');
    [198,316].forEach(x=>{r(x,94,2,2,'#dcb17a');r(x,102,2,2,'#dcb17a');});
    label('巷 口 小 馆',258,91,14,'#ffe9b7');
    // Hatch and counter recess, a tiny complete kitchen.
    r(166,114,183,90,'#614d3d');r(171,121,173,74,'#967453');
    r(174,125,168,62,'#a9b39a');
    for(let i=0;i<5;i++){r(173,132+10*i,169,1,'#8c9e86');for(let j=0;j<7;j++)r(176+j*25+(i%2)*11,124+i*10,1,8,'#859980');}
    p([[172,135],[345,135],[345,140],[256,140],[235,157],[173,157]],'rgba(96,68,43,.12)');
    r(178,151,65,3,timber);r(179,150,63,1,honey);r(183,154,3,5,timber);r(236,154,3,5,timber);
    for(let j=0;j<7;j++){const x=181+j*8,ht=5+(j%3)*2;
      const c=['#d9c7a3','#9aaea0','#a46e4a','#d5a05d'][j%4];r(x,150-ht,5,ht,c);r(x+1,148-ht,3,2,timber);r(x+1,145,3,2,'#e6cf9e');}
    r(180,167,55,3,timber);for(let j=0;j<3;j++) {bowl(186+j*14,163);bowl(186+j*14,160);}
    // Upright bottles and a ladle rail.
    r(296,143,37,2,timber);
    for(let j=0;j<4;j++){const x=300+j*9;l(x,145,x,150+j%2,ink);r(x-1,151,4,j%2?4:3,'#837b64');r(x,151,2,1,'#d3be91');}
    r(314,169,23,2,timber);
    for(let j=0;j<3;j++){r(315+j*6,159,5,10,['#925e43','#c89e64','#829579'][j]);r(316+j*6,157,3,3,'#76583c');}
    for(const x of [241,289]){
      r(x,130,1,14,'#635946');r(x-2,143,5,2,'#846b46');
      p([[x-2,145],[x+3,145],[x+7,149],[x-6,149]],'#667b68');
      r(x-6,149,13,1,'#4f5a4b');r(x-3,150,7,1,'#eac58d');r(x-1,151,3,1,'#ffdb9e');
    }
    // Hand-painted pixel figures use a proportional, outlined 18 x 34 grid.
    function person(x,y,who,scale=1,back=false) {
      const configs={
        chef:['#e5d5ad','#efe4c3','#689083','#425c55','#453d35'],
        mother:['#776d6a','#b17b79','#bc8b83','#6a5a5c','#474340'],
        child:['#a79565','#e3b664','#d0a661','#65746a','#493d37'],
        post:['#63786c','#89a28a','#91a688','#59665b','#8e8d7d'],
        florist:['#ada987','#dbbf9a','#83a087','#536e61','#4b3f36'],
        reader:['#756d56','#b48a58','#c29968','#6e675b','#4b4036'],
        guest:['#626c70','#8b9c9b','#a2ae9e','#536b6a','#4a4037']
      };
      const c=configs[who]||configs.guest;
      const z=(a,b,w,h,col)=>r(x+a*scale,y+b*scale,w*scale,h*scale,col);
      z(-6,0,13,2,'#99886b');z(-4,-7,4,7,c[3]);z(2,-7,4,7,c[3]);z(-5,-1,5,2,ink);z(2,-1,6,2,ink);
      z(-5,-18,11,12,c[0]);z(-6,-17,13,6,c[1]);z(-4,-18,9,9,c[1]);z(-4,-9,10,3,c[2]);
      z(-8,-15,3,6,c[0]);z(-8,-10,4,3,'#d5a378');z(6,-16,3,6,c[0]);z(6,-11,3,4,'#ecc39a');
      z(-2,-20,5,3,'#d6a17e');z(-5,-29,10,9,c[4]);z(-6,-27,12,5,c[4]);z(-4,-26,10,7,'#d5a07a');
      z(-3,-26,8,7,back?c[4]:'#f0c799');z(5,-25,2,3,'#eab78d');
      z(-5,-29,10,3,c[4]);z(-5,-27,3,5,c[4]);
      if(!back){z(1,-24,1,1,ink);z(4,-24,1,1,ink);z(3,-21,2,1,'#b67f64');}
      if(who==='chef') {z(-6,-30,13,3,'#dfd4ad');z(-5,-32,10,3,'#f8e5ba');z(-3,-33,4,2,'#ffedc8');z(-3,-18,2,4,c[3]);z(3,-18,2,4,c[3]);z(-3,-14,8,7,c[2]);z(-1,-11,4,2,'#8fa699');}
      if(who==='post'){z(-6,-29,13,3,'#627f6f');z(-3,-31,8,3,'#809681');z(4,-27,5,1,ink);z(-4,-17,2,3,wood);z(-2,-15,2,3,wood);z(0,-13,2,3,wood);z(2,-11,6,6,'#966f4c');}
      if(who==='reader'){z(-5,-27,10,2,'#a99d82');z(-7,-28,15,2,'#9b896e');z(-4,-30,9,2,'#b6aa8b');if(!back){z(-2,-24,4,2,'#6a6659');z(3,-24,3,2,'#6a6659');}}
      if(who==='mother'){z(-7,-27,3,8,c[4]);z(-8,-27,3,4,c[4]);z(-4,-17,9,2,'#c7a47d');}
      if(who==='florist'){z(-7,-27,4,7,c[4]);z(-8,-27,4,4,c[4]);z(-7,-24,3,2,'#cc8b72');z(-3,-17,2,6,c[3]);z(3,-17,2,6,c[3]);z(-3,-13,8,6,c[2]);z(-1,-11,4,2,'#a2b296');}
      if(who==='child'){z(-6,-28,12,3,'#ce945a');z(-3,-30,8,2,'#e5b466');}
    }
    const upstairs=evening&&installed('loft');
    if(upstairs){
      r(259,173,25,14,'#765940');r(260,174,23,12,'#d3ba8a');label('打烊',272,176,8,'#644e39');
    }else person(271,192,'chef',1.02);
    // Counterware and glowing stockpot.
    function kettle(x,y){
      r(x-9,y+6,18,3,'#584f40');r(x-7,y+4,14,3,'#ca8854');r(x-7,y-4,15,8,'#68776b');r(x-5,y-4,11,7,'#9caa96');r(x-3,y-3,2,5,'#c5c8a9');
      r(x-9,y-5,18,2,'#dadebd');r(x-6,y-7,12,2,'#99a58f');r(x-1,y-9,3,2,ink);r(x-11,y-3,3,3,'#786f58');r(x+8,y-3,3,3,'#786f58');
    }
    kettle(204,184);if(!upstairs&&!state.live)steam(201,171);if(owned.has('stove')&&!modern){kettle(228,184);steam(228,171);}
    r(167,191,182,5,'#684938');r(164,189,187,3,'#daad78');r(167,189,181,1,'#f3c993');
    r(170,196,176,26,'#a9794a');
    for(let i=0;i<17;i++){const x=171+i*10;r(x,196,1,26,'#8f6347');r(x+1,197,1,23,'#bd8a5a');r(x+3,201+i%4,1,6,'#a4714c');}
    r(169,217,179,5,'#8b6147');r(165,222,185,4,'#6b503e');
    for(const x of [172,239,340]){r(x,196,5,25,'#926546');r(x+1,198,1,18,'#bb8c61');}
    for(let j=0;j<2;j++){r(286+j*8,196,7,12,'#b99468');r(285+j*8,195,7,12,'#e0bd84');r(287+j*8,198,3,1,'#9d7754');r(287+j*8,200,2,1,'#9d7754');r(287+j*8,203,3,1,'#ab805b');}
    window.StreetStoryArt?.keepsakes(g,state.events?.souvenirs,179,199,1);
    bowl(296,185);bowl(308,185);r(321,181,7,8,'#a5794f');for(let j=0;j<4;j++)l(322+j*2,183,320+j*3,174-(j%2),wood);
    // Glazed side window with sunlit reflected diagonal.
    r(111,127,46,66,timber);r(114,130,40,59,'#477e78');r(116,132,16,54,'#8fb6a4');r(136,132,15,54,'#a3c6ae');
    p([[116,136],[132,132],[132,143],[116,153]],'#bbc7aa');p([[136,154],[151,145],[151,151],[136,161]],'#c0c8a9');
    r(114,161,40,3,wood);r(132,130,3,59,wood);r(114,144,40,2,'#9b8d69');
    r(108,191,52,4,'#9a714e');r(108,191,52,1,'#d6aa76');
    pot(123,184,.75);r(137,178,11,10,'#ebe0ae');label('茶',142.5,179,7,timber);
    // Half-open dark entry and split indigo curtain.
    r(356,117,36,105,'#614e3c');r(359,121,30,99,'#3f4439');r(361,142,6,76,'#746448');r(367,142,2,76,'#8b7755');r(380,154,7,65,'#514c3a');
    r(354,123,40,3,timber);for(let n=0;n<3;n++){r(357+n*12,126,11,25-n%2*2,'#627f75');r(358+n*12,127,2,22,'#88a398');r(365+n*12,127,2,21,'#4e6c64');}
    label('麺',375,131,11,'#d3d6b5');r(353,219,41,5,'#8f8268');r(350,223,46,4,'#b2a185');
    // Sloping faded red canvas awning with stitched strips and a scalloped hem.
    const renewed=installed('awning'),newEdge=renewed?(renewed.variant?'#9d553c':'#49666b'):null;
    p([[102,110],[389,110],[406,132],[92,132]],'#3d6254');
    for(let i=0;i<19;i++){
      const x=102+i*15.1, xb=92+i*16.4, w=16;
      const colors=renewed?(renewed.variant?['#c77e56','#f0d6ac','#c77e56','#f0d6ac']:['#497e8b','#e9dab4','#497e8b','#e9dab4']):['#538b73','#e6d5a6','#538b73','#e6d5a6'];
      p([[x,110],[x+15.4,110],[xb+w+1,130],[xb,130]],colors[i%4]);
      const hem=renewed?(i%2?'#bcaa87':newEdge):(i%2?'#cbbd90':'#3e6b5a');
      l(x+2,112,xb+3,128,colors[i%4],1);l(x+15,113,xb+w,128,hem);
      r(xb,130,w+1,5,hem);r(xb+1,134,w-1,2,hem);r(xb+3,136,w-5,1,hem);r(xb+1,130,w-1,1,colors[i%4]);
    }
    r(102,109,289,2,renewed?newEdge:'#3f6a58');r(105,110,283,1,'#d6c696');
    // Side panel, lantern, menu slips and window shutters.
    p([[405,112],[431,104],[431,148],[405,157]],'#8d6247');
    p([[408,113],[428,107],[428,146],[408,152]],'#eee0b1');
    label('手',418,115,10,'#66533c');label('作',418,126,10,'#66533c');label('麵',418,137,10,'#96553f');
    l(433,98,454,91,timber,3);l(447,95,447,106,ink);lantern(447,107,1.05);
    for(let j=0;j<3;j++){r(151+j*4,141,3,11,'#e3c694');r(152+j*4,143,1,5,'#9b7652');}
    // Baskets, seats, and other small street stories.
    function stool(x,y,s=1){
      r(x-8*s,y,16*s,3*s,'#5e4b3c');r(x-7*s,y-s,14*s,2*s,'#c58c5a');r(x-6*s,y+3*s,3*s,7*s,'#8d6044');
      r(x+4*s,y+3*s,3*s,7*s,'#815a42');r(x-4*s,y+6*s,8*s,s,'#9f7550');
    }
    for(const x of [194,245,312])stool(x,224);
    if(owned.has('table')&&!modern){
      stool(113,237,.85);stool(151,237,.85);
      ellipse(131,219,18,4,timber);ellipse(131,217,18,4,'#c39463');r(128,221,5,15,wood);r(123,235,15,2,timber);bowl(130,212);
    }else if(!layout.some(z=>z.slot==='window-seat')){
      r(100,213,57,3,timber);r(101,212,55,2,'#b78d62');r(103,216,4,8,wood);r(149,216,4,8,wood);
    }
    if(owned.has('plant')&&!modern){bushPot(107,217,1);pot(153,218,.9,true);}
    // A standing wooden menu board, angled to face the street.
    if(!installed('sign')&&!state.streetBoard){
    l(348,200,341,239,wood,3);l(367,200,375,238,timber,3);
    p([[347,199],[368,199],[365,233],[342,233]],'#624d3b');p([[348,201],[366,201],[363,229],[344,229]],'#ab8257');
    p([[349,203],[364,203],[361,227],[346,227]],'#52635a');label('今日',355,205,6,'#ece3bb'); bowl(355,214,.65);
    r(349,221,10,1,'#d9cd9f');r(349,224,7,1,'#a6b09a');
    if(owned.has('sign')){r(362,202,10,10,'#a6503e');label('新',367,203,7,'#ffe6ad');}
    }
    // Tiny crates and porch plants at the sunny edge of the shop.
    for(let j=0;j<2;j++){r(407+j*11,211-j*6,17,14,timber);r(408+j*11,212-j*6,15,11,'#ab8558');r(408+j*11,215-j*6,15,1,wood);r(408+j*11,220-j*6,15,1,wood);l(409+j*11,212-j*6,421+j*11,221-j*6,'#c29d6c',2);}
    pot(416,203,.92,true);bushPot(439,216,1.15);pot(454,224,1,false,'#918d68');
    if(owned.has('lamp')&&!modern){
      r(95,142,2,71,'#615541');r(89,139,9,3,'#705340');r(90,139,2,7,ink);
      r(85,145,10,12,timber);r(87,146,6,8,state.lampLit===false?'#ccc298':'#ffe6a3');r(85,156,10,2,'#75543b');r(89,158,2,3,'#ad7b46');
    }
    // Bicycle leaning against the garden rail.
    function wheel(x,y){
      for(let i=0;i<28;i++){
        const a=Math.PI*2*i/28,b=Math.PI*2*(i+1)/28;l(x+Math.cos(a)*10,y+Math.sin(a)*10,x+Math.cos(b)*10,y+Math.sin(b)*10,'#5e6458',2);
        if(i%4===0)l(x,y,x+Math.cos(a)*8,y+Math.sin(a)*8,'#959c88');
      }r(x-1,y-1,3,3,'#6b7060');
    }
    r(475,194,72,4,'#8d8667');for(let x=478;x<549;x+=15){r(x,185,3,34,'#918a6b');r(x,184,2,3,'#b6ac88');}
    wheel(469,224);wheel(496,224);
    for(const v of [[469,224,477,211],[477,211,482,224],[482,224,469,224],[477,211,491,208],[491,208,482,224],[491,208,496,224]])l(...v,'#718a7c',2);
    l(476,211,474,206,ink);r(471,205,8,2,timber);l(491,209,490,201,'#6a7367',2);r(486,200,7,2,ink);r(480,223,5,2,wood);
    p([[492,203],[504,203],[502,211],[495,211]],'#ab8e64');r(493,204,10,1,'#d1b082');
    // Side street trees with sun-dappled, clustered foliage.
    p([[-14,222],[-1,129],[8,114],[19,126],[15,166],[18,217]],'#70664e');l(9,157,36,114,'#70664e',5);l(9,140,-5,103,'#776b50',4);
    canopy(2,73,38,26);canopy(22,90,29,23);canopy(2,106,22,22);canopy(35,76,19,14);
    r(543,121,6,94,'#80715a');l(546,166,523,133,'#80715a',4);l(546,160,560,128,'#80715a',4);
    canopy(552,106,36,32);canopy(524,119,21,18);canopy(558,133,22,17);
    window.StreetLife.flowers(g,state);
    // Ivy climbs the eave without hiding the sign.
    for(let n=0;n<10;n++){
      const x=103+n*3,y=91+Math.floor(rand()*5),length=Math.floor(rand()*15)+5;
      l(x,y,x-3,y+length,'#617151');
      for(let h=0;h<length;h+=3){r(x-2-(h%2)*2,y+h,4,2,leaf[2+n%2]);r(x-2,y+h,1,1,leaf[4]);}
    }
    bushPot(74,222,1.35);pot(89,229,1,false,'#9d9273');
    if(modern){
      art.neighbors(g,state);
      for(const item of layout.filter(z=>z.view==='street'&&!['loft','awning','balcony'].includes(z.id)).sort((a,b)=>a.y-b.y)){
        const vehicle=state.estate.neighbors?.post?.day===day&&!window.AlleyLife?.present(state);
        art.paintItem(g,item.id,item.x*W,item.y*H,item.variant,{vehicle,lit:state.lampLit,glow:evening,scale:item.id==='table'?1.08:1});
      }
    }
    // The seated visitor is distinct from the kitchen figure.
    const who=String(state.guest||'');
    if(owned.has('table') && /mother|母|阿宁|小满|mama|family/i.test(who)){
      const table=installed('table'),cx=table?table.x*W:131,cy=table?table.y*H:241;
      person(cx-23,cy-6,'mother',1);person(cx+23,cy-4,'child',.72);
    }
    else if(who && who!=='none' && who!=='closed'){
      const kind=/母|mother|宁|family/i.test(who)?'mother':/carver|林|florist|lin/i.test(who)?'florist':/邮|post|mail|zhou/i.test(who)?'post':/伯|reader|陈|chen|老/i.test(who)?'reader':['post','florist','mother'][(day-1)%3];
      person(244,232,kind,1.06,true);
      if(kind==='mother') person(260,236,'child',.72);
    }
    if(!state.live)window.StreetLife.cat(g,58,244,0);
    // Low garden border and foreground leaves frame the sidewalk.
    for(let i=0;i<18;i++){const x=rand()*55,y=246+rand()*36;l(x,y,x+3,y-4,leaf[2]);r(x-2,y-2,3,1,leaf[3]);}
    p([[-6,264],[10,260],[50,271],[71,289],[72,299],[-6,299]],'#a18d66');
    p([[-6,261],[9,257],[48,268],[67,285],[65,289],[-6,281]],'#c8b58a');
    canopy(0,269,23,14);canopy(19,277,28,12);canopy(42,291,24,11);
    p([[503,294],[523,284],[559,274],[569,294]],'#ad9a73');canopy(558,285,32,14);canopy(542,297,30,9);
    // A few dry leaves and a loose feather on the otherwise quiet pavement.
    for(let i=0;i<24;i++){const x=22+rand()*519,y=240+rand()*51;r(x,y,3,1,'#ac976e');r(x+2,y-1,2,1,i%3?'#c49f66':'#97a077');}
    window.StreetLife.details(g,state);
    if(rain&&!state.live){
      for(let i=0;i<48;i++){const x=rand()*W,y=rand()*H;if((x>95 && x<400) && (y>90 && y<237))continue;l(x,y,x-1,y+3,'rgba(222,227,205,.48)');}
    }
    const event=state.events?.current;
    if(event&&['offered','active'].includes(event.status)&&!(event.id==='cinema'&&state.alley?.market?.wall))window.StreetStoryArt?.scene(g,event.id);
    window.AlleyArt?.street(g,state,layout);
    const board=state.streetBoard;
    if(board&&typeof board.name==='string'&&board.name){
      // A freestanding chalkboard sits out on the paving; the earned plaque hangs under the awning.
      const words=(text,x,y,size,width,color)=>{
        g.save();g.font='bold '+size+'px "KaiTi","STKaiti","Microsoft YaHei",serif';
        g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(text,x,y,width);g.restore();
      };
      const name=Array.from(board.name);
      ellipse(354,255,43,3,'rgba(65,55,40,.30)');
      l(379,208,391,253,'#574237',3);l(380,208,391,251,'#b27b4a',1);
      l(326,246,323,256,'#614732',4);l(379,245,382,255,'#614732',4);
      r(322,205,64,44,'#59483c');r(323,205,61,42,'#c78e53');r(325,207,57,38,'#634c39');
      r(327,209,53,34,'#254b45');r(328,210,51,1,'#527166');r(328,241,51,1,'#162f2d');
      r(321,204,65,3,'#e3b275');r(321,246,65,3,'#936640');
      words('本 店 招 牌',353,214,6,43,'#f5d58c');
      const split=name.length>6?Math.ceil(name.length/2):name.length;
      const lines=[name.slice(0,split).join(''),name.slice(split).join('')].filter(Boolean);
      lines.forEach((line,i)=>words(line,353,lines.length===1?226:222+i*9,lines.length===1?10:8,49,'#fff5d9'));
      for(let i=0;i<Math.min(board.sales,10)&&board.sales<=10;i++){
        const group=Math.floor(i/5),stroke=i%5,x=339+group*17;
        if(stroke===4)l(x-1,237,x+11,235,'#f1cf74');else l(x+stroke*3,234,x+stroke*3,238,'#f1cf74');
      }
      if(board.sales>10)words('已卖 '+board.sales+' 碗',352,236,6,42,'#f1cf74');
      r(371,237,5,4,'#c2674c');r(372,238,2,1,'#f7d9a5');
      if(board.plaque){
        l(302,135,302,147,'#68574a');l(363,135,363,147,'#68574a');
        r(289,146,88,19,'#563f32');r(290,145,86,17,'#bb844e');r(292,147,82,13,'#f7d198');
        r(293,148,80,1,'#e4b578');r(293,158,80,1,'#e4b578');
        words(board.plaque,331,153,10,70,'#483e32');r(367,153,4,5,'#a34e3b');
      }
    }
    window.StreetLife.lighting(g,state);
    window.AlleyArt?.streetMovie(g,state);
  };
})();
