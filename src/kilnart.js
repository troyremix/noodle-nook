(() => {
  'use strict';
  const W=480,H=264;
  const timber='#554337',wood='#946b49',honey='#d8ac71',linen='#f1dcae';
  const palettes={
    celadon:['#354f52','#53827a','#7fa991','#c4d3ad'],
    indigo:['#424958','#546781','#89a1a2','#cbd3b5'],
    ember:['#693e36','#9a543e','#c4794e','#edb67c'],
    cream:['#76684f','#aa9974','#d7c9a0','#f2dab1']
  };
  const climate=[
    {sky:['#688e9a','#88a8ab','#afc3b5','#d6d5b1'],hill:'#96aba2',near:'#749489',sun:'#ffe2a4',court:'#c3a77d'},
    {sky:['#839798','#a0b0a8','#c1c8b2','#dad5b3'],hill:'#a3b0a0',near:'#839884',sun:'#f9deb0',court:'#bba589'},
    {sky:['#78879e','#a3a3b0','#cac1b5','#e3c9a5'],hill:'#9ba0a2',near:'#7d8d8a',sun:'#ffdfad',court:'#c2a184'}
  ];
  const pct=v=>Math.max(0,Math.min(100,Number(v)||0));
  const has=(m,id)=>Array.isArray(m.upgrades)&&m.upgrades.includes(id);
  const skyFor=m=>climate[Math.floor(Math.max(0,(Number(m.batch)||1)-1))%climate.length];
  const tool=g=>window.EstateArt.tools(g);
  function mix(a,b,n){
    const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);
    const shade=s=>Math.round(((A>>s)&255)*(1-n)+((B>>s)&255)*n);
    return 'rgb('+shade(16)+','+shade(8)+','+shade(0)+')';
  }
  function local(g,x,y,k,paint){
    g.save();g.translate(Math.round(x),Math.round(y));g.scale(k,k);paint(tool(g));g.restore();
  }
  function bandedSky(t,c){
    const {r,o,p,l}=t;
    for(let y=0;y<147;y+=3){
      const v=y/47,i=Math.min(2,Math.floor(v));
      r(0,y,W,3,mix(c.sky[i],c.sky[i+1],Math.min(1,v-i)));
    }
    o(352,31,20,20,'#ffe5a71c');o(352,31,14,14,'#ffe4b033');o(352,31,9,9,c.sun);
    for(const [x,y,w] of [[22,51,17],[98,34,18],[155,17,19],[297,46,24],[424,14,29],[455,43,18]]){
      o(x,y,w,2,'#eedebb80');o(x-3,y-2,w*.5,3,'#eadcc174');r(x-w*.8,y+3,w*1.5,1,'#e6dabb80');
    }
    p([[0,79],[26,64],[48,73],[77,55],[98,68],[119,62],[154,78],[183,59],[201,68],[235,54],[263,68],[282,62],[316,74],[344,55],[359,63],[391,52],[412,64],[440,57],[480,73],[480,147],[0,147]],c.hill);
    p([[0,94],[21,82],[55,86],[82,74],[106,88],[133,78],[168,90],[194,75],[228,87],[264,67],[296,83],[327,74],[352,88],[385,71],[407,83],[435,70],[453,77],[480,69],[480,147],[0,147]],c.near);
    for(const [x,y] of [[141,42],[150,40],[309,24]]){l(x-3,y,x,y+2,'#637f7e');l(x,y+2,x+4,y-1,'#637f7e')}
  }
  function vessel(t,x,base,w,h,form,color='celadon'){
    const {r,l,o,p}=t,c=palettes[color];
    const contours={
      bowl:[[.23,0],[.42,.12],[.67,.34],[1,.84],[1,.96]],
      jar:[[.42,0],[.74,.12],[1,.44],[.96,.65],[.56,.81],[.36,.85],[.34,.94],[.43,.96]],
      bottle:[[.46,0],[.82,.13],[.94,.42],[.74,.65],[.24,.78],[.20,.94],[.30,.96]],
      cup:[[.52,0],[.75,.15],[.86,.42],[.94,.87],[.92,.97]]
    };
    const pts=contours[form],sil=pts.map(([rx,y])=>[x-w*rx,base-y*h]);
    p(sil.concat(pts.slice().reverse().map(([rx,y])=>[x+w*rx,base-y*h])),c[0]);
    for(let i=1;i<pts.length;i++){
      const [lo,by]=pts[i-1],[hi,ty]=pts[i],B=base-h*by,T=base-h*ty;
      p([[x-w*lo+1,B],[x-w*hi+1,T],[x+w*hi*.72,T],[x+w*lo*.62,B]],c[2]);
      p([[x+w*lo*.24,B],[x+w*hi*.32,T],[x+w*hi-.5,T],[x+w*lo-.5,B]],c[1]);
      if(i===1||i===2)l(x-w*lo*.69,B-1,x-w*hi*.70,T,c[3],w>9?2:1);
    }
    const radius=w*pts[pts.length-1][0],lip=base-h*.95;
    o(x,lip,radius,Math.max(1,radius*.24),c[3]);o(x,lip,radius*.73,Math.max(1,radius*.11),c[0]);
    r(x-w*pts[0][0],base,w*pts[0][0]*2,1,c[0]);
    if(w>8){r(x-w*.45,base-h*.33,w*.42,1,c[3]);r(x+w*.26,base-h*.44,w*.24,1,c[2])}
  }
  function reedBunch(t,x,y,k=1){
    const {p,l,r}=t;
    for(let i=0;i<10;i++){
      const d=(i*5%13)-6,len=13+(i*7%17),bend=(i%4)-1;
      p([[x+d*k,y],[x+(d+bend*2)*k,y-len*.53*k],[x+(d+bend*4)*k,y-len*k],[x+(d+bend*2+1)*k,y-len*.48*k],[x+(d+2)*k,y]],['#58765f','#7b925e','#8e9e6c'][i%3]);
      if(i%3===1){l(x+d*k,y,x+(d+bend*3)*k,y-(len+5)*k,'#718066');r(x+(d+bend*3-1)*k,y-(len+7)*k,2*k,5*k,'#a27b59')}
    }
  }
  function brickStrip(t,x,y,w,h,row=7,brick=15,palette=['#8c5847','#bd795b','#cf8b66','#a66c52']){
    const {r}=t,[joint,face,lip,shade]=palette;
    r(x,y,w,h,joint);
    for(let j=0;j<h;j+=row){
      const offset=(j/row)%2?brick*.5:0;
      for(let i=-offset;i<w;i+=brick){
        const X=x+Math.max(0,i),end=x+Math.min(w,i+brick-1),ww=end-X,yy=Math.min(row-1,h-j);
        if(ww<1||yy<1)continue;
        const alt=(Math.floor((i+offset)/brick)*7+(j/row)*3)%9;
        r(X,y+j,ww,yy,alt===2?shade:face);
        if(ww>4){r(X+1,y+j,ww-3,1,alt%3?lip:face);if(alt===3||alt===7)r(X+ww*.36,y+j+3,Math.min(3,ww-2),1,shade)}
      }
    }
  }
  function smoke(t,x,y,level,drift=0){
    const {o,r}=t,n=level>60?8:level>18?6:4;
    for(let i=0;i<n;i++){
      const xx=x+i*1.9+Math.sin(i*.93+drift)*2.4,yy=y-3-i*3.8;
      o(xx,yy,2.5+i*.65,2+i*.37,i%2?'#e4dbc299':'#e0dcc5a8');
      if(i>2)r(xx+2,yy-2,i*.8,1,'#f1e4c88a');
    }
  }
  function chimney(t,x,y,w,h,hot,vent){
    const {r,l,p}=t;
    brickStrip(t,x,y,w,h,5,Math.max(7,w*.52),['#83594f','#ac7361','#c38c70','#98664f']);
    r(x+w-3,y+2,3,h-2,'#81584b');l(x,y+2,x,y+h,'#ba8c73');
    r(x-2,y,w+4,4,'#72574d');r(x-3,y-2,w+6,3,'#a8816d');r(x-2,y-3,w+4,1,'#bea286');
    r(x+2,y-3,w-4,2,'#5b5651');
    if(vent){
      r(x+w*.47,y+12,w*.67,2,'#505958');
      p([[x+w*.86,y+11],[x+w*1.36,y+6],[x+w*1.49,y+9],[x+w*1.13,y+14]],'#6d8379');
      l(x+w,y+7,x+w*1.31,y+4,'#d0ad71',2);
    }
    smoke(t,x+w*.48,y-4,hot);
  }
  function roof(t,x,y,w,h){
    const {r,l,p}=t,L=x+29,R=x+w-33,base=y+h;
    p([[x-7,base-4],[x+11,base-6],[L-3,y+8],[L+2,y+1],[R-4,y],[R+7,y+12],[x+w-9,base-7],[x+w+7,base-5],[x+w+9,base-8],[x+w+8,base+1],[x+w-6,base+6],[x+9,base+7],[x-6,base+3]],'#344c4b');
    p([[x-3,base-2],[x+11,base-8],[L+3,y+2],[R-3,y+2],[x+w-9,base-8],[x+w+3,base-5],[x+w-9,base+1],[x+8,base+3]],'#557874');
    p([[R-8,y+3],[R-3,y+2],[x+w-9,base-8],[x+w+3,base-5],[x+w-12,base+1],[x+w-34,base+2]],'#476762');
    for(let row=1;row<5;row++){
      const q=row/5,yy=y+Math.round(h*q);
      l(L-(L-x-9)*q,yy,R+(x+w-10-R)*q,yy-1,row%2?'#66867a':'#405f5e');
    }
    const count=Math.max(4,Math.floor((w-45)/7));
    for(let i=0;i<=count;i++){
      const u=i/count,top=L+3+u*(R-L-6),bottom=x+4+u*(w-10);
      l(top,y+4,bottom,base+1,'#3c5d5d');l(top+2,y+5,bottom+2,base,'#8a9b83');
      r(bottom,base+1,4,3,'#334c4b');r(bottom+1,base+1,2,1,'#abba93');
      for(let row=1;row<4;row++)if((i*5+row)%4===1){const q=row*.22;r(top+(bottom-top)*q+2,y+h*q+2,3,1,'#9ba78e')}
    }
    r(L-2,y-2,R-L+6,4,'#697f71');r(L-1,y-2,R-L+3,1,'#b2b294');
    l(x-7,base-3,x+6,base-2,'#8fa18b');l(x+w-10,base-3,x+w+7,base-7,'#8a9c82');
    for(const X of [x-5,x+w+6]){r(X,base-7,3,5,'#536c65');r(X+1,base-8,2,2,'#b7b79a')}
  }
  function brickDome(t,cx,base,rx,height,warm=true){
    const {r,l}=t,top=base-height,spring=top+height*.67;
    const rad=y=>y>=spring?rx:rx*Math.sqrt(Math.max(0,1-((y-spring)/(spring-top))**2));
    for(let y=Math.ceil(top);y<=base;y++){
      const span=Math.round(rad(y)),q=(y-top)/height;
      r(cx-span,y,span*2+1,1,warm?'#b67457':'#926c58');
      r(cx+span*.47,y,span*.53,1,warm?'#985c48':'#805f53');
      if(y>top+4)r(cx-span,y,Math.min(3,span*.2),1,q>.82?'#88604e':'#cb8c66');
    }
    const row=height>83?8:5,step=height>83?19:11;
    for(let y=Math.ceil(top+4),j=0;y<base;y+=row,j++){
      const span=Math.floor(rad(y));r(cx-span+1,y,span*2-1,1,'#855748');
      for(let X=Math.round(cx-rx+((j%2)*step*.5));X<cx+rx;X+=step){
        if(X<cx-span+2||X>cx+span-3)continue;
        r(X,y+1,1,Math.min(row-1,base-y-1),'#825849');
        const edge=Math.min(cx+span-2,X+step-3),n=Math.floor((X-cx+rx)/step)+j;
        r(X+2,y+1,edge-X-1,1,n%5?'#cf916c':'#b57c60');
        if(n%4===1)r(X+3,y+4,Math.min(edge-X-2,3),1,'#a56c52');
      }
    }
    l(cx-rx,base,cx+rx,base,'#755445',2);
  }
  function arch(t,x,base,w,h,stoneWidth,color){
    const {r,p}=t,rx=w/2,outer=h*.56,cy=base-h+outer,cap=Math.max(1,h-outer);
    const points=[[x-rx,base],[x-rx,cy]];
    for(let i=0;i<=12;i++){const a=Math.PI+Math.PI*i/12;points.push([x+rx*Math.cos(a),cy+outer*Math.sin(a)])}
    points.push([x+rx,cy],[x+rx,base]);p(points,color);
    if(!stoneWidth)return;
    const seg=11,outerY=outer+stoneWidth,s=stoneWidth;
    for(let j=0;j<seg;j++){
      const a=Math.PI+Math.PI*j/seg+.013,b=Math.PI+Math.PI*(j+1)/seg-.013;
      const f=(angle,radius,ry)=>[x+radius*Math.cos(angle),cy+ry*Math.sin(angle)];
      p([f(a,rx+1,outer),f(a,rx+s,outerY),f(b,rx+s,outerY),f(b,rx+1,outer)],['#b07658','#c38764','#b97c5a','#d59d71'][j%4]);
      const u=f(a,rx+s,outerY),v=f(b,rx+s,outerY);t.l(u[0],u[1],v[0],v[1],'#dbad7e');
    }
    for(const X of [x-rx-s,x+rx+1]){
      r(X,cy,s,cap,'#a97055');
      for(let j=0;j<cap;j+=Math.max(5,s)){r(X,cy+j,s,1,'#7f5546');r(X+1,cy+j+1,s-2,1,'#d8996a')}
    }
  }
  function fire(t,x,base,w,h,level,phase,turn=0){
    const {r,p,o,l}=t,n=pct(level)/100;
    o(x,base-1,w*.51,Math.max(2,h*.09),'#743e32');
    for(let i=0;i<10;i++){const dx=(i*.109-.48)*w,dy=(i*3)%4;
      o(x+dx,base-2+dy,Math.max(2,w*.058),Math.max(1,h*.026),i%2?'#633d33':'#8e4934');
      if(n>.03&&i%3!==0)r(x+dx-1,base-3+dy,Math.max(1,w*.043),1,n>.5?'#f2ac56':'#be6e41')}
    if(n<.03)return;
    const lift=h*(.12+n*.74),shift=turn*6.283+phase;
    // The tongues rise out of one bed of coals; their silhouettes lean into the draught.
    p([[x-w*.49,base-1],[x-w*.46,base-lift*.24],[x-w*.34,base-lift*.35],[x-w*.26,base-lift*.58],
      [x-w*.18,base-lift*.45],[x-w*.06,base-lift*.73],[x+w*.02,base-lift*.44],[x+w*.16,base-lift*.64],
      [x+w*.23,base-lift*.39],[x+w*.36,base-lift*.52],[x+w*.41,base-lift*.22],[x+w*.48,base-lift*.16],[x+w*.49,base-1]],'#c45835');
    for(let i=0;i<7;i++){
      const u=i/6,xx=x+(u-.5)*w*.78,spread=w*(.10+.026*(i%2)),wave=(Math.sin(turn*6.283+i*1.7+phase)+1)*.5;
      const size=h*(.13+.81*n)*(.27+.41*Math.sin(Math.PI*u)+wave*.35+(i===2?.21:0)),lean=Math.sin(i*1.4+shift)*w*.12;
      p([[xx-spread,base],[xx-spread*.67,base-size*.31],[xx-spread*.28+lean*.5,base-size*.61],[xx+lean*.65,base-size*.78],
        [xx+lean,base-size],[xx+spread*.18+lean*.9,base-size*.71],[xx+spread*.02+lean*.4,base-size*.56],
        [xx+spread*.53,base-size*.27],[xx+spread,base]],i%2?'#e4803c':'#d76b36');
      p([[xx-spread*.76,base],[xx-spread*.31,base-size*.36],[xx+lean*.57,base-size*.79],[xx+lean*.55+spread*.16,base-size*.54],
        [xx+spread*.11,base-size*.39],[xx+spread*.62,base]],n>.52?'#f6aa49':'#e18a42');
      if(n>.31)p([[xx-spread*.38,base],[xx-spread*.11,base-size*.25],[xx+lean*.28,base-size*.48],[xx+spread*.29,base]],n>.75?'#ffe7a0':'#f4be65');
    }
    if(n>.39){
      l(x-w*.31,base,x+w*.10,base-4,'#743f2d',2);l(x-w*.21,base-1,x+w*.06,base-4,'#dc773e');
      l(x+w*.03,base-1,x+w*.34,base-2,'#925034',2);r(x+w*.15,base-3,Math.max(2,w*.06),1,'#f7ba68');
    }
    if(n>.6)for(let i=0;i<6;i++){
      const xx=x+(i*11%35-17)*w/47,yy=base-h*(.65+n*.15)-((i*7+Math.floor(turn*11))%9);
      l(xx,yy,xx+1,yy-2,i%2?'#efa15e':'#d7774d');
    }
  }
  function woodpile(t,x,base,count){
    const {r,l,o}=t;
    for(let row=0;row<3;row++)for(let col=0;col<count-row;col++){
      const xx=x+col*7+row*3,yy=base-row*5;
      l(xx,yy,xx+12,yy-4,'#6f533e',5);l(xx+1,yy-2,xx+12,yy-6,'#aa8056',2);
      o(xx,yy,4,3,'#775a42');o(xx-1,yy-1,3,2,'#c4a16b');r(xx-1,yy-1,2,1,'#8e6e4c');
    }
  }
  function basket(t,x,base,w,h){
    const {r,o,l,p}=t;
    p([[x-w,base-h],[x+w,base-h],[x+w*.7,base],[x-w*.7,base]],'#8b6945');
    p([[x-w+1,base-h],[x+w*.65,base-h],[x+w*.4,base-1],[x-w*.67,base-1]],'#b48c5a');
    for(let i=2;i<h-1;i+=3){r(x-w+i*.29,base-h+i,w*2-i*.58,1,i%2?'#d3b175':'#9a754b')}
    for(let i=0;i<5;i++){const xx=x-w*.77+i*w*.38;l(xx,base-h+2,x+(xx-x)*.71,base-1,i%2?'#7e664a':'#cfab73')}
    o(x,base-h,w,Math.max(2,w*.21),'#d4b079');o(x,base-h,w-2,Math.max(1,w*.13),'#745d42');
  }
  function bamboo(t,x,base,left=true){
    const {r,l,p}=t,dir=left?-1:1;
    for(let n=0;n<5;n++){
      const off=(n-2)*5,xx=x+off,h=53+(n*17%43),tip=xx+dir*(8+n*2);
      l(xx,base,tip,base-h,n%2?'#5b775f':'#708769',2);
      for(let j=1;j<6;j++){
        const f=j/6,Y=base-h*f,X=xx+(tip-xx)*f,side=(j+n)%2?-1:1,reach=5+j+(n*4%9);
        l(X,Y,X+side*reach,Y-7,'#637e62');r(X,Y,3,1,'#9daa79');
        for(let k=0;k<3;k++){
          const ox=X+side*(reach*(.4+.25*k)),oy=Y-3-k*2,dx=side*(5+k*2);
          p([[ox,oy],[ox+dx*.48,oy-3],[ox+dx,oy-1],[ox+dx*1.15,oy+2],[ox+dx*.47,oy+1]],['#58785e','#799366','#91a372'][(j+n+k)%3]);
        }
      }
    }
  }
  function pavedCourt(t,color){
    const {r,l,p,o}=t;
    r(0,176,W,88,color);
    const rows=[181,190,204,222,244,264];
    for(let j=0;j<rows.length-1;j++){
      const y=rows[j],h=rows[j+1]-y,w=28+j*12;
      l(0,y,479,y-1,'#897e68');
      for(let i=-1;i<W/w+1;i++){
        const x=Math.round((i+(j%2)*.53)*w),lean=(i-3)*1.35;
        p([[x+2,y+2],[x+w-2,y+1],[x+w-3+lean, y+h-2],[x+1+lean,y+h-1]],
          ['#c7ae88','#beaa87','#c4a985','#b6a082','#c9b18d'][Math.abs(i*13+j*17)%5]);
        l(x,y+1,x+lean,y+h-2,'#a08e71');r(x+3,y+2,w*.36,1,'#ddc49b');
        if((i+j)%3===2){l(x+10,y+4,x+14,y+6,'#a59478');l(x+14,y+6,x+18,y+5,'#ab9a7d')}
        if((i+j)%4===1){r(x+3,y+h-3,2,1,'#829465');r(x+5,y+h-4,2,2,'#8d986a')}
      }
    }
    for(const [x,y,w] of [[32,218,16],[142,236,12],[290,212,14],[415,246,23]]){
      o(x,y,w,2,'#a09b83');r(x-w*.6,y-1,w*.7,1,'#d3c5a2');r(x+3,y+1,w*.4,1,'#b7b29b');
    }
  }
  function potter(t,x,base){
    const {r,l,o,p}=t;
    o(x+10,base+1,22,3,'#705e4a');
    r(x-9,base-13,15,4,'#ba905d');r(x-8,base-10,3,10,'#735542');r(x+4,base-10,2,10,'#735542');
    p([[x-7,base-19],[x+5,base-19],[x+12,base-12],[x+10,base-6],[x+7,base-7],[x+4,base-12],[x-5,base-12]],'#485953');
    r(x+7,base-8,3,6,'#52665b');r(x+6,base-2,8,2,'#544c41');r(x-5,base-12,3,9,'#627366');r(x-5,base-3,6,2,'#4c5146');
    p([[x-6,base-34],[x+1,base-37],[x+7,base-32],[x+11,base-23],[x+7,base-17],[x-7,base-17],[x-9,base-23]],'#668e87');
    p([[x-7,base-32],[x-3,base-35],[x+1,base-30],[x+4,base-25],[x+5,base-18],[x-7,base-18]],'#476e69');
    l(x-4,base-35,x+1,base-26,'#e0ba80',2);l(x+4,base-34,x-1,base-27,'#c99b67');
    p([[x-3,base-28],[x+4,base-29],[x+8,base-20],[x-6,base-16]],'#b8885a');r(x-1,base-23,4,2,'#d6ac76');
    o(x,base-42,6,7,'#dba47b');o(x-1,base-46,7,5,'#474940');o(x-7,base-47,3,4,'#545144');r(x-5,base-47,11,2,'#9c6347');
    r(x+3,base-43,3,2,'#e9ba8c');r(x+3,base-42,1,1,'#52473f');r(x+5,base-40,2,2,'#e9ba8c');r(x-1,base-37,4,2,'#ce976c');
    l(x+3,base-31,x+10,base-26,'#74968c',4);l(x+9,base-26,x+17,base-24,'#dfad80',3);
    l(x-4,base-27,x+7,base-22,'#b1ad8c',3);l(x+7,base-22,x+14,base-24,'#edc899',2);
    o(x+20,base-13,15,4,'#5a5d50');r(x+18,base-15,4,11,'#755b43');o(x+20,base-3,10,2,'#7b644c');
    o(x+20,base-17,16,3,'#bc9567');o(x+20,base-18,14,2,'#d3b67e');
    vessel(t,x+20,base-19,7,11,'jar','ember');
  }
  function sampleShelf(t,x,y){
    const {r,l}=t;r(x,y,70,3,'#745940');r(x+1,y-1,68,2,'#c79d6a');
    l(x+4,y+3,x+9,y+7,'#8d6c4c',2);l(x+58,y+6,x+64,y+2,'#8d6c4c',2);
    vessel(t,x+11,y-2,7,13,'jar','celadon');vessel(t,x+30,y-2,8,6,'bowl','cream');
    vessel(t,x+47,y-2,5,16,'bottle','ember');vessel(t,x+60,y-2,5,8,'cup','indigo');
  }
  function studioGallery(g,t,m){
    const {r,l,p,o,text}=t,wide=has(m,'shelf'),spots=[[287,175],[349,175]];
    r(248,117,142,65,'#6b6e58');r(251,120,136,58,'#83907b');
    for(const xx of [254,274,294,314,334,354,374]){r(xx,120,1,56,'#71826e');r(xx+2,121,1,55,'#91a18a')}
    r(250,130,138,42,'#273e3d30');
    if(wide){
      for(const xx of [250,383]){r(xx,116,5,70,'#72533d');r(xx+1,116,2,69,'#b98d60')}
      r(248,142,142,4,'#6b513a');r(248,141,142,2,'#d0a675');
      l(255,147,262,153,'#94704e',2);l(377,147,369,153,'#94704e',2);
      spots.push([272,140],[319,140],[366,140]);
    }else{
      r(298,123,38,13,'#665a46');r(299,123,36,11,'#d9c39a');r(304,126,9,1,'#93876b');
      l(319,131,325,125,'#6d9180');l(324,126,330,128,'#84a08b');r(304,130,8,1,'#b4a17c');
    }
    // Brass-edged plinths keep the actual pieces legible against the open kiln yard.
    r(246,177,149,6,'#73553f');r(247,176,147,2,'#d5af7b');
    r(251,184,140,11,'#aa7d51');r(251,184,140,2,'#b98d5e');
    for(const xx of [252,297,344,386]){r(xx,183,4,20,'#6e553e');r(xx+1,184,1,18,'#b58d60')}
    const pieces=Array.isArray(m.exhibits)?m.exhibits:[];
    spots.forEach(([x,base],i)=>{
      o(x,base,16,2,'#a99167');r(x-13,base-1,26,2,'#d0ac78');r(x-8,base+3,15,2,'#e3cfa4');
      if(pieces[i]&&window.ClayArt?.draw){
        g.save();window.ClayArt.draw(g,pieces[i],{x,base:base-2,scale:.195,fired:true});g.restore();
      }
    });
    if(wide){
      r(391,123,12,27,'#8b673e');r(392,124,10,25,'#b29a60');r(394,126,6,21,'#516e5e');
      text('展',397,129,6,'#f2d390');text('架',397,137,6,'#f2d390');
    }
    p([[248,201],[394,200],[407,204],[259,205]],'#71695335');
  }
  function dryingBoards(t){
    const {r,l,o,p}=t;
    p([[60,239],[170,230],[187,236],[76,248]],'#7c75582e');
    for(const [x,y] of [[74,234],[151,228],[82,241],[162,234]]){
      r(x,y,3,8,'#7e6447');r(x+1,y,1,6,'#b29465');
    }
    p([[64,232],[152,225],[173,231],[78,242],[64,239]],'#7f6448');
    p([[64,232],[152,224],[172,229],[78,239]],'#c3a171');
    l(65,232,151,225,'#dbc293');l(78,239,169,230,'#9a7753');
    for(let i=0;i<4;i++)l(71+i*22,232-i*2,83+i*21,237-i*2,'#a78961');
    for(const [x,y,w,h] of [[84,232,7,5],[102,230,8,5],[120,229,7,6],[138,227,7,5],[154,226,6,4]]){
      o(x+1,y+1,w,1,'#9b8667');
      p([[x-w,y],[x-w+2,y-h*.65],[x-3,y-h],[x-2,y-h-2],[x+2,y-h-2],[x+3,y-h],[x+w-1,y-h*.57],[x+w,y]],'#bf9474');
      l(x-w+2,y-2,x-3,y-h,'#dfb68e');r(x-2,y-h-2,4,1,'#e0bd96');r(x-w+1,y,w*2-2,1,'#967658');
    }
  }
  function studio(g,m){
    const t=tool(g),{r,l,p,o,text}=t,c=skyFor(m);
    bandedSky(t,c);
    r(0,140,W,40,'#aab39b');
    for(let y=147;y<177;y+=4){
      r(0,y,W,2,'#8ea79a');
      for(let i=0;i<12;i++)r((i*39+y*7)%480,y,5+(i*7)%17,1,'#bbc4a5');
    }
    // Back-lane courtyard behind the chimney, seen between the shop and the bamboo.
    for(const [x,y,w] of [[-10,93,51],[85,94,52],[399,83,45],[435,87,46]]){
      r(x,y,w,46,'#c2c1a3');p([[x-4,y],[x+5,y-9],[x+w-6,y-9],[x+w+4,y]],'#6c8981');
      r(x+8,y+6,9,15,'#819a88');r(x+21,y+9,4,11,'#82978b');
    }
    p([[399,146],[424,139],[440,139],[463,146],[483,147],[483,152],[458,151],[439,144],[426,144],[402,151]],'#9b997b');
    l(400,145,425,139,'#ccd0ac',2);l(442,140,464,146,'#c3c6a3');
    for(const xx of [404,416,429,441,454,465,475])r(xx,143-Math.max(0,5-Math.abs(xx-434)*.19),2,6,'#989b80');
    pavedCourt(t,c.court);
    p([[106,185],[383,184],[420,190],[440,200],[140,205]],'#60756732');
    p([[0,175],[133,174],[147,185],[135,192],[0,190]],'#8a846c');
    chimney(t,58,51,20,85,47,has(m,'vent'));
    if(has(m,'vent')){l(71,88,96,96,'#546866',4);l(73,87,96,94,'#899c89');r(93,95,5,29,'#6e8071')}
    brickDome(t,68,171,59,67);
    r(8,169,119,5,'#9f785b');r(6,173,124,4,'#736a54');r(8,173,119,1,'#bea580');
    arch(t,69,169,37,30,5,'#503a32');arch(t,68,167,29,24,0,'#663e31');
    fire(t,68,167,24,18,49+(Number(m.fired)||0)%4*7,1);
    o(43,143,3,3,'#815b47');o(43,143,2,2,'#e4a466');o(92,130,3,3,'#8b644d');r(92,130,2,2,'#e2ab71');
    r(103,158,3,19,'#775b44');l(105,163,113,145,'#806f58',2);p([[109,147],[113,139],[118,141],[116,146],[112,149]],'#68746a');
    woodpile(t,14,182,5);
    // An open wooden bay makes the potter, the wet-clay shelf and the exhibition all visible.
    p([[111,111],[143,92],[376,95],[405,110],[406,183],[379,196],[111,190]],'#a19677');
    r(119,108,267,81,'#d9c69c');r(119,112,267,8,'#a79d7e');r(119,168,267,19,'#b3a588');
    r(127,117,50,62,'#405f59');r(132,120,40,54,'#68867a');
    for(const xx of [131,143,155,169])r(xx,119,2,56,'#987c55');
    for(const yy of [127,139,152,166])r(130,yy,42,2,'#9d8260');
    r(181,114,58,65,'#c7b792');r(185,117,51,4,'#ae9e7c');
    sampleShelf(t,176,145);
    r(184,168,53,3,'#a1805a');r(188,172,3,14,'#816449');r(230,171,3,14,'#816449');
    vessel(t,196,168,9,10,'bowl','cream');vessel(t,215,168,6,10,'cup','celadon');
    for(const xx of [119,176,239,385]){r(xx,106,5,83,'#705640');r(xx+1,109,2,78,'#ac8054')}
    r(110,185,281,5,'#887458');r(113,184,277,2,'#d3ba8f');
    p([[113,190],[394,189],[405,194],[106,196]],'#ad9b79');r(106,194,299,2,'#7c7259');
    roof(t,105,65,296,46);
    for(const [xx,d] of [[132,-1],[369,1]]){
      p([[xx-3,65],[xx-3,61],[xx+d*6,60],[xx+d*8,56],[xx+d*8,61],[xx+d*4,64],[xx+2,66]],'#517069');
      r(xx+d*7,58,2,2,'#a7ab8b');
    }
    for(let i=0;i<17;i++){const xx=119+i*17;r(xx,112,6,3,'#725b43');r(xx+1,112,4,1,'#aa875e')}
    r(165,107,73,15,'#635240');r(167,108,69,12,'#355f59');r(168,109,67,1,'#bd9d65');r(168,119,67,1,'#ab8b5b');
    text('阿 禾 陶 坊',201,109,9,'#f1d9aa');
    r(122,113,43,3,'#674e3e');
    for(let i=0;i<4;i++){
      const x=123+i*10;r(x,116,9,12+i%2,'#496e67');r(x+1,116,2,11,'#66897c');r(x+2,126,5,1,'#c7c9a5');
    }
    potter(t,151,187);
    studioGallery(g,t,m);
    if(has(m,'stamp')){
      r(184,179,30,3,'#8e6549');r(187,181,3,10,'#795b45');r(209,181,2,10,'#795b45');
      for(const [xx,yy] of [[190,174],[196,172],[204,174]]){r(xx,yy,5,5,'#af8151');r(xx+1,yy+1,3,2,'#d6af71');r(xx+2,yy+2,1,2,'#914e38')}
      r(216,178,6,3,'#954c39');
    }
    bamboo(t,451,183,false);
    for(const [x,y,form,col,w,h] of [[119,202,'jar','ember',12,20],[98,198,'jar','celadon',10,19],[135,203,'bottle','cream',7,16]]){
      o(x+3,y+1,w+2,2,'#806e5166');vessel(t,x,y,w,h,form,col);
    }
    // A shoulder pole carries baskets of unfired clay and kiln props across the paving.
    const carrier=[[379,198],[397,192],[415,190],[435,192],[459,198]];
    l(415,191,409,223,'#88704f',2);l(416,191,422,222,'#9b7b52',2);l(412,210,420,210,'#b29261',2);
    for(let i=1;i<carrier.length;i++){l(...carrier[i-1],...carrier[i],'#70563e',3);l(carrier[i-1][0],carrier[i-1][1]-1,carrier[i][0],carrier[i][1]-1,'#d0a36a')}
    for(const [x,y] of [[384,197],[450,196]]){
      l(x,y,x-10,y+22,'#8d7452');l(x+1,y,x+10,y+22,'#837054');
      o(x+3,y+34,14,2,'#8c7d6459');basket(t,x,y+32,12,11);
      for(let i=0;i<4;i++){const X=x-7+i*4;o(X,y+20-(i%2),3,2,i%2?'#b38262':'#cd9b73');r(X-1,y+19-(i%2),2,1,'#e1b085')}
    }
    // A celadon shop jar catches a large highlight near the viewer.
    o(26,236,23,4,'#8d7d5f66');vessel(t,22,235,17,32,'jar','celadon');reedBunch(t,22,207,.85);
    dryingBoards(t);
    for(const [X,Y] of [[308,226],[318,230],[327,225]]){
      p([[X-4,Y-1],[X,Y-3],[X+4,Y-2],[X+3,Y+1],[X-2,Y+2]],'#b29270');
      r(X-2,Y-2,4,1,'#dac4a3');r(X,Y-1,3,1,'#75988b');
    }
    for(const [x,y] of [[71,215],[282,240],[332,212],[354,229]]){r(x,y,3,1,'#b27b55');r(x+2,y-1,2,1,'#dfa269')}
  }
  function windowOnReeds(g,t,x,y,w,h,m){
    const {r,l,p,o}=t,c=skyFor(m);
    r(x-4,y-3,w+8,h+8,'#614d3c');r(x-2,y-3,w+3,2,'#c79862');
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
    for(let yy=0;yy<h;yy+=3)r(x,y+yy,w,3,mix(c.sky[1],c.sky[3],Math.min(1,yy/(h*.54))));
    o(x+w*.69,y+h*.19,6,6,'#f6df9f');o(x+w*.3,y+h*.23,11,2,'#eadcba');o(x+w*.73,y+h*.28,10,2,'#e9d9b7');
    p([[x-4,y+h*.53],[x+w*.09,y+h*.32],[x+w*.25,y+h*.47],[x+w*.45,y+h*.29],[x+w*.62,y+h*.46],[x+w*.87,y+h*.31],[x+w+3,y+h*.43],[x+w+3,y+h*.68],[x-3,y+h*.68]],c.hill);
    p([[x-2,y+h*.57],[x+w*.19,y+h*.46],[x+w*.35,y+h*.53],[x+w*.6,y+h*.41],[x+w*.78,y+h*.54],[x+w+2,y+h*.43],[x+w+2,y+h*.69],[x-1,y+h*.69]],c.near);
    r(x,y+h*.59,w,h*.44,'#719592');r(x,y+h*.6,w,2,'#a6b9a1');
    for(let i=0;i<18;i++)r(x+(i*19)%w,y+h*.65+(i*11)%(h*.28),3+(i*7)%9,1,i%2?'#8ba7a0':'#bdc4a7');
    const bx=x+w*.58,by=y+h*.76;
    p([[bx-9,by-1],[bx,by],[bx+10,by-2],[bx+7,by+2],[bx-6,by+2]],'#796b51');
    r(bx-2,by-5,6,4,'#c3a673');l(bx+2,by-6,bx+6,by-3,'#866e4e');l(bx-8,by-3,bx-12,by+3,'#a88a62');
    reedBunch(t,x+6,y+h+3,.92);reedBunch(t,x+w-8,y+h+2,.7);g.restore();
    const pane=Math.max(13,Math.round(w/3));
    for(let xx=x+pane;xx<x+w-3;xx+=pane){r(xx-1,y,3,h,'#73654c');r(xx+1,y,1,h,'#bdad7d')}
    r(x,y+h*.21,w,2,'#786c51');r(x,y+h*.21+2,w,1,'#bdac80');
    r(x-5,y+h,w+10,5,'#916c49');r(x-4,y+h,w+8,2,'#d4ac72');
  }
  function wallFrame(t){
    const {r,l,p}=t;
    r(0,0,W,187,'#b5ad8b');r(0,23,W,19,'#969881');r(0,44,W,111,'#cbc5a5');
    p([[0,22],[480,22],[480,32],[88,38],[0,42]],'#64766b45');
    r(0,13,W,7,'#5d4e3c');r(0,11,W,4,'#987a55');r(0,11,W,1,'#c29f71');
    for(const xx of [1,140,354,474]){r(xx,19,5,166,'#847154');r(xx+1,21,1,161,'#b79464')}
    for(const xx of [40,200,371]){p([[xx,0],[xx+13,0],[xx+44,12],[xx+33,13]],'#6c5946');l(xx+14,1,xx+44,11,'#aa8861')}
    r(0,162,W,18,'#9a8e70');r(0,161,W,3,'#aa9d7a');r(0,175,W,5,'#7b7156');
  }
  function glazePots(t,x,y){
    const {r,l,o}=t;
    for(const [i,shade] of ['celadon','cream','ember','indigo'].entries()){
      const X=x+i*21;vessel(t,X,y+(i%2),8,14+(i%2)*2,'jar',shade);
      r(X-3,y-8,6,5,'#e7d7ae');r(X-2,y-6,4,1,['#759182','#ac9c84','#b77a56','#737e93'][i]);
      o(X,y-13-(i%2),4,1,'#b49c77');l(X+1,y-16,X+4,y-22,'#8f7658');
    }
  }
  function brushCup(t,x,base){
    const {r,l,p}=t;
    for(const [dx,h,b] of [[-7,29,-6],[0,35,2],[4,29,6],[8,32,5],[-2,23,-3]]){
      l(x+dx*.4,base-5,x+dx+b,base-h,'#775d42',2);
      r(x+dx+b-1,base-h,3,4,'#b18d5d');
      p([[x+dx+b-1,base-h+2],[x+dx+b-3,base-h-4],[x+dx+b-2,base-h-8],[x+dx+b+2,base-h-3],[x+dx+b+2,base-h+2]],'#58564a');
      r(x+dx+b-2,base-h-5,2,3,'#d2b78a');
    }
    p([[x-8,base-15],[x+9,base-15],[x+6,base],[x-5,base]],'#63887d');r(x-5,base-13,3,10,'#a1b69d');r(x-8,base-15,17,2,'#c7c8a2');r(x+4,base-11,2,10,'#487065');
  }
  function sampleTiles(t,x,y,printed){
    const {r,l,p,o}=t;
    for(const [i,col] of ['#9eb9a0','#d8c89e','#bb7658','#8399a0'].entries()){
      const xx=x+(i%2)*16,yy=y+Math.floor(i/2)*19;
      l(xx+2,yy-6,xx+4,yy,'#776b55');r(xx,yy,11,14,'#927e61');r(xx,yy,10,12,col);
      r(xx+2,yy+1,5,1,'#ece0b8');r(xx+1,yy+10,8,1,'#b8a98a');r(xx+4,yy,2,2,'#755f4a');
      if(printed){p([[xx+2,yy+7],[xx+5,yy+4],[xx+8,yy+6],[xx+5,yy+9]],'#5b8478');o(xx+5,yy+7,1,1,'#c8c19a')}
    }
  }
  function tabletop(t){
    const {r,l,p,o}=t;
    p([[0,179],[480,174],[480,217],[0,227]],'#755e46');
    p([[0,181],[480,175],[480,205],[0,217]],'#bb9164');
    for(let i=0;i<5;i++)l(0,184+i*8,479,176+i*7,i%2?'#a68158':'#d0aa75');
    for(let i=0;i<26;i++){
      const x=i*71%480,y=181+i*13%23;
      l(x,y,x+7+i%11,y-1,i%3?'#a6835c':'#d2ae78');
    }
    r(0,216,480,48,'#8d7050');p([[0,215],[480,204],[480,215],[0,227]],'#866747');
    l(0,216,479,205,'#ddb47c',2);l(2,223,478,213,'#675642',2);
    for(const x of [11,103,370,463]){r(x,222,8,42,'#725b43');r(x+1,224,2,40,'#a18057')}
    for(let i=0;i<8;i++)o(13+i*65,219-i,1,1,'#72624b');
    // Child-height treadle, apron and shallow tool drawer below the thick slab.
    p([[31,226],[57,224],[62,232],[63,262],[33,262],[34,239]],'#536f65');
    p([[34,227],[53,225],[57,234],[57,261],[37,261]],'#729385');
    l(39,231,39,256,'#97a28b');l(56,232,58,255,'#4e6c62');l(35,255,59,253,'#c0b486',2);
    p([[41,238],[52,238],[52,247],[47,249],[42,246]],'#63897d');r(42,238,11,1,'#a2ae90');
    r(374,220,84,30,'#7c6248');r(376,222,79,24,'#a27e55');r(378,224,75,1,'#b89160');
    r(405,231,18,5,'#80674c');r(407,231,14,2,'#d3af72');r(408,233,2,2,'#b28b5b');r(419,233,2,2,'#b28b5b');
    for(let i=0;i<5;i++)l(380+i*15,239,388+i*14,238,'#926f4e');
  }
  function wheelBase(t,turn){
    const {r,p,o,l}=t,x=252,y=197,angle=Number(turn||0)*Math.PI*2;
    o(x,257,95,6,'#6f5d462f');
    o(x,246,64,10,'#675d49');r(x-64,242,128,5,'#705b44');o(x,242,64,9,'#a37e51');
    o(x,241,57,7,'#b08d60');
    for(let i=0;i<5;i++){
      const a=angle+i*Math.PI*2/5;l(x,240,x+Math.cos(a)*55,240+Math.sin(a)*6,'#96754e',2);
    }
    r(x-6,y+1,13,42,'#655d49');r(x-3,y+3,5,36,'#998967');
    p([[x-46,y+6],[x-36,y+6],[x-45,255],[x-51,258]],'#846445');p([[x+45,y+6],[x+38,y+7],[x+44,256],[x+52,256]],'#7a6045');
    l(x-43,y+9,x-48,253,'#b18e60',2);l(x+43,y+8,x+48,253,'#ac895b',2);
    l(x-44,245,x+43,244,'#7a6043',4);l(x+42,241,x+79,249,'#795e41',3);
    p([[x+69,248],[x+88,245],[x+100,249],[x+81,253]],'#c29863');l(x+72,249,x+87,246,'#dfb77a');
    o(x,y+6,84,10,'#5e6254');r(x-84,y,168,6,'#758377');
    o(x,y,84,10,'#c0bb94');o(x,y-1,81,9,'#9ca591');o(x,y-1,75,8,'#adb19a');o(x,y-1,67,6,'#bfc0a2');
    o(x,y-1,44,4,'#abb09b');o(x,y-1,39,3,'#bfc1a5');
    for(let i=0;i<9;i++){const a=angle+i*Math.PI*2/9;o(x+Math.cos(a)*78,y-1+Math.sin(a)*8,2,1,'#d9ca9e')}
    for(let i=0;i<7;i++){const a=angle*.7+i*Math.PI*2/7;r(x+Math.cos(a)*64,y+Math.sin(a)*6,4,1,'#c1af8b')}
    l(x-64,y+6,x-37,y+9,'#e1cd9f');l(x+42,y+9,x+65,y+6,'#839082');
  }
  function wheel(g,m){
    const t=tool(g),{r,p,l,o}=t,painting=m.stage==='glaze';
    wallFrame(t);windowOnReeds(g,t,13,34,115,99,m);
    // The splashboard stays quiet behind the entire editable profile.
    r(147,26,206,146,'#9fa58a');r(149,30,201,138,painting?'#adb7a2':'#bbc0a5');
    p([[149,30],[256,30],[212,166],[149,166]],painting?'#bcc2a7':'#cccead');
    p([[149,42],[182,31],[219,31],[169,165],[149,165]],painting?'#c7c8ad':'#d5d4b2');
    r(148,27,203,3,'#a19877');r(151,167,198,2,'#b2a483');
    for(const [x,y,w] of [[154,45,8],[166,102,4],[342,145,5],[326,60,8],[317,37,4],[157,152,5],[330,155,7]]){
      r(x,y,w,1,'#969f89');r(x+2,y+1,w*.55,1,'#c5c6a8');
    }
    r(360,33,113,4,'#7d674c');r(362,34,110,1,'#ba9769');
    glazePots(t,375,74);r(362,75,110,5,'#816548');r(363,75,108,2,'#c79e69');
    l(370,80,378,88,'#836b4e',2);l(460,87,467,79,'#836b4e',2);
    sampleTiles(t,423,101,has(m,'stamp'));
    r(363,102,41,3,'#a1845d');
    for(const [x,h] of [[368,22],[377,28],[388,24],[397,30]]){
      l(x,104,x-2,104+h,'#826a4b',2);r(x-2,102,3,3,'#c6a77b');
      if(x%2===0){p([[x-4,103+h],[x,102+h],[x+1,109+h],[x-2,113+h],[x-4,109+h]],'#84988b');r(x-3,105+h,2,4,'#b0ba9d')}
      else{l(x-2,104+h,x+1,110+h,'#786751');r(x-3,109+h,5,2,'#9c9475')}
    }
    p([[14,142],[104,140],[151,177],[33,181]],'#e8d2a45c');p([[19,147],[39,146],[76,179],[58,180]],'#f0dfb35c');
    tabletop(t);
    o(48,195,33,5,'#8d76565c');p([[12,187],[23,180],[66,181],[81,188],[69,195],[28,195]],'#b1ae8e');
    p([[14,187],[24,181],[53,182],[59,186],[35,188],[32,192]],'#d3cbaa');l(26,193,54,186,'#a0a289',2);
    vessel(t,58,191,19,13,'bowl','celadon');o(58,180,15,2,'#94aca0');r(50,179,12,1,'#c5ceae');
    brushCup(t,104,184);
    o(396,192,25,3,'#8c73555c');vessel(t,395,189,15,12,'bowl','ember');o(395,179,12,2,painting?'#648b84':'#c7946f');r(388,178,6,1,painting?'#acc2a5':'#dda67c');
    if(painting){
      for(const [i,col] of ['#76a196','#b86c4d','#6a7790'].entries()){
        o(339+i*12,204-i,6,2,'#7b6347');o(339+i*12,203-i,5,2,'#d5bf8c');o(339+i*12,203-i,3,1,col);
      }
      l(399,199,442,186,'#816445',3);l(402,198,438,187,'#be996c');p([[438,186],[448,181],[444,187],[438,190]],'#59685d');
    }else{
      l(348,198,394,188,'#7b6249',3);l(348,197,393,187,'#c39762',2);p([[392,185],[399,182],[405,183],[398,188]],'#859788');
      l(414,196,449,188,'#b08c60',3);l(445,188,458,184,'#6f7b6c');l(458,184,460,186,'#adb8a1');
    }
    if(has(m,'stamp')){
      for(const [x,y] of [[428,170],[441,173],[453,169]]){r(x,y,10,9,'#9f7652');r(x+1,y,8,6,'#c8a370');r(x+3,y+2,5,2,'#8d6049')}
    }
    wheelBase(t,m.turn);
    for(const [x,y] of [[131,206],[145,212],[152,201],[335,212],[359,200]]){
      o(x,y,3,1,'#aa805b');r(x-1,y,2,1,'#d8af7e');
    }
  }
  function bellows(t,x,base,air,vent){
    const {r,p,o,l}=t,draw=Math.round(pct(air)*.19),top=base-33-draw,front=x+43+Math.round(draw*.4);
    o(x+13,base+2,48,6,'#4f493d60');
    for(const xx of [x-19,x+29]){
      r(xx,base-20,6,22,'#66533f');r(xx+1,base-17,2,17,'#a38052');
    }
    p([[x-29,base-25],[x+32,base-26],[x+46,base-18],[x+34,base-13],[x-26,base-14]],'#826044');
    p([[x-29,base-25],[x+31,base-27],[x+45,base-20],[x-19,base-19]],'#c08b56');
    p([[x-28,base-24],[x+36,base-24],[front,top+3],[x-17,top]],'#694637');
    for(let i=1;i<5;i++){
      const f=i/5,Y=base-23+(top+23-base)*f,L=x-28+12*f,R=x+36+(front-x-36)*f;
      p([[L,Y],[R,Y+1],[R-3,Y+3],[L+3,Y+3]],i%2?'#a36b48':'#8b5a42');
      l(L+3,Y,R-2,Y+1,'#bf8559');
    }
    p([[x-23,top-3],[front-6,top-3],[front+5,top+1],[front+2,top+5],[x-23,top+2]],'#966d46');
    l(x-22,top-4,front-5,top-4,'#dbaf73',2);r(front-6,top-10,4,8,'#815f41');r(front-4,top-11,17,4,'#be955e');
    p([[x-29,base-26],[x-53,base-30],[x-62,base-37],[x-59,base-40],[x-49,base-34],[x-24,base-31]],'#546660');
    l(x-59,base-39,x-44,base-33,'#a5a88a',2);r(x-32,base-31,3,6,'#bc9561');
    if(vent){o(x+29,top+2,5,4,'#5f7065');o(x+29,top+2,3,3,'#b6a575');l(x+29,top+2,x+35,top-2,'#e0c17e')}
  }
  function cones(t,x,y,heat,phase){
    const {r,l,p}=t;
    r(x-6,y+1,43,5,'#8b644c');r(x-7,y,44,2,'#c49a6c');
    for(let i=0;i<3;i++){
      const X=x+i*12,tilt=(heat>(37+i*18)?3:0)+(phase>=2&&i===0?2:0);
      p([[X,y],[X+3+tilt,y-12+i],[X+5+tilt,y-13+i],[X+7,y]],['#d6b487','#d1c2a0','#acb6a1'][i]);
      l(X,y-1,X+3+tilt,y-11+i,'#efc99a');r(X+1,y,5,1,'#a98964');
    }
  }
  function flue(t,m){
    const {r,l,p,o}=t,hot=pct(m.heat),air=pct(m.air);
    // The diagonal flue actually joins the crown of the dome to the chimney.
    brickStrip(t,289,79,22,69,7,12,['#7f6052','#996e5c','#ae856c','#946c57']);r(308,80,5,66,'#7f6253');
    p([[236,104],[254,81],[277,63],[285,56],[301,58],[301,82],[262,119]],'#7e5e4f');
    p([[240,99],[259,80],[283,61],[294,60],[289,71],[250,107]],'#ba8162');
    for(let i=0;i<4;i++)l(254+i*8,86-i*7,261+i*8,91-i*7,'#92654f',2);
    chimney(t,284,11,29,90,hot,has(m,'vent'));
    p([[284,15],[295,14],[298,101],[284,98]],'#dbc39120');
    if(has(m,'vent')){
      o(302,67,11,11,'#53655d');o(302,67,8,8,'#b0a177');o(302,67,6,6,'#657770');
      const angle=(-.8+air*.025)*Math.PI*.4;
      l(302,67,302+Math.sin(angle)*11,67-Math.cos(angle)*11,'#ddc189',2);
      l(314,66,341,54,'#67776b',3);r(336,51,19,5,'#867d62');r(339,50,14,2,'#d1ae77');
    }
  }
  function kiln(g,m){
    const t=tool(g),{r,l,o,p}=t,hot=pct(m.heat),air=pct(m.air),phase=Math.max(0,Math.min(3,Number(m.phase)||0));
    r(0,0,W,H,'#6c7568');
    for(let y=0;y<179;y+=6)r(0,y,W,6,mix('#75867b','#aca489',y/179));
    for(const [x,y,w] of [[5,83,15],[352,67,11],[438,125,13],[18,125,21],[91,78,10],[335,113,22],[427,142,13]]){
      r(x,y,w,1,'#83907b');r(x+4,y+1,w-5,2,'#a7ac90');
    }
    r(0,16,480,8,'#6d5d49');r(0,15,480,2,'#9d805b');r(0,24,480,3,'#677267');
    p([[0,0],[21,0],[78,15],[59,16]],'#7c664f');p([[355,0],[383,0],[408,15],[391,15]],'#79654e');
    for(const xx of [2,95,333,468]){r(xx,24,6,146,'#7b7058');r(xx+1,25,2,141,'#ac946e')}
    windowOnReeds(g,t,14,40,68,64,m);
    const wallShade=['#766c58','#927b63','#a78a70','#997d64'];
    brickStrip(t,0,128,104,45,7,16,wallShade);brickStrip(t,337,128,144,45,7,16,wallShade);
    r(0,171,W,93,'#a58f76');
    for(let j=0;j<5;j++){
      const Y=176+j*16;r(0,Y,W,1,'#8a7e69');
      for(let i=0;i<10;i++){
        const X=i*57+(j%2)*20;l(X,Y+1,X+(i-4)*1.2,Y+15,'#908370');
        r(X+2,Y+1,18+i%3*7,1,'#beaa8b');
        if((j+i)%4===0)l(X+8,Y+11,X+15,Y+8,'#9b8b72');
      }
    }
    flue(t,m);
    o(219,211,130,11,'#7065517d');
    brickDome(t,214,208,116,122,true);
    if(hot>30){
      g.save();g.globalAlpha=(hot-30)*.002;
      o(214,168,49,40,'#ff914b');g.restore();
    }
    r(97,205,233,7,'#a67c5e');r(96,211,235,5,'#806951');r(98,207,229,2,'#c79b73');
    arch(t,209,205,107,78,11,'#473d35');arch(t,209,204,93,68,0,'#604334');
    arch(t,210,201,81,59,0,mix('#594739','#9c5935',hot/100));
    if(hot>15){
      const alpha=Math.min(.65,hot*.006);
      g.save();g.globalAlpha=alpha;o(210,183,39,16,'#ca783b');o(209,187,31,14,'#e29343');g.restore();
    }
    r(166,198,88,5,'#74503b');fire(t,210,199,79,55,hot,phase,m.turn);
    r(151,204,116,4,'#a37854');r(150,204,117,1,'#dcaf78');
    p([[155,208],[263,207],[277,215],[149,217],[137,214]],'#ae9072');l(140,214,270,214,'#d6af83');
    if(hot>30){
      g.save();g.globalAlpha=Math.min(.39,(hot-30)*.005);
      p([[170,209],[250,207],[288,229],[142,232]],'#f5a454');o(217,227,69,6,'#e7a365');g.restore();
    }
    for(const [x,y,k] of [[151,139,4],[276,127,4],[292,155,3],[178,111,3]]){
      o(x,y,k+2,k+2,'#936c50');o(x,y,k,k,'#795342');
      o(x,y,k-1,k-1,hot>58?'#f3ad57':hot>18?'#d48a50':'#584a3c');r(x-2,y-k,k+2,1,'#d49c6c');
    }
    // The firebox cover rests beside the mouth. Its handle stays readable even in the low fire.
    p([[108,194],[139,183],[151,204],[119,216]],'#63574a');
    p([[110,193],[137,185],[146,202],[120,212]],'#8c7e66');
    l(114,195,138,188,'#afa083');l(123,198,127,195,'#5e5b4c',2);l(127,195,133,195,'#6b6756',2);
    l(121,217,134,220,'#a39176');woodpile(t,18,190,7);woodpile(t,31,206,5);
    r(17,119,64,4,'#79634a');r(19,119,59,1,'#c7a06c');
    vessel(t,30,118,8,10,'cup','cream');vessel(t,56,118,10,15,'jar','celadon');
    l(53,212,90,166,'#a4875f',3);l(86,171,94,163,'#657268',2);
    p([[90,163],[94,154],[100,152],[100,159],[94,166]],'#7c897a');l(93,162,97,156,'#b1b297');
    r(345,87,107,5,'#7b6248');r(346,86,105,2,'#bd9c6e');
    vessel(t,358,85,8,12,'bowl','cream');vessel(t,384,85,9,15,'jar','indigo');
    vessel(t,409,85,6,19,'bottle','ember');vessel(t,435,85,9,8,'bowl','celadon');
    cones(t,354,130,hot,phase);
    if(has(m,'stamp'))sampleTiles(t,432,106,true);
    else{r(426,100,18,19,'#8d7757');r(427,101,15,16,'#d1be90');l(429,112,433,109,'#847b64');l(433,109,437,110,'#826d54');r(430,105,8,1,'#a89368')}
    bellows(t,384,200,m.stroke??air,has(m,'vent'));
    for(const [x,y,w] of [[151,229,15],[255,224,17],[82,234,9],[318,221,12],[192,248,14]]){
      o(x,y,w,2,'#958572');r(x-w*.6,y-1,w*.55,1,'#b4a187');
    }
    basket(t,452,232,15,14);
    for(const [x,y] of [[445,216],[452,215],[460,217]]){p([[x-3,y+1],[x-1,y-4],[x+3,y-2],[x+4,y+2]],'#c7b58e');r(x-1,y-2,3,1,'#e3d0a4')}
    for(let i=0;i<12;i++){const X=121+(i*43)%182,Y=218+(i*13)%37;r(X,Y,2+i%3,1,i%2?'#8e7d6b':'#d2b08a')}
  }
  function paint(canvas,kind,model={}){
    if(!canvas)return;
    if(canvas.width!==W)canvas.width=W;if(canvas.height!==H)canvas.height=H;
    const g=canvas.getContext('2d');if(!g)return;
    g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
    if(kind==='wheel')wheel(g,model);
    else if(kind==='kiln')kiln(g,model);
    else studio(g,model);
    g.restore();
  }
  window.StudioArt={paint};
})();
