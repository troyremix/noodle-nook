(() => {
  'use strict';
  const F=window.RiverFerry;
  const ink='#343e3a',wood='#80503b',honey='#d89959',oak='#af7249',linen='#f0d19c';
  const maps={
    clear:['#a4c6c1','#ffe2af','#e5c990','#a1b3a0','#819e92','#537f77','#81aba0','#497c79','#e2d3a1'],
    mist:['#b7c8c7','#f3d9b7','#ded2bb','#adbbb0','#95aaa1','#73918b','#96b5ac','#688e88','#e4d8ba'],
    low:['#dcc399','#f8da9e','#e9c389','#a8ad8d','#8f9d81','#677e69','#98ad8d','#668c79','#f1d398'],
    rain:['#596d7b','#bcc2ac','#9aa89d','#8a9a98','#718986','#496c69','#708f8b','#3e6268','#bcc9b6']
  };
  function rng(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
  const tools=g=>window.EstateArt.tools(g);
  function paper(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
  function context(c){const g=c.getContext('2d');g.imageSmoothingEnabled=false;return g}
  function gradient(g,w,y,h,a,b){
    const grad=g.createLinearGradient(0,y,0,y+h);grad.addColorStop(0,a);grad.addColorStop(1,b);
    g.fillStyle=grad;g.fillRect(0,y,w,h);
  }
  function ridge(t,y,heights,color){
    const pts=[],rand=rng(heights.length),dx=680/(heights.length-1);
    for(let i=0;i<heights.length-1;i++){
      for(let j=0;j<5;j++){
        const u=j/5,h=heights[i]*(1-u)+heights[i+1]*u;
        pts.push([(i+u)*dx-12,y-h+(j?Math.round(rand()*4)-2:0)]);
      }
    }
    t.p([[-15,125],...pts,[670,y-heights.at(-1)],[670,125]],color);
  }
  function tree(t,x,y,size,seed,colors,willow=false){
    const rand=rng(seed),{r,l,o}=t;
    l(x,y,x-1,y-size*.62,wood,2);
    const cy=y-size*.72;
    for(let i=0;i<17;i++){
      const a=rand()*6.28,rad=rand()*size*.43,xx=Math.round(x+Math.cos(a)*rad),yy=Math.round(cy+Math.sin(a)*rad*.66);
      const w=Math.max(2,Math.round(size*(.13+rand()*.14))),h=Math.max(2,Math.round(w*.65));
      o(xx,yy,w,h,colors[i%colors.length]);
      if(willow)for(let k=-w;k<=w;k+=3){const drop=Math.round(rand()*size*.47);l(xx+k,yy,xx+k-2,yy+drop,colors[(i+1)%colors.length]);}
    }
    r(x+2,y-1,3,1,colors[0]);
  }
  function roof(t,x,y,w,h){
    const {p,l,r}=t;
    p([[x-4,y-2],[x+2,y],[x+8,y-3],[x+w*.25,y-h],[x+w*.77,y-h-2],[x+w-5,y-4],[x+w+4,y-5],[x+w+1,y-1],[x+w-3,y+2],[x+3,y+4]],'#435857');
    l(x+7,y-2,x+w*.24,y-h,'#8f9c87');l(x+w*.25,y-h,x+w*.77,y-h-2,'#bdaf87');
    for(let i=11;i<w-3;i+=4)l(x+i,y,x+i+3,y-5,'#657973');
    l(x+4,y+3,x+w-3,y+1,'#344d4b');r(x+1,y+4,w-2,2,'#b18252');
  }
  function building(t,x,y,w,h){
    const {p,r,l}=t;
    r(x,y-h,w,h,'#d2ba8d');r(x+2,y-h+3,w-3,4,'#bda580');
    for(let i=3;i<w-3;i+=10){
      r(x+i,y-h+8,6,h-11,'#58605a');r(x+i+1,y-h+9,4,Math.max(3,h-15),'#a18b64');
      l(x+i+2,y-h+8,x+i+2,y-2,'#675b49');r(x+i,y-7,6,1,'#614f41');
    }
    p([[x+w,y-h],[x+w+7,y-h-3],[x+w+7,y-2],[x+w,y]],'#a69877');
    roof(t,x-2,y-h,w+6,8);r(x-2,y,w+4,2,'#716d56');
  }
  function pier(t,x,y,w){
    const {r,l}=t;r(x,y,w,4,'#936d4c');r(x,y,w,1,'#d1ab75');r(x,y+3,w,2,'#625744');
    for(let k=3;k<w;k+=16){r(x+k,y-6,2,18,'#625b47');r(x+k,y-6,2,2,'#c3a477');l(x+k,y+4,x+k+5,y+8,'#75664e');}
  }
  function basket(t,x,y,c='#bf8c50'){
    const {o,r,l}=t;o(x,y-2,5,3,'#745e42');r(x-4,y-4,8,4,c);o(x,y-4,5,2,'#d1a260');o(x,y-5,3,1,'#695a41');l(x-2,y-2,x+2,y-2,'#997144');
  }
  function reeds(t,x,y,width,height,seed,near){
    const rand=rng(seed),colors=near?['#394e43','#536c51','#73825a','#a39965']:['#697f66','#859276','#a3a17b','#c1ac79'];
    for(let i=0;i<width*1.35;i++){
      const xx=x+rand()*width,hh=height*(.25+rand()*.75),lean=rand()*12-8,c=colors[i%4];
      t.l(xx,y-1,xx+lean*.45,y-hh*.65,c);t.l(xx+lean*.45,y-hh*.65,xx+lean,y-hh,c);
      if(i%4===0)t.l(xx+lean-1,y-hh+2,xx+lean+2,y-hh-3,colors[3],2);
    }
  }
  function islet(t,x,y,w,egrets){
    const {p,l,o}=t;
    p([[x-w,y],[x-w*.6,y-4],[x-12,y-7],[x+w*.5,y-5],[x+w,y],[x+w*.4,y+3],[x-w*.3,y+3]],'#aaa581');
    l(x-w*.75,y+1,x+w*.65,y+2,'#d4c396');reeds(t,x-w*.55,y-3,w*.7,16,22,false);
    if(egrets)for(let i=0;i<3;i++){
      const bx=x+i*13+3,by=y-i%2*2;l(bx,by-5,bx,by,'#675f4e');o(bx,by-6,4,2,'#efe4c7');
      l(bx+2,by-6,bx+4,by-12,'#e8dfc5',2);l(bx+4,by-12,bx+8,by-12,'#c49350');
    }
  }
  function portScene(t,port){
    const {r,l,p,o}=t;
    if(port==='market'){
      building(t,453,99,33,17);building(t,501,99,45,22);building(t,580,101,35,22);
      for(const [x,w,shade] of [[419,34,'#aa694f'],[462,41,'#647e7c'],[527,46,'#a95f44'],[585,33,'#a9804e']]){
        for(const k of [2,w-3])r(x+k,88,2,23,'#715c44');
        p([[x-2,92],[x+4,83],[x+w-5,82],[x+w+3,91]],'#e2bc82');
        for(let i=2;i<w-2;i+=8)p([[x+i,92],[x+i+4,84],[x+i+8,84],[x+i+5,92]],shade);
        r(x-1,92,w+4,2,shade);r(x+4,102,w-6,3,'#a77752');
        for(let i=8;i<w-2;i+=11)basket(t,x+i,102);
      }
      l(409,83,562,73,'#726f59');for(let x=423;x<560;x+=17)p([[x,82-(x-409)*.065],[x+6,82-(x-409)*.065],[x+3,87-(x-409)*.065]],x%2?'#bc7756':'#caa867');
      for(const [x,c] of [[449,'#576f70'],[514,'#96634f'],[576,'#728277']]){
        r(x-1,98,2,3,'#c29973');r(x-2,101,4,5,c);l(x,106,x-1,109,'#535d50');
        l(x-3,98,x+2,97,'#c5ac76');r(x+1,102,3,1,'#c29973');
      }
    }else if(port==='willow'){
      building(t,450,103,48,27);building(t,519,102,63,31);building(t,537,73,29,13);building(t,596,103,35,20);
      for(const x of [453,492,524,575]){
        l(x,79,x,85,'#655946');o(x,87,3,4,'#a15039');r(x,84,1,5,'#e2a460');r(x,91,1,2,'#b67b51');
      }
      tree(t,414,112,54,48,['#55796a','#719077','#8b9d74'],true);
      tree(t,636,111,43,74,['#456e60','#69896d','#82976d'],true);
    }else{
      building(t,426,102,36,19);building(t,586,101,42,19);
      for(const [x,w] of [[483,21],[529,29],[562,13]]){
        const y=105; r(x+w*.16,y-w-23,5,w+12,'#976e53');r(x+w*.16-1,y-w-23,7,3,'#745b4a');
        o(x,y-3,w,w-5,'#a77a57');o(x-3,y-6,w-5,w-8,'#bd986a');r(x-w-1,y-2,w*2+2,6,'#8b684d');
        o(x+2,y,5,7,'#5e5749');r(x-1,y-1,5,5,'#c1804d');
        for(let i=0;i<5;i++)o(x+w*.16+2+i*3,y-w-26-i*3,3+i,2+i,'#c2b9a0');
      }
      for(let x=404;x<=630;x+=13){r(x,106,8,2,'#99805f');o(x+2,104,2,2,'#788c88');}
    }
    pier(t,402,111,228);
  }
  function stoneBridge(g,t,colors){
    const bridge=paper(156,41),a=context(bridge),b=tools(a);
    b.p([[0,30],[22,23],[42,13],[64,8],[85,6],[106,10],[133,20],[155,22],[155,40],[0,40]],'#849583');
    a.globalCompositeOperation='destination-out';
    for(const [x,y,rx,ry] of [[39,38,17,15],[76,36,19,24],[116,37,15,15]])b.o(x,y,rx,ry,'#fff');
    a.globalCompositeOperation='source-over';
    b.l(13,27,58,10,'#bbbaa0',2);b.l(58,10,84,7,'#c5bea2',2);b.l(86,7,144,23,'#aea88a',2);
    for(let i=9;i<149;i+=12){const h=27-Math.round(Math.sin(i/153*Math.PI)*19);b.r(i,h-4,2,5,'#a5a78d');}
    g.drawImage(bridge,31,71);
    t.l(22,108,213,111,colors[5],2);
  }
  function background(port,sky,mark){
    const c=paper(640,231),g=context(c),t=tools(g),{r,l,o,p}=t,colors=maps[sky],rand=rng(391+Object.keys(F.ports).indexOf(port));
    gradient(g,640,0,121,colors[0],colors[1]);
    if(sky==='rain'){
      for(let i=0;i<3;i++){
        const edge=[];
        for(let x=-8;x<=652;x+=8)edge.push([x,30-i*8+Math.sin(x*.027+i)*8+Math.sin(x*.012)*5+rand()*4]);
        p([[-8,-1],[652,-1],...edge.reverse()],['#657881','#72858a','#839592'][2-i]);
      }
      g.globalAlpha=.16;
      for(let i=0;i<45;i++){const x=214+rand()*380,y=24+rand()*12;l(x,y,x-16-rand()*20,y+37+rand()*21,'#d4d6c0',1+i%2);}
      g.globalAlpha=1;
    }else{
      o(136,33,17,17,'#f9dfaa');o(136,32,13,13,'#ffeabd');
    }
    for(let i=0;i<54;i++){const x=rand()*666-16,y=rand()*61+5,w=rand()*43+8;
      g.globalAlpha=.20+rand()*.24;r(x,y,w,1+rand()*2,colors[1]);}g.globalAlpha=1;
    ridge(t,106,[0,28,33,41,27,41,58,48,42,54,40,31,34,19,20,12,22,43,38,30,45,43,27,35,21],colors[3]);
    g.globalAlpha=.28;
    for(const [x,y,w] of [[62,67,27],[153,51,33],[265,57,21],[482,67,30],[578,68,25]]){
      p([[x,y+4],[x+w*.3,y+13],[x+w*.23,y+16],[x+w,y+39],[x+w*.1,y+23],[x+1,y+19]],colors[4]);
    }g.globalAlpha=1;
    ridge(t,108,[13,20,12,23,29,20,35,41,35,33,23,20,29,24,17,25,19,12,35,29,39,33,24],colors[4]);
    for(let i=0;i<40;i++){const x=rand()*650,y=rand()*14+76;g.globalAlpha=.15;r(x,y,rand()*49+3,1,colors[1]);}g.globalAlpha=1;
    for(let x=-5;x<=645;x+=5){const h=3+rand()*9+Math.sin(x*.045)*3;t.o(x,103,7,Math.round(h),colors[5]);}
    stoneBridge(g,t,colors);
    for(let i=0;i<6;i++)tree(t,192+i*21,109,13+i%3*4,i+32,[colors[5],colors[4]]);
    gradient(g,640,110,121,colors[6],colors[7]);
    for(let i=0;i<650;i++){
      const x=rand()*660,y=rand()*117+112,w=rand()*(y-87)*.20+2;
      g.globalAlpha=(x>76&&x<200?.27:.13)+rand()*.21;
      r(x,y,w,1, i%3===0?colors[5]:colors[8]);
    }g.globalAlpha=1;
    if(!mark||mark==='埠头灯')portScene(t,port);
    else if(mark==='石桥洞'){
      g.save();g.translate(259,-39);g.scale(1.55,1.44);stoneBridge(g,t,colors);g.restore();
      tree(t,585,110,36,71,[colors[5],colors[4],colors[3]],true);islet(t,560,116,44,false);
    }else{
      islet(t,489,123,74,mark==='白鹭洲');islet(t,608,112,36,false);
      if(mark==='沙脊弯')islet(t,82,129,62,true);
    }
    for(let i=0;i<75;i++){const x=405+rand()*225,y=118+rand()*13;
      g.globalAlpha=.14;r(x,y,rand()*11+1,1,i%3===0?honey:ink);
    }g.globalAlpha=1;
    // A distant sail and a flock give the low banks their scale.
    const x=337;p([[x,107],[x+1,86],[x+10,103]],'#e4c9a0');l(x,85,x,110,'#6f7768');
    p([[x-8,108],[x+12,107],[x+8,111],[x-5,111]],'#68766a');
    for(const [x,y] of [[243,42],[254,38],[267,41],[280,34],[287,35]]){l(x-3,y-1,x,y+1,'#76877c');l(x,y+1,x+3,y-1,'#76877c');}
    return c;
  }
  function person(t,x,y,coat,hat){
    const {r,l,p}=t;
    r(x-2,y-9,5,5,'#e2b17a');r(x-2,y-10,5,2,ink);r(x+2,y-7,2,1,'#785542');
    p([[x-3,y-4],[x+2,y-4],[x+4,y+5],[x-4,y+5]],coat);r(x-3,y+5,2,5,ink);r(x+1,y+5,2,5,ink);
    if(hat){p([[x-6,y-8],[x,y-14],[x+7,y-9]],'#b5864d');l(x-5,y-9,x+5,y-10,'#ecd398');}
  }
  function fitting(t,kind,x,y,w,h,vertical=false){
    const {r,l,o,p}=t;
    if(kind==='bench'){
      r(x+1,y+2,w-1,h-1,'#714d3c');r(x,y,w-2,h-3,'#c7865a');
      if(vertical){for(let a=2;a<w-3;a+=4)r(x+a,y+1,1,h-6,'#e2b07b');}else{for(let a=1;a<h-3;a+=4)r(x+1,y+a,w-4,1,'#e6b57c');}
      r(x+1,y+h-4,w-3,2,'#9a503b');r(x+2,y+2,4,Math.max(2,h-7),'#b96346');
    }else if(kind==='rack'){
      r(x+1,y+1,w-1,h-1,'#765938');r(x,y,w-2,h-3,'#b18b4f');
      for(let a=3;a<w-3;a+=5)r(x+a,y+1,1,h-5,'#8c693f');
      l(x+1,y+1,x+w-4,y+h-5,'#e3bd79',2);l(x+w-4,y+1,x+1,y+h-5,'#d5ad68',2);
    }else if(kind==='chest'){
      r(x,y+1,w,h-1,'#436c68');r(x+1,y,w-3,h-4,'#88b8a9');r(x+3,y+2,w-7,2,'#cae5c7');
      for(const k of [.23,.72])r(x+w*k,y,2,h-2,'#65857a');r(x+w*.45,y+h-5,4,3,'#e7bd79');
    }else{
      const a=Math.max(3,Math.floor(Math.min(w,h)/2)-1),cx=Math.round(x+w/2),cy=Math.round(y+h/2);
      r(x,y,w,h,'#a16b4e');o(cx,cy+1,a,a,'#594b40');o(cx,cy-1,a-1,a-1,'#cd8855');
      o(cx,cy-2,Math.max(2,a-3),Math.max(2,a-3),'#4c6660');l(cx-2,cy-3,cx+2,cy-3,'#d8caaa');
      p([[cx+a-2,cy-3],[cx+a+2,cy-5],[cx+a,cy]],'#536e67');
    }
  }
  function vessel(b,v){
    const c=paper(238,92),g=context(c),t=tools(g),{r,l,p,o}=t;
    const barge=b.type==='barge',ext=b.up.includes('length'),last=ext||barge?221:202;
    l(15,63,2,82,ink,3);l(15,63,2,79,b.up.includes('tiller')?'#e0af61':'#a48557',2);
    p([[9,52],[20,57],[last-15,51],[last+4,42],[last-4,58],[last-25,72],[40,81],[20,75]],'#353e37');
    p([[11,53],[26,58],[last-20,53],[last+2,43],[last-7,56],[last-26,66],[38,77],[22,72]],wood);
    p([[10,51],[25,52],[44,47],[last-18,40],[last+3,40],[last-12,52],[last-31,59],[34,69],[17,64]],'#d6a168');
    p([[21,52],[44,49],[last-17,42],[last-1,42],[last-28,55],[35,65]],'#9f704d');
    for(let i=25;i<last-18;i+=7){let yy=62-(i-25)*.051;l(i,yy,i+13,yy-9,'#bd8a5d');}
    l(17,63,35,69,linen,2);l(35,69,last-29,59,'#edbd80',2);l(last-29,59,last+1,43,'#e2ad6c',2);
    l(31,74,last-29,63,'#b4754c');l(41,77,last-26,66,'#995e40');l(38,78,last-28,68,'#bd9160');
    if(b.up.includes('keel'))l(45,81,last-25,71,'#bd9b64',2);
    for(let x=43;x<last-26;x+=22){const yy=71-(x-43)*.059;r(x,yy,2,4,'#6a493a');r(x,yy,1,1,'#eac686');}
    // Arched bamboo canopy, overlapping tarred panels and reed binding.
    const start=47,end=barge?110:130,top=barge?29:18;
    p([[start-7,55],[start-4,top+16],[start+3,top+4],[start+13,top-1],[end-10,top-5],[end+1,top-2],[end+8,top+7],[end+12,47],[end+5,53],[start+5,59]],'#414e46');
    p([[start-5,54],[start-1,top+16],[start+6,top+5],[start+14,top+1],[end-10,top-3],[end+1,top+1],[end+5,top+6],[start+15,top+10],[start+7,top+18],[start+3,55]],'#8f9c7b');
    p([[start+7,top+18],[start+15,top+10],[end+5,top+6],[end+10,44],[end+2,48],[start+3,53]],'#647d6d');
    p([[start+2,50],[end+9,42],[end+10,47],[start+2,55]],'#455f56');
    for(let xx=start+12;xx<end;xx+=13){
      const yy=(xx-start)*-.055;l(xx-9,53+yy,xx-7,top+20+yy,'#414d43');l(xx-7,top+20+yy,xx-2,top+9+yy,'#dbc395',2);l(xx-2,top+9+yy,xx+5,top+2+yy,'#d7be91');
      for(let k=0;k<4;k++)l(xx-1,top+13+k*4+yy,xx+4,top+12+k*4+yy,'#798b75');
    }
    for(let i=0;i<45;i++){
      const xx=start+14+i*7%(end-start-18),yy=top+12+i*13%15-(xx-start)*.05;
      r(xx,yy,2,1,i%3?'#788873':'#91a083');
    }
    p([[end-9,49],[end-6,top+12],[end,top+3],[end+4,top+6],[end+9,top+16],[end+12,48]],'#b19465');
    p([[end-6,49],[end-4,top+15],[end+1,top+8],[end+4,top+12],[end+8,47]],'#344c47');
    l(start+8,56,end+7,49,'#d7a765');l(end+9,45,end+10,54,oak,2);
    if(b.parts.canvas<65){l(start+24,top+14,start+31,top+24,'#494f43',2);l(start+25,top+18,start+31,top+16,linen);}
    for(const m of b.layout){
      const x=134+m.x*12+(m.y?1:9),y=45+m.y*6-m.x;
      fitting(t,m.kind,x,y,13+(m.vertical?0:8),m.vertical?9:6,m.vertical);
    }
    if(v?.freight)for(let i=0;i<Math.min(4,v.freight);i++){
      const xx=155+i*8,yy=45-i%2*2;
      if(v.from==='market'){basket(t,xx,yy);l(xx-2,yy-4,xx+1,yy-5,'#aec6af');}
      else{r(xx-3,yy-8,7,8,v.from==='kiln'?'#9a805c':'#a98c5c');l(xx-4,yy-7,xx+3,yy-8,linen);r(xx,yy-7,1,7,'#ded09e');}
    }
    l(25,34,22,62,'#71533e',2);l(25,34,29,30,'#b89566');r(28,31,1,4,'#625441');
    o(28,39,4,5,'#8a4838');r(25,35,6,6,'#c46b45');r(27,35,2,5,'#e89a5e');r(26,43,4,1,'#795940');r(28,44,1,3,'#b78a57');
    person(t,36,51,'#657d78',true);if(v?.pax)person(t,end+12,39,'#a3604d',false);
    l(39,47,21,72,'#956c4a',2);l(25,67,17,78,'#bd925e',3);
    l(last-13,45,last+3,38,'#4f4e3d',2);r(last,37,4,3,honey);
    if(b.parts.hull<50)for(const x of [62,92,133])l(x,71-(x-40)*.05,x+7,70-(x-40)*.05,'#d3a877',2);
    return c;
  }
  function landscape(canvas,b,sky,v){
    canvas.width=640;canvas.height=231;
    const moving=!!v,mark=v&&(F.routes[v.route].marks[v.moves.length]||'埠头灯');
    const back=background(v?.to||b.port,sky,mark),ship=vessel(b,v),g=context(canvas),t=tools(g),{r,l,p}=t;
    const corners=paper(640,231),ct=tools(context(corners));
    if(!moving){
      reeds(ct,585,237,66,49,89,true);reeds(ct,-6,234,30,24,133,true);
      if(b.port==='willow'){
        ct.l(640,0,599,9,'#586d51',3);ct.l(615,5,580,0,'#647850',2);
        for(let i=0;i<22;i++){
          const xx=582+i*2,yy=5+i*13%22;ct.l(xx,3,xx-3,yy,'#7d916b');
          for(let j=6;j<yy;j+=5)ct.l(xx-1,j,xx-5,j+3,'#82996e',2);
        }
      }
    }
    return frame=>{
      g.drawImage(back,0,0);
      const dx=moving?1.5*Math.sin(frame*.35):0,dy=Math.round(Math.sin(frame*.48)),x=152+dx,y=71+dy,w=302,h=117;
      g.save();g.translate(0,333+dy*2);g.scale(1,-.92);g.globalAlpha=.22;g.drawImage(ship,x,y,w,h);g.restore();
      g.globalAlpha=.19;t.p([[x+26,164],[x+96,164],[x+259,144],[x+234,158],[x+61,178],[x+25,171]],'#385a50');g.globalAlpha=1;
      g.globalAlpha=.52;for(let i=0;i<24;i++){const xx=x+12+(i*79)%252,yy=174+i%12*2;r(xx,yy,5+i%9,1,maps[sky][6]);}g.globalAlpha=1;
      g.drawImage(ship,Math.round(x),y,w,h);
      for(let i=0;i<30;i++){const xx=(i*81+frame*(1+i%2))%661-10,yy=127+i*31%96;
        g.globalAlpha=.25+.12*Math.sin(i+frame);r(xx,yy,3+i%10,1,maps[sky][8]);}g.globalAlpha=1;
      if(!moving){
        l(102,184,147,186,'#66573e',2);l(147,186,183,159,'#766345',2);l(103,183,146,185,'#bc9d69');
        p([[-3,199],[65,176],[132,186],[54,229],[-3,239]],'#524c3e');
        p([[-3,193],[64,172],[132,182],[53,222],[-3,231]],'#ac8058');
        for(let i=0;i<10;i++){l(i*10-28,200-i*3.4,45+i*8,221-i*4.3,'#805d47',2);l(i*10-26,200-i*3.4,47+i*8,220-i*4.3,'#c09969');}
        for(const [px,py] of [[15,185],[100,177]]){r(px-3,py-10,7,20,wood);r(px-3,py-9,2,17,'#bc9566');t.o(px,py-10,4,2,'#d6b382');for(let i=0;i<3;i++)r(px-5,py-6+i*2,10,1,'#d2ba86');}
        basket(t,56,190);basket(t,42,195);
      }
      if(sky==='rain'){
        g.globalAlpha=.43;for(let i=0;i<134;i++){const xx=(i*71-frame*7%656+656)%656,yy=(i*37+frame*13)%235;l(xx,yy,xx-3,yy+7,'#dce1c9');}
        for(let i=0;i<29;i++){const xx=i*107%640,yy=127+i*19%99,k=2+(i+frame)%6;
          r(xx-k,yy,k,1,'#c2caba');r(xx+k,yy-1,2,1,'#c2caba');}
        g.globalAlpha=1;
      }
      g.drawImage(corners,0,0);
    };
  }
  function deck(canvas,b){
    canvas.width=480;canvas.height=160;
    const g=context(canvas),t=tools(g),{p,l,r,o}=t,n=F.cols(b),cw=312/n;
    gradient(g,480,0,160,'#497b76','#345e60');
    for(let i=0;i<120;i++)r(i*43%480,i*29%158,4+i%15,1,i%2?'#58857d':'#406c6b');
    const hull=[[7,80],[28,54],[66,26],[100,17],[378,17],[422,31],[469,78],[442,109],[403,135],[374,144],[97,144],[57,129],[28,105]];
    p(hull,'#393f36');p(hull.map(([x,y])=>[x,80+(y-80)*.93]),'#d9ab74');
    p(hull.map(([x,y])=>[240+(x-240)*.96,80+(y-80)*.84]),'#9d714c');
    for(let x=73;x<415;x+=9)l(x,36,x,124,'#be9062');
    r(81,36,316,87,'#69563f');r(83,38,312,83,'#c79869');
    for(let col=0;col<n;col++)for(let row=0;row<2;row++){
      const x=84+col*cw,y=39+row*41;r(x,y,cw-2,39,'#af8158');
      for(let k=4;k<39;k+=7)r(x+2,y+k,cw-6,1,'#c49464');
    }
    for(const m of b.layout){
      const size=F.fittings[m.kind].size;
      fitting(t,m.kind,88+m.x*cw,43+m.y*41,cw*(m.vertical?1:size)-10,41*(m.vertical?size:1)-9,m.vertical);
    }
    for(const x of [49,428]){o(x,80,10,10,'#806644');o(x,80,7,7,'#b29867');o(x,80,4,4,'#6a624b');}
    l(21,83,9,106,'#bc9566',3);if(b.up.includes('tiller'))r(18,85,5,6,'#d6ab64');
  }
  function chart(canvas,b,v,helm,pace){
    canvas.width=480;canvas.height=171;
    const g=context(canvas),t=tools(g),{p,r,l,o}=t,q=F.pilot(b,v),x=n=>43+n*3.94,rand=rng(62+v.moves.length);
    gradient(g,480,0,171,'#81a99c','#517e7e');
    p([[0,0],[42,0],[31,26],[45,51],[31,82],[48,113],[27,148],[37,171],[0,171]],'#b4ae7e');
    p([[480,0],[439,0],[451,31],[437,63],[450,93],[432,128],[451,170],[480,171]],'#bab385');
    for(let i=0;i<65;i++){const xx=rand()*480,yy=rand()*171;r(xx,yy,2+rand()*10,1,'#a4bdae');}
    for(let i=0;i<30;i++){const xx=i%2?rand()*22:457+rand()*21,yy=rand()*171;l(xx,yy,xx-2,yy-4,'#768763');}
    const reach=q.tolerance+(pace==='slow'?6:-1),left=x(q.gate-reach),right=x(q.gate+reach),dest=x(Math.max(0,Math.min(100,helm+q.drift)));
    g.globalAlpha=.19;r(left,28,right-left,15,'#fff0b0');g.globalAlpha=1;
    for(let xx=left+3;xx<right-2;xx+=6)r(xx,36,3,1,'#f6e4a6');
    for(const bx of [left,right]){
      o(Math.round(bx),40,7,2,'#5b8781');p([[bx-5,38],[bx-2,32],[bx,17],[bx+2,32],[bx+5,38]],'#a05542');r(bx-2,28,5,3,'#f4d597');r(bx,16,2,2,'#f2d998');
    }
    for(let i=0;i<15;i++){const u=i/15,xx=x(helm)+(dest-x(helm))*u,yy=124-85*u;r(xx,yy,2,3,'#f0daa7');}
    const bx=x(helm),by=134;
    p([[bx,by-15],[bx+6,by-7],[bx+7,by+8],[bx+3,by+15],[bx-4,by+15],[bx-8,by+8],[bx-6,by-7]],'#494a3d');
    p([[bx,by-13],[bx+5,by-5],[bx+5,by+8],[bx-5,by+8],[bx-5,by-5]],'#d0a475');r(bx-4,by-4,8,11,'#5b7569');r(bx-4,by,8,1,'#dbc18b');
    l(bx-4,by+16,bx-9,by+21,'#b1c6b3');l(bx+4,by+16,bx+9,by+21,'#b1c6b3');
  }
  function workbench(canvas,part,step){
    canvas.width=400;canvas.height=111;const g=context(canvas),t=tools(g),{r,l,o,p}=t,rand=rng(13);
    gradient(g,400,0,111,'#635742','#443f35');
    for(let i=0;i<170;i++){const x=rand()*400,y=rand()*110;r(x,y,rand()*20+2,1,'#75634a');}
    if(part==='hull'){
      for(let i=0;i<5;i++){p([[30,14+i*15],[346,8+i*15],[367,21+i*15],[48,30+i*15]],i%2?'#a7754a':'#bf8d59');l(42,20+i*15,342,13+i*15,'#cd9b62');}
      l(123,45,175,58,'#493c30',3);l(175,58,231,47,'#493c30',3);
      p([[107,40],[255,36],[268,64],[115,72]],step?'#d0a16a':'#b78b5c');
      l(120,49,248,44,linen);l(126,60,245,55,'#a3734e');
    }else if(part==='rudder'){
      p([[47,61],[282,42],[309,51],[301,61],[53,76]],'#b58252');
      p([[228,46],[265,21],[310,18],[352,35],[351,65],[313,85],[261,80],[226,63]],'#bc8958');
      for(let i=0;i<4;i++)l(243+i*19,39-i*3,262+i*19,75-i,'#916548',2);
      r(185,42,13,29,'#7e7960');r(188,41,4,30,'#c7a76b');o(192,55,4,4,'#504d3e');
    }else{
      p([[35,32],[293,15],[362,70],[100,96]],'#8e9a78');
      for(let i=0;i<40;i++)l(42+i*6,35-i*.42,100+i*6,89-i*.6,i%2?'#a5ad87':'#7f9176');
      p([[118,43],[233,34],[265,62],[143,75]],'#596f61');p([[126,43],[232,37],[256,60],[145,71]],'#bdab80');
      for(let i=0;i<9;i++)l(136+i*12,45-i,140+i*12,48-i,'#ecce94',2);
    }
    for(const [i,x] of F.parts[part].marks.entries()){
      const xx=24+x*3.52,yy=53;
      o(Math.round(xx),yy,6,6,'#574b37');o(Math.round(xx),yy,4,4,step>i+1?'#c6a360':'#eaca91');o(Math.round(xx),yy,2,2,'#63543f');
    }
  }
  window.FerryArt={landscape,deck,chart,workbench};
})();
