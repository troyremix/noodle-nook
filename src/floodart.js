(() => {
  'use strict';
  const W=520,H=268;
  const points={room:[96,166],hall:[223,166],pier:[374,178]};
  const getTools=g=>window.EstateArt.tools(g);
  const ramp=(g,y,h,colors)=>{
    const gradient=g.createLinearGradient(0,y,0,y+h);
    colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color));
    g.fillStyle=gradient;g.fillRect(0,y,W,h);
  };
  function light(g,x,y,r,color){
    const glow=g.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,color);glow.addColorStop(1,'rgba(247,176,91,0)');
    g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2);
  }
  function lantern(g,t,x,y,size=1){
    const {r,l,o}=t;
    light(g,x,y+4,16*size,'rgba(255,164,67,.26)');
    l(x,y-9*size,x,y-2*size,'#5c4e41');
    o(x,y+4*size,4*size,6*size,'#ad5f3d');
    o(x,y+3*size,3*size,5*size,'#ed9a50');
    r(x-2*size,y,3*size,6*size,'#ffdb87');
    r(x-3*size,y-2*size,7*size,size,'#59493c');
    r(x-3*size,y+9*size,7*size,size,'#664b3c');r(x,y+10*size,size,4*size,'#d89754');
  }
  function hills(t,base,rough,color){
    const pts=[[-10,base]];
    for(let x=-10;x<W+22;x+=7){
      const y=base+Math.sin(x*.018+rough)*9+Math.sin(x*.053+rough*2)*4+
        Math.sin(x*.127+rough)*2+Math.cos(x*.009+rough)*7;
      pts.push([x,Math.round(y)]);
    }
    t.p([...pts,[W+20,151],[-10,151]],color);
  }
  function stormCloud(t,x,y,w,deep){
    const {p,r}=t;
    const top=[],bottom=[];
    for(let j=0;j<=16;j++){
      const a=j/16,bulge=Math.sin(a*Math.PI),xx=x+a*w;
      top.push([xx,y-bulge*(10+Math.sin(j*1.7)*3)]);
      bottom.push([xx,y+bulge*(5+Math.sin(j*.93)*3)]);
    }
    p(top.concat(bottom.reverse()),deep?'#294452':'#536f7899');
    for(let j=0;j<13;j++){
      const xx=x+w*(j+1)/15,yy=y+Math.sin((j+1)*Math.PI/15)*5;
      r(xx,yy,4+(j*7)%12,1,deep?'#55717a70':'#8ba29d50');
    }
  }
  function sky(g,t,dawn,level){
    const {r,l,o,p}=t;
    ramp(g,0,169,dawn?['#527b83','#b6b4a0','#edc698']:['#152d3e','#355868','#72908d']);
    const mx=389,my=49;
    const bloom=g.createRadialGradient(mx,my,4,mx,my,62);
    bloom.addColorStop(0,dawn?'#ffd59372':'#d0d7ba43');bloom.addColorStop(1,'#d4cdab00');
    g.fillStyle=bloom;g.fillRect(mx-63,my-63,126,126);
    o(mx,my,13,13,dawn?'#f1cf99':'#a7bbb0');o(mx-1,my-2,11,10,dawn?'#ffdda0':'#b8c7b7');
    for(let i=0;i<28;i++){
      const x=(i*113)%572-32,y=11+(i*37)%71,w=13+(i*17)%48;
      r(x,y,w,1,dawn?'#efcda668':'#a1b7b12e');
      if(i%3===0)r(x+6,y+2,w*.6,2,dawn?'#c2b9a27a':'#263e4d48');
    }
    p([[311,50],[344,48],[362,49],[379,46],[394,47],[406,50],[433,51],[447,54],[408,53],[386,54],[355,52]],dawn?'#c3b99f':'#6c8788');
    if(!dawn){
      stormCloud(t,-38,32,151,true);stormCloud(t,83,18,170,true);stormCloud(t,255,29,117,false);
      stormCloud(t,412-level*12,45+level,142,level>1);stormCloud(t,187,54,72,false);
      for(let i=0;i<36;i++){const x=368+(i*13)%158;r(x-i%3,64+(i*11)%19,1,7+(i*3)%14,'#8ca6a312')}
    }
    hills(t,92,1,dawn?'#98a49c':'#668084');hills(t,110,3,dawn?'#849990':'#506e75');
    hills(t,126,5,dawn?'#647f78':'#365760');
    r(0,141,W,H-141,dawn?'#849c95':'#5b7980');
    for(let i=0;i<19;i++){
      const x=273+i*14+(i*5)%8,y=125+(i*11)%9;
      r(x,y,9,6,'#34535a');p([[x-2,y],[x+2,y-3],[x+8,y-3],[x+11,y+1]],'#274750');
      if(i%3!==1)r(x+2,y+2,2,2,'#d6ad70');
    }
    // Three arches carry the last lamps along the far bank.
    const archY=x=>128-Math.sin((x-306)/223*Math.PI)*21;
    for(let x=306;x<W;x++){
      const y=Math.round(archY(x)),span=(x-306)%69;
      const underside=151-Math.sin(Math.PI*span/69)*22;
      r(x,y,1,Math.max(2,underside-y),dawn?'#6b827f':'#3e5d66');r(x,y,1,2,'#92a098');
      r(x,underside-3,1,3,'#718887');if(span%8===1)r(x,underside-5,1,3,'#92a198');
    }
    for(let i=0;i<97;i++){
      const x=308+(i*47)%211,y=Math.round(archY(x))+4+(i*13)%12;
      const underside=151-Math.sin(Math.PI*((x-306)%69)/69)*22;
      if(y+2<underside)r(x,y,2+(i*5)%5,1,i%4?'#8e9e932e':'#2d515c75');
    }
    for(let x=310;x<W;x+=13){
      const y=archY(x);r(x,y-5,2,6,'#6d817d');l(x,y-4,x+13,archY(x+13)-4,'#778c85');
    }
    for(const x of [331,424,499]){const y=archY(x);r(x,y-11,1,11,'#53665e');r(x-1,y-12,3,4,'#edba77')}
    ramp(g,149,H-149,dawn?['#789390','#9aab96','#527b7b']:['#587a81','#4d6f79','#315364']);
    for(let i=0;i<130;i++)r((i*97)%W,150+(i*17+i%11)%65,3+i%13,1,i%3?'#a7bbb546':'#29495458');
  }
  function roof(t,x,y,w,h){
    const {p,r,l}=t,edge=y+h;
    p([[x-9,edge-5],[x+3,edge-4],[x+13,edge-9],[x+30,y+2],[x+31,y-1],[x+w-33,y],[x+w-18,edge-11],
      [x+w-4,edge-5],[x+w+10,edge-8],[x+w+5,edge],[x+w-10,edge+4],[x+12,edge+5],[x-5,edge+1]],'#173039');
    p([[x-6,edge-5],[x+6,edge-6],[x+19,edge-13],[x+31,y+1],[x+w-33,y+1],[x+w-19,edge-12],
      [x+w-3,edge-6],[x+w+7,edge-8],[x+w-5,edge-1],[x+11,edge+1]],'#42616a');
    const runs=Math.floor(w/6);
    for(let i=0;i<runs;i++){
      const q=i/runs,top=x+30+q*(w-62),foot=x+4+q*(w-8),bow=Math.abs(q-.5)*7;
      l(top,y+2,foot,edge-bow,i%3?'#57747a':'#78918b');
      l(top+2,y+3,foot+2,edge-bow,'#304c57');
      r(foot,edge-bow+1,3,2,'#263f49');r(foot,edge-bow,2,1,'#88a19a');
    }
    for(let row=1;row<4;row++){
      const k=row/4,pad=29*(1-k)+5;
      l(x+pad,y+k*h,x+w-pad,y+k*h,'#4a656b');
    }
    r(x+28,y-2,w-57,2,'#80a097');r(x+30,y-3,w-61,1,'#9da99a');
    for(let i=0;i<Math.floor(w/9);i++){
      const k=i/Math.floor(w/9),xx=x+8+k*(w-14),yy=edge-Math.abs(k-.5)*6;
      r(xx,yy,3,1,i%3?'#afbcac':'#899f99');r(xx+1,yy+1,1,2,'#587177');
    }
    p([[x+27,y],[x+22,y-5],[x+21,y-8],[x+24,y-7],[x+30,y-2]],'#637e7c');
    p([[x+w-32,y],[x+w-25,y-7],[x+w-24,y-5],[x+w-28,y]],'#738c85');
    l(x-9,edge-6,x-2,edge-4,'#b0ad91');l(x+w,edge-5,x+w+9,edge-8,'#acb29a');
  }
  function windowBay(g,t,x,y,w,h,lit){
    const {r,l}=t;
    r(x-2,y-2,w+4,h+5,'#2d3839');r(x,y,w,h,lit?'#c68c59':'#5f817f');
    r(x+2,y+1,w-4,h*.54,lit?'#edbf79':'#829c91');r(x+3,y+2,w-6,2,lit?'#f8d498':'#9aada0');
    for(let k=1;k<4;k++)r(x+Math.floor(k*w/4),y,2,h,lit?'#775b45':'#405c60');
    for(const k of [.3,.7])r(x,y+Math.round(h*k),w,1,lit?'#8c694d':'#4d696a');
    l(x-3,y+h+2,x+w+3,y+h+2,'#ae9676',2);
    if(lit)light(g,x+w*.52,y+h*.5,w*.95,'rgba(246,169,79,.11)');
  }
  function willow(t,x,y){
    const {p,o,l,r}=t;
    p([[x-8,y],[x-3,y-44],[x-13,y-80],[x-9,y-90],[x+3,y-56],[x+13,y-83],[x+17,y-84],[x+7,y-43],[x+4,y]],'#263e40');
    for(let i=0;i<23;i++){
      const a=i*1.68,px=x+Math.cos(a)*(14+(i%3)*9),py=y-95+Math.sin(a)*11;
      o(Math.round(px),Math.round(py),12+i%8,8+i%5,i%3?'#284a4a':'#355756');
    }
    for(let i=0;i<60;i++){
      const sx=x-42+(i*29)%83,sy=y-103+(i*17)%22,h=14+(i*13)%47,lean=4+(i%5);
      const c=['#355b55','#395f58','#51736a','#294d4c','#698578'][i%5];
      l(sx,sy,sx-lean,sy+h*.7,c);l(sx-lean,sy+h*.7,sx-lean+2,sy+h,c);
      for(let j=3;j<h;j+=6)r(sx-lean*j/h-2,sy+j,3,1,c);
    }
  }
  function chest(t,x,y,wet){
    const {r}=t;
    r(x,y,14,8,'#473e34');r(x+1,y,12,5,wet?'#695f50':'#b88758');r(x+1,y-1,13,2,wet?'#84938a':'#dfb77a');
    r(x+3,y,2,7,'#665c45');r(x+10,y,1,7,'#665c45');r(x+6,y+2,2,2,'#e2bf78');
  }
  function person(t,x,y,k,umbrella=false){
    const {r,p,l}=t,coats=['#ba7857','#6d9992','#b19b68','#9a8090','#718eae'];
    r(x-3,y-1,2,3,'#253c42');r(x+2,y-1,2,3,'#263c40');r(x-3,y-7,6,6,coats[k%5]);
    r(x-2,y-11,5,4,'#cbae89');r(x-3,y-12,6,2,'#374644');r(x-4,y-6,2,4,coats[k%5]);
    if(umbrella){
      l(x+2,y-14,x+2,y-5,'#a69570');p([[x-10,y-12],[x-7,y-16],[x-1,y-19],[x+4,y-18],[x+11,y-12]],coats[k%5]);
      r(x-10,y-12,21,1,'#465653');l(x,y-18,x-4,y-13,'#d0c29a');l(x+1,y-18,x+6,y-13,'#d1b894');
      r(x-2,y-20,3,1,'#d5c39a');
    }
  }
  function house(g,t,w,v){
    const {r,l,p,text}=t;
    // The taller booking hall sits behind a low, open-sided riverside wing.
    r(161,81,118,82,'#81765f');p([[279,81],[299,91],[298,163],[279,170]],'#574f46');
    r(165,82,110,28,'#a49778');r(168,103,105,4,'#7d745f');
    windowBay(g,t,179,87,27,19,true);windowBay(g,t,221,87,28,19,true);
    for(const x of [163,213,273])r(x,79,4,31,'#604f40');
    roof(t,149,57,151,28);
    r(70,127,91,41,'#958970');r(70,147,91,20,'#847b65');
    for(let i=0;i<38;i++){const x=72+(i*37)%86,y=130+(i*17)%31;r(x,y,2+i%5,1,i%3?'#b8a68469':'#645e5157')}
    windowBay(g,t,79,130,28,23,true);windowBay(g,t,118,131,25,17,false);
    roof(t,55,101,117,27);
    r(148,124,145,47,'#7e715e');r(154,130,132,35,'#454a43');
    windowBay(g,t,164,131,24,22,true);windowBay(g,t,249,129,25,24,true);
    r(199,126,39,39,'#493e35');r(203,127,30,36,'#9b7552');windowBay(g,t,206,130,22,16,true);
    for(const x of [150,194,239,284]){r(x,124,4,44,'#5c4639');r(x,125,1,41,'#ae8964')}
    roof(t,137,99,166,29);
    r(187,119,61,13,'#504736');r(189,119,57,11,'#294b4e');r(190,120,55,1,'#aa9a70');
    text('河 畔 客 栈',218,120,8,'#f1ce83');
    for(const x of [152,194,243,285])lantern(g,t,x,132,.8);
    for(const [x,y] of [[158,142],[278,142]]){r(x,y,3,11,'#514f40');r(x,y+1,3,2,'#c5a772');r(x,y+5,3,1,'#a58e64')}
    for(let i=0;i<9;i++){const x=68+i*9;r(x,125+(i%2),2,2,'#afb3a06e');if(i%3===0)r(x,129,1,5,'#a6c0b76e')}
    r(294,131,2,30,'#455550');r(296,150,6,2,'#9f9678');r(300,151,1,9,'#bfd0bd9c');
    for(const x of [69,294]){r(x,158,9,5,'#645d47');r(x+1,157,7,1,'#ac936b');p([[x+3,157],[x,150],[x+4,153],[x+6,148],[x+7,156]],'#536d58')}
    r(68,164,235,6,'#61584d');r(67,163,238,2,'#b39d7b');
    for(let i=0;i<8;i++)r(71+i*30,170,4,9,'#4f534c');
    // Visible contents follow dispatches throughout the night.
    for(let i=0;i<2-v.dry;i++)chest(t,114+i*16,157,i<v.damaged);
    for(let i=0;i<v.dry;i++)chest(t,258+i*16,99,false);
    for(let i=0;i<v.beds;i++){const x=161+i*20;r(x,157,15,3,'#9da98f');r(x+1,156,4,2,'#d8c9a4');r(x,160,2,3,'#554b3d');r(x+13,160,2,3,'#554b3d')}
    for(let i=0;i<v.roof;i++)person(t,177+i*18,163,i);
    if(w.guest)person(t,v.evacuated?267:100,v.evacuated?101:163,1);
    if(w.cots&&!v.beds){for(let i=0;i<3;i++)r(255,162-i*2,22,1,'#aeb59c')}
  }
  function stairs(t,w){
    const {r,l,p}=t;
    p([[0,195],[64,190],[262,177],[351,171],[355,188],[267,199],[0,217]],'#4c6464');
    for(let i=0;i<63;i++){
      const x=(i*53)%347,y=201-x*.065+(i%3)*3;
      r(x,y,6+(i*7)%14,2,i%3?'#7d8780':'#687d78');r(x+1,y,6+i%8,1,'#9ba18a');
    }
    p([[0,174],[78,168],[263,168],[301,156],[337,167],[357,181],[322,191],[0,207]],'#68776f');
    for(let i=0;i<102;i++){
      const x=(i*89)%330,y=175+(i*17)%18;if(x>270&&y>184)continue;
      r(x,y,3+(i*7)%14,1,i%3?'#afbaa282':'#455f5f73');
    }
    for(let i=0;i<12;i++){const x=75+i*14;l(x,181,x+8,182,'#bec0a15c');r(x+5,184,5,1,'#bec0a14c')}
    for(let i=0;i<3;i++){
      const x=252+i*10,y=180+i*10,wid=83-i*7;
      p([[x,y],[x+wid,y-2],[x+wid+8,y+3],[x+6,y+6]],'#a4a38c');
      p([[x+6,y+6],[x+wid+8,y+3],[x+wid+8,y+9],[x+6,y+12]],'#637876');
      l(x+7,y+6,x+wid+7,y+3,'#cfbfa0');r(x+26,y+6,1,4,'#536b6c');
    }
    if(w.sill){r(75,164,66,3,'#c5ac83');r(76,167,64,2,'#7f725c')}
  }
  function boat(g,t,x,y,party){
    const {r,l,p}=t;
    p([[x-37,y-8],[x-23,y-4],[x+24,y-4],[x+42,y-11],[x+35,y-3],[x+22,y+2],[x-22,y+3],[x-32,y]],'#263e43');
    p([[x-36,y-8],[x-21,y-5],[x+22,y-6],[x+39,y-10],[x+31,y-5],[x+21,y-3],[x-22,y]],'#b08962');
    p([[x-16,y-7],[x-15,y-18],[x-9,y-23],[x+3,y-24],[x+14,y-19],[x+18,y-7]],'#596d66');
    p([[x-14,y-8],[x-13,y-17],[x-7,y-21],[x+3,y-22],[x+12,y-17],[x+15,y-8]],'#ab9871');
    for(const k of [-10,-4,3,9])l(x+k,y-20+Math.abs(k)*.21,x+k+4,y-8,'#736f57');
    for(let i=0;i<Math.min(2,party);i++)person(t,x-24+i*7,y-5,i);
    l(x+22,y-23,x+23,y-5,'#796851');lantern(g,t,x+21,y-20,.55);
    l(x-25,y-15,x-12,y+7,'#bca37c',2);
  }
  function base(canvas,w,v,history){
    const g=canvas.getContext('2d'),t=getTools(g),{r,l,p}=t;
    const tide=window.RiverInn.flood.tides[w.profile],dawn=v.turn===4;
    sky(g,t,dawn,v.level);willow(t,29,171);house(g,t,w,v);stairs(t,w);
    const line=[213,201,191,181][v.level],depth=H-line;
    ramp(g,line,depth,dawn?['#849b91','#668a86','#466c71']:['#52767c','#355966','#1f414e']);
    g.save();g.globalAlpha=.30;
    for(let i=1;i<depth;i+=2){
      const shift=Math.round(Math.sin(i*.75)*Math.min(5,1+i*.07));
      g.drawImage(canvas,0,line-i,W,2,shift,line+i,W,2);
    }
    g.restore();
    for(let i=0;i<198;i++){
      const xx=(i*107+Math.floor(i/7)*9)%W,yy=line+(i*31+i%9)%depth;
      r(xx,yy,3+(i*11)%21,1,i%4?'#a3c0b341':'#193e4c71');
    }
    for(const [x,n] of [[96,23],[151,36],[218,56],[243,39],[284,32]]){
      for(let j=0;j<n;j+=3)r(x+Math.sin(j*1.7)*j*.17,line+j,2+((j*3+x)%9),1,j%2?'#f5c784ae':'#e0aa7388');
    }
    for(let i=0;i<19;i++)r(260+(i*17)%81,line+(i*7)%5,2+i%4,1,'#c1d4c1b0');
    // The stone treads disappear individually as the river climbs the gauge.
    const gx=331;r(gx-2,161,5,line-159,'#525249');r(gx-1,161,3,line-160,'#d7c398');
    for(let i=0;i<3;i++){const y=201-i*10;if(y<=line){r(gx-1,y,4,2,'#9b5745');l(308+i*5,y,327,y,'#d1ceb36e')}}
    if(history||dawn){r(333,180,8,1,'#d39b60');r(339,178,1,4,'#d39b60')}
    p([[343,172],[376,167],[401,182],[367,191]],'#4f5149');
    p([[342,170],[376,165],[401,179],[367,187]],'#a38b6c');
    for(let i=0;i<7;i++)l(344+i*5,171-i*.7,367+i*5,185-i*.9,i%2?'#cab391':'#7c7362');
    for(const [x,y] of [[345,169],[373,165],[395,180],[369,185]]){r(x-1,y-4,3,line-y+5,'#585d51');r(x-1,y-5,4,2,'#c1ab85')}
    r(361,144,2,34,'#615e4c');l(361,144,374,143,'#a08c69',2);lantern(g,t,372,149,.8);
    const atPier=v.turn>=tide.boat&&!dawn;
    const boatX=dawn?451:atPier?411:464,boatY=dawn?176:atPier?line+6:155;
    if(!atPier){g.save();g.translate(boatX,boatY);g.scale(.57,.57);boat(g,t,0,0,dawn?0:2);g.restore()}
    else boat(g,t,boatX,boatY,0);
    if(atPier){for(let i=0;i<tide.party-v.roof;i++)person(t,354+i*7,174+(i%2)*5,i,true)}
    if(atPier){l(386,180,boatX-27,boatY-4,'#b5a383');r(385,178,2,5,'#6d715e')}
    for(let i=0;i<28;i++){
      const x=i%2?W-27+(i*9)%39:(i*7)%30-9,y=H-1-(i%5);
      const h=8+(i*7)%26;l(x,y,x-3,y-h,'#305557',2);l(x-2,y-h*.5,x-9,y-h-4,'#436863');
    }
  }
  let frame=0,repaint=null,previous=null;
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;repaint=null}
  function paint(stage,w,v,chosen,helper,history,motion){
    stop();
    const scene=stage?.querySelector('.fl-picture'),layer=stage?.querySelector('.fl-weather');
    if(!scene||!layer)return;
    scene.width=layer.width=W;scene.height=layer.height=H;
    base(scene,w,v,history);
    const g=layer.getContext('2d'),t=getTools(g),start=performance.now();
    const moving=motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    const line=[213,201,191,181][v.level],dawn=v.turn===4;
    let former=null,oldLine=line;
    if(moving&&previous?.night===w.night&&previous.turn+1===v.turn){
      const old=window.RiverInn.flood.view({...w,moves:w.moves.slice(0,-1)});
      former=document.createElement('canvas');former.width=W;former.height=H;base(former,w,old,history);
      oldLine=[213,201,191,181][old.level];
    }
    previous={night:w.night,turn:v.turn};
    function route(job,seconds,other){
      if(!points[job])return;
      const startX=215,startY=171,[xx,yy]=points[job],dx=xx-startX,dy=yy-startY;
      const color=other?'#a3dac3':'#ffda90',steps=Math.ceil(Math.abs(dx)/7)+2;
      for(let i=0;i<steps;i++){
        const k=(i+.4)/steps;
        t.r(startX+dx*k,startY+dy*k-Math.sin(k*Math.PI)*3,2,1,color);
      }
      const progress=moving?Math.min(1,seconds*1.65):1;
      person(t,Math.round(startX+dx*progress),Math.round(startY+dy*progress),other?1:0);
    }
    function carryHome(job,seconds,other){
      if(!moving||!points[job]||seconds>1.4)return;
      const [fromX,fromY]=points[job],k=Math.min(1,seconds/1.4);
      const toX=job==='room'?263:job==='hall'?185:222,toY=job==='room'?103:165;
      const x=Math.round(fromX+(toX-fromX)*k),y=Math.round(fromY+(toY-fromY)*k+Math.sin(k*Math.PI*10)*1.2);
      person(t,x,y,other?1:0);
      if(job==='room')chest(t,x+2,y-9,false);
      if(job==='pier'){person(t,x+8,y+2,2,true);person(t,x+16,y+2,3)}
    }
    function castLine(aim){
      const cast=window.RiverInn.flood.mooring(w,v.turn,aim);
      const xEye=391,yEye=line-1,xEnd=xEye+(cast.landing-cast.ring)*.78;
      const tint=cast.hit?'#f8cf81':'#d5bc8b';
      let x=366,y=168;
      for(let i=1;i<=15;i++){
        const k=i/15,xx=366+(xEnd-366)*k,yy=168+(yEye-168)*k-14*Math.sin(Math.PI*k);
        t.l(x,y,xx,yy,tint);x=xx;y=yy;
      }
      t.o(xEye,yEye,5,3,'#f5cf80');t.o(xEye,yEye,3,1,'#516963');
      if(!cast.hit){t.r(xEnd-1,yEye-1,3,3,'#ffe1a1');t.r(xEnd-4,yEye+2,8,1,'#b2d6ce')}
    }
    function draw(now){
      const s=moving?(now-start)/1000:0;g.clearRect(0,0,W,H);
      if(former&&s<1.2){
        const k=s/1.2,edge=Math.round(oldLine+(line-oldLine)*k);
        if(dawn){g.globalAlpha=(1-k)*.85;g.drawImage(former,0,0);g.globalAlpha=1}
        else if(edge>line){g.drawImage(former,0,line,W,edge-line,0,line,W,edge-line);t.r(264,edge,57,1,'#c3d8c0a8')}
      }else former=null;
      if(!dawn){
        const density=67+v.level*23;
        for(let i=0;i<density;i++){
          const speed=45+(i%3)*23,yy=(i*53+s*speed)%(H+16)-8;
          const xx=((i*113-s*speed*.32)%(W+15)+W+15)%(W+15);
          t.l(xx,yy,xx-2-v.level*.4,yy+5+(i%4),'#d0e1d6'+['44','74','52'][i%3]);
        }
        for(let i=0;i<11;i++){
          const x=67+(i*37)%225,roofY=x<140?129:131,drop=(s*(28+i)+i*11)%30;
          t.r(x,roofY+drop,1,1+i%3,'#d1dfcf83');
        }
      }
      for(let i=0;i<(dawn?8:27);i++){
        const phase=(s*.84+i*.263)%1,x=8+(i*89)%503,y=line+3+(i*23)%(H-line-5);
        g.globalAlpha=(1-phase)*.78;t.r(x-phase*5,y,1+phase*8,1,'#a7c7be');g.globalAlpha=1;
      }
      route(chosen,s,false);route(helper,s,true);
      if(chosen==='pier')castLine(Number(stage.dataset.cast||50));
      if(!chosen&&w.moves.length){const lastMove=w.moves.at(-1);carryHome(lastMove.job,s,false);carryHome(lastMove.help,s,true)}
    }
    let last=-110;
    function loop(now){
      if(!stage.isConnected||stage.closest('[hidden]')){frame=0;return}
      if(!document.hidden&&now-last>=95){draw(now);last=now}
      frame=requestAnimationFrame(loop);
    }
    repaint=()=>draw(performance.now());draw(start);if(moving)frame=requestAnimationFrame(loop);
  }
  window.FloodArt={paint,stop,updateCast(){if(repaint)repaint()}};
})();
