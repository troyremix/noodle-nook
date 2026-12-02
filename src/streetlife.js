(() => {
  'use strict';
  const W=560,H=294;
  const moods={
    morning:{name:'晨光',sky:['#78b8c1','#d1e4c7'],sun:'#fff0ab',shade:'#2b6969',leaf:['#284f45','#3b6d50','#60894f','#85a459','#b7c976'],tint:null},
    noon:{name:'午后',sky:['#59a7bd','#cae2c4'],sun:'#fff6bf',shade:'#225a63',leaf:['#244e43','#326b4d','#4f8850','#80aa5c','#c0d487'],tint:null},
    sunset:{name:'暮色',sky:['#947caa','#f5c5a0'],sun:'#ffdb8f',shade:'#694e78',leaf:['#414b50','#5c6955','#838352','#ae9d62','#d6bd7c'],tint:'rgba(218,117,94,.12)'},
    night:{name:'夜灯',sky:['#182d48','#526c83'],sun:'#f9dfad',shade:'#223b62',leaf:['#1d3a3d','#294c49','#3f6354','#6c8766','#93a485'],tint:'rgba(23,42,80,.64)'}
  };
  const mod=(n,m)=>(n%m+m)%m;
  function describe(s){
    const closed=Boolean(s.evening)||['summary','ending'].includes(s.phase);
    const slot=Math.max(0,(s.servedToday||0)-(s.phase==='served'?1:0));
    const time=s.timeOfDay||(closed?'night':slot>=2?'sunset':slot===1?'noon':'morning');
    const weather=typeof s.weather==='object'?s.weather.id:s.weather||'clear';
    const wet=weather==='rain',base=moods[time]||moods.morning;
    return {...base,time,weather,wet,closed,day:s.day||1,
      sky:wet?(time==='night'?['#203a50','#59777c']:time==='sunset'?['#686f91','#b8a7a2']:['#638e9c','#adccca']):weather==='cloud'&&time!=='night'&&time!=='sunset'?['#9db6bd','#d8dfc9']:base.sky,
      blossoms:['#ce7b89','#eeacac','#ffd7bf']};
  }
  function brush(g){
    const r=(x,y,w,h,c)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
    const line=(x,y,u,v,c,w=1)=>{
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));
      for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,w,w,c);
    };
    const oval=(x,y,rx,ry,c)=>{
      for(let dy=-ry;dy<=ry;dy++){const half=Math.round(rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry))));r(x-half,y+dy,half*2+1,1,c)}
    };
    const poly=(points,c)=>{
      g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fillStyle=c;g.fill();
    };
    return {r,line,oval,poly};
  }
  function mix(a,b,t){
    const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
    const x=rgb(a),y=rgb(b);return 'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join(',')+')';
  }
  function sky(g,s){
    const m=describe(s),{r,oval,poly,line}=brush(g);
    for(let y=0;y<112;y+=3)r(0,y,W,3,mix(m.sky[0],m.sky[1],y/112));
    const sx=m.time==='morning'?424:m.time==='noon'?329:471,sy=m.time==='sunset'?52:21;
    if(!m.wet){
      oval(sx,sy,20,17,m.time==='night'?'#a4b5b31a':'#fff1d31c');oval(sx,sy,13,12,m.time==='night'?'#b8c4b22b':'#fff2cc38');
      oval(sx,sy,m.time==='night'?7:9,m.time==='night'?7:9,m.sun);
      if(m.time==='night')oval(sx-3,sy-3,6,6,m.sky[0]);
    }
    const cloud=(x,y,size)=>{
      const color=m.time==='night'?'#8a9aab':m.wet?'#c7d7d1':m.time==='sunset'?'#f7c2a5':'#fcf4d8';
      for(const [dx,dy,w,h] of [[0,8,45,3],[5,5,10,4],[12,2,13,7],[16,0,6,3],[23,5,16,5],[31,3,6,4],[39,7,9,3]])r(x+dx*size,y+dy*size,w*size,h*size,color);
      r(x+7*size,y+10*size,35*size,2,m.time==='sunset'?'#e4a9a1':m.wet?'#a5c1c0':'#cde1d2');
    };
    cloud(-3,21,1.3);cloud(86,10,.8);cloud(309,5,.75);cloud(466,25,1.2);
    if(m.wet||m.weather==='cloud'){cloud(174,8,1.6);cloud(386,3,1.8);if(!m.wet)cloud(sx-18,sy+3,1.3)}
    if(m.time==='night')for(let i=0;i<23;i++){
      const x=mod(i*97+31,560),y=4+mod(i*17,44);
      if(x>70&&x<462&&y>28)continue;
      r(x,y,1,i%6===0?2:1,i%3?'#c7d3b9':'#f7dfba');
    }
    poly([[0,86],[25,67],[48,74],[89,49],[120,65],[147,51],[188,75],[220,57],[251,74],[282,45],[307,61],[336,53],[369,75],[400,59],[432,67],[466,44],[495,61],[532,46],[560,64],[560,115],[0,115]],m.time==='night'?'#45616d':m.wet?'#83aaa5':m.time==='sunset'?'#aa9b9c':'#8fb9a5');
    for(let i=0;i<29;i++){
      const x=i*21-4,y=76+(i*17)%15,w=16+(i*7)%8;
      r(x,y,w,35,m.time==='night'?'#68817e':'#d7d5b1');
      poly([[x-3,y],[x+5,y-7],[x+w-6,y-8],[x+w+4,y-1]],m.time==='night'?'#405a62':'#698e8a');
      r(x+4,y+6,3,6,m.time==='night'&&i%3===0?'#ddba81':'#a8b49b');
    }
    line(0,48,86,57,'#456c6a');line(86,57,171,49,'#456c6a');line(386,40,473,49,'#456c6a');line(473,49,560,37,'#456c6a');
  }
  function flowers(g,s){
    const m=describe(s),{r,line,oval,poly}=brush(g);
    let seed=1645;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
    // Broad flowering boughs make a foreground frame around the lower, tiled shop.
    line(1,154,8,85,'#5d5b43',5);line(9,93,54,51,'#645b44',3);line(11,92,-6,54,'#645b44',4);
    const color=m.time==='night'?['#697888','#a4959c','#c2b0ad']:m.blossoms;
    for(const [x,y,rx,ry] of [[1,70,30,19],[28,61,25,17],[49,47,22,13],[4,96,23,16],[72,41,13,9]]){
      oval(x,y,rx,ry,color[0]);oval(x-3,y-4,rx*.9,ry*.8,color[1]);
      for(let i=0;i<Math.floor(rx*ry/9);i++){
        const a=rand()*Math.PI*2,rad=Math.sqrt(rand()),xx=x+Math.cos(a)*rx*rad,yy=y+Math.sin(a)*ry*rad;
        const n=Math.floor(rand()*3);r(xx,yy,3+Math.floor(rand()*4),2+Math.floor(rand()*3),color[n]);
        if(i%4===0){r(xx+2,yy-1,2,1,'#fff1d0');r(xx+3,yy+2,1,1,'#e9b580')}
      }
    }
    poly([[549,197],[543,151],[543,104],[551,91],[553,103],[550,148],[557,196]],'#52634d');line(548,121,513,91,'#55634c',4);
    for(const [x,y,rx,ry] of [[550,95,25,24],[527,85,23,19],[513,103,17,14],[559,124,20,19]]){
      oval(x,y,rx,ry,m.leaf[0]);
      for(let i=0;i<rx*ry/10;i++){
        const a=rand()*6.28,rad=Math.sqrt(rand()),xx=x+Math.cos(a)*rx*rad,yy=y+Math.sin(a)*ry*rad;
        r(xx,yy,5,3,m.leaf[Math.min(4,1+Math.floor(rand()*4))]);
        if(i%7===0&&m.day%3===2){oval(xx,yy,3,2,'#e8c46d');r(xx-1,yy-1,2,1,'#ffe5a2')}
      }
    }
    for(let i=0;i<32;i++){
      const x=i*41%551+3,y=239+i*23%53;
      r(x,y,2,1,color[1]);if(i%3===0)r(x+2,y+1,1,1,color[2]);
    }
    for(const [x,y] of [[7,280],[31,291],[551,280],[529,294]]){
      for(let i=0;i<8;i++){line(x,y,x-10+i*3,y-9-i%3*4,m.leaf[2],2);r(x-12+i*3,y-11-i%3*4,5,2,m.leaf[3])}
    }
  }
  function details(g,s){
    const m=describe(s),{r,line,oval,poly}=brush(g);
    const current=s.events?.current;
    const busy=current&&['offered','active'].includes(current.status)?current.id:null;
    // Light and shade pick out real doorways, shuttered rooms, and the kitchen.
    if(m.time==='morning'||m.time==='noon'){
      poly([[80,174],[114,172],[198,243],[145,252]],'#ffe2a13d');
      poly([[399,149],[433,143],[518,223],[476,230]],'#f7d59738');
      for(let i=0;i<11;i++)oval(11+i*10,231+i%4*5,7+i%4,2,m.shade+'18');
    }
    if(m.time==='noon'){
      poly([[23,195],[40,196],[144,273],[112,279]],'#386d622e');
      for(let i=0;i<12;i++){const x=72+i*10%81,y=245+i*7%28;oval(x,y,8,3,'#2d665c24')}
      // Two schoolchildren linger by the flower shop in the lunch-hour sun.
      walker(g,27,249,1.2,2,false);g.save();g.translate(64,258);g.scale(.72,.72);walker(g,0,0,2,1,false);g.restore();
      line(71,242,77,232,'#ad8c48',1);oval(77,229,4,5,'#efbe68');r(76,226,2,2,'#fbe6b2');
    }
    if(m.time==='sunset'){
      poly([[447,218],[460,217],[532,270],[515,276]],'#75576b38');
      for(let i=0;i<8;i++)oval(485+i*6,258+i%4*3,9,2,'#73556724');
      r(509,130,12,16,'#a96b63');r(510,131,10,14,'#e4be95');line(511,135,517,133,'#b27d69');
    }
    const sign=s.recommendations?.topping;
    const specials={tomato:'#d96e4f',mushroom:'#6b995a',pork:'#a95c44',tofu:'#d7b165'};
    if(sign){
      r(286,198,16,14,'#eddbac');r(287,199,14,12,'#4e6d5a');oval(294,205,5,3,specials[sign]);r(291,209,7,1,'#eed7a1');
    }
    // Drying linen, a produce basket and doorstep flowers change with the weather.
    if(!m.wet&&m.time!=='night'){
      line(456,111,556,100,'#737963');
      for(let i=0;i<4;i++){const x=461+i*21,y=111-i*2;r(x,y,15,20+i%2*7,['#d2bbcf','#e8d6a1','#79a6a2','#f2e8c9'][(i+m.day)%4]);r(x+3,y+1,1,15,'#ffffff30');r(x+1,y-2,2,3,'#765e45');r(x+12,y-2,2,3,'#765e45')}
    }else{
      r(455,119,34,14,'#4c6d6b');r(456,120,32,12,'#d7c69f');r(459,123,23,1,'#8f8c6b');r(459,127,18,1,'#8f8c6b');
    }
    oval(80,249,21,4,'#857b5b4d');poly([[63,238],[90,238],[97,247],[60,247]],'#8e6848');r(63,240,29,7,'#bd975f');r(64,241,28,1,'#e1bb78');
    for(let i=0;i<11;i++){const x=65+i*13%26,y=238+i*7%6;oval(x,y,3,2,(m.day%2?['#cf7050','#e9a348','#bd573f']:['#9aa850','#bdc36e','#6f954e'])[i%3]);r(x,y-2,2,1,'#71824b')}
    if(m.wet){
      for(const [x,y,w] of [[93,260,32],[195,276,40],[338,287,45],[458,273,26]]){
        oval(x,y,w,3,'#6b9b9e88');r(x-w+7,y-1,w,1,'#cee2cc');r(x+1,y+2,w-7,1,'#a8c8ba');
      }
      // Reflections stay broken by the stone joints.
      for(let i=0;i<12;i++){const y=230+i*4;r(115+i%3*2,y,21-i*.7,1,'#d5dcad65');r(267-i%4,y+3,27-i*.9,1,'#dfbb7a50')}
    }
    if(busy==='flowers'){
      line(10,149,91,141,'#3e6e56');for(let i=0;i<8;i++){const x=13+i*10,y=148-i;oval(x,y,4,3,i%2?'#f4b3b2':'#d8768a');r(x,y-1,1,2,'#f6dfaf')}
    }
    if(busy==='lantern'||busy==='cinema'){
      line(13,38,107,49,'#74664d');line(397,40,552,55,'#74664d');
      for(const [x,y] of [[29,41],[70,46],[419,43],[459,47],[499,51],[540,54]]){
        r(x,y,1,6,'#6a5e4b');oval(x,y+11,5,6,'#ad4d45');oval(x+1,y+10,3,5,'#f2b56a');r(x-3,y+16,7,2,'#7d4838');r(x,y+18,1,3,'#dfa765');
      }
    }
    if(busy==='radio'){r(301,147,20,9,'#5b4f3e');r(302,148,18,7,'#c28c58');for(let i=0;i<5;i++)r(304+i*2,149,1,5,'#685c48');r(315,150,3,2,'#f5dfac')}
    if(m.time==='sunset'){
      poly([[450,22],[456,23],[263,231],[209,243]],'#ffd99513');
      poly([[493,28],[503,28],[434,239],[383,245]],'#ffd99516');
    }
  }
  function lighting(g,s){
    const m=describe(s),{r,oval,poly}=brush(g);
    if(m.tint)r(0,0,W,H,m.tint);
    if(m.wet)r(0,0,W,H,'rgba(30,76,103,.28)');
    const lit=m.time==='night'||m.time==='sunset'||m.wet;
    if(!lit)return;
    const night=m.time==='night';
    const halo=(x,y,rx,ry)=>{
      oval(x,y,rx,ry,'#ffd9940e');oval(x,y,rx*.72,ry*.72,'#ffd79018');oval(x,y,rx*.4,ry*.5,'#ffe6a92b');
    };
    halo(257,170,106,57);
    r(174,140,168,45,night?'#f4bd633d':'#f1ca6c0c');r(175,183,166,3,'#e3af69');r(180,187,158,1,'#ffdd8c');
    for(const [x,y] of [[241,150],[289,150]]){
      halo(x,y,22,25);r(x-5,y-1,11,2,'#ffcc77');r(x-3,y+1,7,1,'#fff0b6');
      poly([[x-4,y+3],[x+4,y+3],[x+22,189],[x-22,189]],'#ffcf7224');
    }
    halo(134,164,35,48);r(117,135,13,48,night?'#f3c581ba':'#ecd3a24d');r(138,135,11,48,night?'#edbf79ab':'#e9cea23a');
    for(const y of [145,162])r(115,y,38,2,'#9b7d50');r(132,132,3,55,'#7f6851');
    poly([[112,194],[153,194],[198,248],[100,252]],night?'#f7c46f3b':'#f5ce901c');
    halo(45,185,37,42);r(20,170,17,25,night?'#e9a877aa':'#f2c08822');r(44,170,18,25,night?'#ffc37ca6':'#f2c08822');
    halo(503,179,23,30);r(493,168,10,18,'#ffd89088');r(506,168,9,18,'#d7b58066');
    halo(447,117,20,25);oval(447,117,4,6,'#f6b76b');r(446,115,2,4,'#fff0b4');
    r(197,93,122,1,'#d5bd72');r(200,107,116,1,'#b79557');
    const loft=s.estate?.placements?.loft;
    if(loft){for(const x of [143,213,287,356]){halo(x,65,25,27);r(x-10,53,7,23,'#f5cf8890');r(x+5,53,7,23,'#f9d48a90')}}
    if(s.lampLit){
      const item=window.ShopEstate?.layout(s).find(v=>v.id==='lamp');
      if(item){const x=item.x*W,y=item.y*H-16;halo(x,y,28,37);poly([[x-4,y+8],[x+4,y+8],[x+28,249],[x-25,249]],'#ffd28218');oval(x,y,4,6,'#ffd182')}
    }
  }
  function cat(g,x,y,time,reaction=false){
    const {r,line,oval,poly}=brush(g),step=Math.sin(time*3);
    oval(x,y,11,2,'#50665535');oval(x-1,y-5,8,4,'#b56d43');oval(x,y-7,8,4,'#dd9a59');r(x-5,y-7,3,2,'#efc07e');r(x-1,y-5,2,2,'#9c5b36');
    const head=x+7;oval(head,y-9,5,4,'#e7af6b');poly([[head-5,y-11],[head-4,y-17],[head,y-12]],'#bb7644');poly([[head+1,y-12],[head+5,y-16],[head+5,y-9]],'#d49558');
    r(head-3,y-14,1,2,'#e9ba92');r(head+3,y-14,1,2,'#efc59b');
    const blinking=mod(time,8)>7.55;r(head-1,y-9,blinking?2:1,1,'#57463b');r(head+3,y-9,blinking?2:1,1,'#57463b');r(head+1,y-7,1,1,'#ad7156');
    line(head-3,y-6,head-6,y-7,'#f4d6a0');line(head+4,y-6,head+7,y-7,'#f4d6a0');
    line(x-8,y-5,x-13,y-8-Math.round(step),'#d48b4e',3);line(x-13,y-8-Math.round(step),x-14,y-12,'#eab16c',2);
    r(x-5,y-2,4,2,'#f0bf7f');r(x+4,y-2,4,2,'#f0bf7f');
    if(reaction){const yy=y-27-Math.round(Math.sin(time*2)*2);r(head-3,yy,3,3,'#cd6e78');r(head+1,yy,3,3,'#cd6e78');poly([[head-3,yy+3],[head+4,yy+3],[head,yy+7]],'#de8b91')}
  }
  function walker(g,x,y,t,kind,wet){
    const {r,line,oval,poly}=brush(g),stride=Math.round(Math.sin(t*5)*2),face='#f0c3a0';
    const outfits=[['#638d91','#dfb870'],['#a86970','#83a397'],['#c49654','#566f77'],['#758963','#e6c88c']];
    const [coat,bag]=outfits[kind%4];
    oval(x,y,9,2,'#49666535');
    line(x-3,y-9,x-4+stride,y-1,'#48595b',3);line(x+2,y-9,x+3-stride,y-1,'#435657',3);
    r(x-7+stride,y,6,2,'#35464c');r(x+1-stride,y,6,2,'#35464c');
    poly([[x-5,y-23],[x+4,y-23],[x+7,y-9],[x-6,y-8]],coat);r(x-3,y-22,3,11,'#ffffff20');
    line(x-5,y-21,x-7-stride,y-13,coat,3);line(x+4,y-20,x+7+stride,y-15,face,2);
    r(x-4,y-31,9,10,'#51483d');r(x-3,y-28,8,7,face);r(x+3,y-26,1,1,'#444139');r(x-4,y-32,8,4,'#4d493e');
    r(x-7,y-15,7,8,bag);r(x-6,y-14,4,1,'#f4d29a');line(x-3,y-23,x-3,y-13,'#806d50');
    if(wet){
      line(x+8,y-16,x+8,y-39,'#7f714d');
      poly([[x-10,y-36],[x-6,y-43],[x+7,y-49],[x+18,y-43],[x+25,y-36],[x+17,y-38],[x+10,y-35],[x+1,y-38]],kind%2?'#d9b456':'#6896a0');
      line(x+7,y-47,x+9,y-37,'#e4dba455');line(x+7,y-47,x-2,y-37,'#f5e1ad66');r(x+7,y-51,2,3,'#61726a');
    }else if(kind===3){r(x-6,y-32,14,2,'#d6b16a');r(x-3,y-35,8,3,'#ead294')}
  }
  function moving(g,s,t,effect){
    const m=describe(s),{r,line,oval,poly}=brush(g);
    if(s.alley?.market?.stage==='show')window.AlleyArt?.streetMovie(g,s,t,true);
    cat(g,58,244,t,effect?.kind==='cat'&&effect.until>t);
    const steaming=!m.closed;
    if(steaming)for(let j=0;j<8;j++){
      const age=mod(t*.46+j*.17,1),x=202+Math.sin(age*6+j)*3+j%2*4,y=171-age*25;
      const a=Math.round((1-age)*90).toString(16).padStart(2,'0');r(x,y,2,3,'#fff1cf'+a);r(x+2,y-2,2,2,'#fff1cf'+a);
    }
    // The glass wind bell is the second small detail players can touch.
    const ringing=effect?.kind==='bell'&&effect.until>t,angle=Math.sin(t*(ringing?13:1.8))*(ringing?4:1);
    line(334,135,334+angle,140,'#758371');oval(334+angle,143,3,3,'#abc8b0');r(333+angle,141,2,3,'#e7e5bc');line(334+angle,146,335+angle,150,'#a38854');r(333+angle,150,4,7,'#e8d4a7');r(334+angle,152,1,3,'#8e9c80');
    if(ringing){line(324,140,322,138,'#e8cf88');line(344,141,347,139,'#e8cf88')}
    if(m.wet){
      for(let i=0;i<83;i++){
        const x=mod(i*83-t*17,570)-5,y=mod(i*53+t*(82+i%3*14),310)-10;
        if(x>91&&x<444&&y>30&&y<227)continue;
        line(x,y,x-1,y+4,i%3?'#e2e6d65c':'#f1ebd380');
      }
      for(let i=0;i<7;i++){
        const age=mod(t*.9+i*.19,1),x=mod(i*83+47,535)+8,y=249+i*7%39;
        g.globalAlpha=(1-age)*.65;g.strokeStyle='#d1e6d4';g.lineWidth=1;g.beginPath();g.ellipse(Math.round(x),y,2+age*7,1+age*2,0,0,6.28);g.stroke();g.globalAlpha=1;
      }
      for(let i=0;i<4;i++)r(97+i*97,137+mod(t*22+i*13,40),1,3,'#d5e1d57a');
    }else if(m.time==='night'){
      for(let i=0;i<6;i++){
        const x=17+i*103+Math.sin(t*.5+i)*6,y=237+Math.sin(t*.6+i*2)*8,alpha=.25+(Math.sin(t*1.8+i)+1)*.25;
        r(x-2,y-2,5,5,'rgba(213,232,164,'+alpha*.14+')');r(x,y,1,2,'rgba(238,243,179,'+alpha+')');
      }
    }else{
      for(let i=0;i<11;i++){
        const x=mod(13+i*79+t*(5+i%3),580)-10,y=mod(i*47+t*(4+i%2),300);
        if(x>100&&x<420&&y>65&&y<222)continue;
        r(x,y,2,i%3?1:2,i%2?'#f8c3b4bd':'#ffe2bdc4');r(x-1,y+1,1,1,'#c97d889a');
      }
      const birdX=mod(t*10+29,720)-80,birdY=20+Math.sin(t*.3)*4,wing=Math.sin(t*6)>0?-2:1;
      for(let j=0;j<2;j++){line(birdX+j*15-3,birdY+j*6+wing,birdX+j*15,birdY+j*6,'#4b7777');line(birdX+j*15,birdY+j*6,birdX+j*15+3,birdY+j*6+wing,'#4b7777')}
    }
    const cycle=mod(t+(m.day*7)+(s.servedToday||0)*4,38);
    if(cycle<22&&!m.closed){
      const direction=m.day%2?1:-1,x=direction===1?-22+cycle*28:582-cycle*28;
      g.save();if(direction<0){g.translate(x*2,0);g.scale(-1,1)}
      walker(g,x,278,t,m.day%4,m.wet);g.restore();
    }
    if(s.phase==='served'&&!m.closed){
      const y=186-Math.sin(t*2)*2;r(269,y,2,2,'#c27568');r(273,y,2,2,'#c27568');poly([[269,y+2],[275,y+2],[272,y+5]],'#cf8c74');
    }
  }
  let live=null;
  function stop(){
    if(!live)return;cancelAnimationFrame(live.frame);live.frame=0;
  }
  function show({canvas,overlay,state,room=false,motion=true}){
    stop();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const m=describe(state),still=room||!motion||reduced;
    const base={...state,weather:m.weather,evening:m.closed,view:room?'home':'street',live:!room,timeOfDay:m.time};
    window.drawShop(canvas,base);
    overlay.width=W;overlay.height=H;
    const ctx=overlay.getContext('2d');ctx.imageSmoothingEnabled=false;
    const start=performance.now();
    live={canvas,overlay,state:base,room,frame:0,start,effect:null,motion:!still};
    const entry=live;
    function frame(now){
      if(live!==entry)return;
      if(document.hidden||document.querySelector('dialog[open]')||canvas.closest('[hidden]')){stop();return}
      if(!entry.last||now-entry.last>=100){
        ctx.clearRect(0,0,W,H);moving(ctx,base,still?0:(now-start)/1000,entry.effect);entry.last=now;
      }
      if(entry.motion)entry.frame=requestAnimationFrame(frame);
    }
    if(!room){if(still){ctx.clearRect(0,0,W,H);moving(ctx,base,0,null)}else entry.frame=requestAnimationFrame(frame)}
  }
  function react(kind){
    if(!live||live.room)return;
    const t=(performance.now()-live.start)/1000;
    live.effect={kind,until:t+4};
    if(!live.motion){
      const g=live.overlay.getContext('2d');g.clearRect(0,0,W,H);moving(g,live.state,0,{kind,until:4});
    }
  }
  window.StreetLife={describe,sky,flowers,details,lighting,cat,show,stop,react};
})();
