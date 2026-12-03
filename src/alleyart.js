(() => {
  'use strict';
  const W=360,H=160;
  const places=[[87,102],[180,102],[273,102],[67,138],[178,138],[282,138]];
  const shirts=['#588a7d','#cb765e','#bc9273','#7193a0','#936d8a','#be9b53'];
  const hair=['#5b534e','#644546','#433c42','#71645a','#494248','#554644'];
  const brush=g=>window.EstateArt.tools(g);
  function at(g,x,y,k,paint){
    g.save();g.translate(Math.round(x),Math.round(y));g.scale(k,k);paint(brush(g));g.restore();
  }
  function pot(g,x,y,k,kind,stage=0,watered=false,custom=null){
    at(g,x,y,k,({r,l,o,p})=>{
      o(2,2,18,3,'#775c4f');
      if(custom){const geo=window.ClayArt.geometry(custom);window.ClayArt.draw(g,custom,{x:0,base:0,scale:19/geo.height,fired:true})}
      else{p([[-16,-17],[15,-17],[11,0],[-10,0]],'#85513e');
      p([[-14,-16],[13,-16],[9,-2],[-8,-2]],'#be7855');r(-8,-12,3,8,'#dfa075');
      r(-17,-19,34,5,'#d69969');r(-15,-18,30,2,watered?'#513a35':'#805a40');r(-12,-1,24,2,'#97593f')}
      if(!kind)return;
      const tall=stage===2?1:stage===1?.60:.34;
      g.save();g.translate(0,-18);g.scale(tall,tall);
      if(kind==='scallion'){
        for(let i=0;i<8;i++){const x0=-9+i*2,end=x0+(i-3)*2,h=22+(i*11)%15;
          p([[x0,1],[end-2,-h+7],[end,-h],[end+1,-h+3],[x0+2,0]],i%2?'#456e46':'#6f944e');l(x0,0,x0,-5,'#c5cf83')}
      }else{
        const purple=kind==='shiso',ink=purple?'#713c55':'#337560',lit=purple?'#c47386':'#91b879';
        for(const [bx,by,side] of [[-5,-10,-1],[4,-12,1],[-3,-21,-1],[2,-24,1],[0,-29,-1]]){
          l(0,0,bx,by,ink,2);
          const a=purple?13:10,v=side;
          p([[bx,by],[bx+3*v,by-6],[bx+6*v,by-6],[bx+a*v,by-11],[bx+(a-1)*v,by-4],[bx+(a-3)*v,by-1],[bx+5*v,by+2]],ink);
          l(bx+2*v,by,bx+(a-2)*v,by-7,lit);
        }
      }
      g.restore();
      if(watered){r(9,-16,2,2,'#93bbbd');r(-9,-17,2,1,'#b8d9c5')}
    });
  }
  function garden(g,s){
    const {r,l,o,p}=brush(g);
    const rainy=s.weather?.id==='rain',late=window.AlleyLife.closing(s);
    r(0,0,W,H,late?'#6a8192':rainy?'#a9bec1':'#9cbeb3');r(0,45,W,40,late?'#bbb3aa':'#c2cdb4');
    o(282,28,15,15,late?'#f4e7bd':'#ffe3a0');
    for(const [x,y,w] of [[74,20,21],[145,14,13],[264,31,20]]){o(x,y,w,3,rainy?'#cad3c9':'#d7dfc6');o(x-3,y-2,w*.52,4,rainy?'#cad3c9':'#d7dfc6')}
    for(let i=0;i<8;i++){const x=i*50-18,y=55+(i*13)%14;r(x,y,48,30,'#8bada2');
      p([[x-5,y],[x+8,y-10],[x+38,y-10],[x+53,y]],'#6b938c');r(x+8,y-12,29,2,'#78988a');
      r(x+12,y+5,5,10,late?'#ebcb91':'#c1cdb1');r(x+24,y+5,6,8,'#a4bfaf');if(i%3===1){r(x+14,y-23,5,11,'#79978b');r(x+12,y-24,8,2,'#657f79')}}
    for(let i=0;i<12;i++){const x=(i*37)%360;o(x,75+i%3*5,17,12,i%2?'#809d79':'#72957c')}
    r(0,78,W,8,'#815e4a');r(0,79,W,2,'#d39d6e');
    for(let x=8;x<W;x+=27){r(x,86,4,26,'#987755');r(x,86,2,24,'#c29269')}
    r(0,105,W,55,'#aa7c5e');r(0,109,W,3,'#dfa77a');
    for(let y=119;y<160;y+=14){r(0,y,W,1,'#8f6b54');for(let x=(y%3)*17;x<W;x+=59)l(x,y+4,x+21,y+3,'#b98b67')}
    for(const x of [25,96,180,265,342]){r(x,109,2,1,'#90664f');r(x+12,149,2,1,'#785c4f')}
    // A watering can at the edge of the workbench and seed packets pinned to the eaves.
    o(17,139,17,3,'#8f6f55');o(21,118,8,8,'#56776b');o(21,118,5,5,'#bd9471');
    p([[10,120],[25,120],[28,135],[24,138],[8,138],[6,132]],'#587e72');
    p([[10,129],[2,120],[0,121],[0,126],[8,135]],'#789985');r(10,122,13,3,'#9db397');r(12,129,2,6,'#7c9e84');
    l(324,0,332,48,'#786855');p([[323,44],[335,41],[338,54],[326,57]],'#e4c584');r(327,47,6,4,'#8f9d65');r(327,42,2,5,'#82674e');
    p([[308,0],[360,0],[360,13],[325,6]],'#a86e50');for(let x=312;x<360;x+=9)p([[x,0],[x+6,0],[x+11,8],[x+5,7]],'#ead1a0');
    for(let i=0;i<3;i++){const plant=s?.alley?.pots?.[i];pot(g,70+i*110,132,1.22,plant?.kind,plant?(window.AlleyLife.ripe(s,plant)?2:plant.watered||s.totalServed>plant.planted?1:0):0,plant?.watered,i===0?window.Pottery.mounted(s?.pottery,'planter'):null)}
    p([[0,0],[66,0],[43,9],[30,10],[15,19],[0,22]],'#496f56');for(let i=0;i<12;i++){const x=(i*13)%65,y=(i*9)%15;r(x,y,4,2,'#729461')}
    for(const [x,y] of [[6,22],[15,19],[23,12],[39,8]]){l(x,y-4,x-2,y+6,'#4b775a');o(x-4,y+4,3,2,'#729161');r(x-2,y+7,3,3,'#d79a82')}
  }
  function wheel(t,x,y,rad){
    t.o(x,y,rad,rad,'#33434a');t.o(x,y,rad-2,rad-2,'#b5b39e');
    t.l(x-rad+2,y,x+rad-2,y,'#627576');t.l(x,y-rad+2,x,y+rad-2,'#627576');t.o(x,y,2,2,'#e9c98b');
  }
  function vehicle(g,x,y,k,who){
    at(g,x,y,k,t=>{
      const {r,l,o,p}=t;o(0,1,46,4,'#5b6159');
      if(who==='riders'){
        for(const [off,dy,frame] of [[16,-6,'#b95546'],[-15,0,'#edb452']]){
          const X=off,Y=dy;wheel(t,X-13,Y-7,8);wheel(t,X+14,Y-7,8);
          for(const [a,b,c,d] of [[-13,-7,-4,-18],[-4,-18,1,-7],[1,-7,-13,-7],[-4,-18,10,-19],[10,-19,1,-7],[10,-19,14,-7]])l(X+a,Y+b,X+c,Y+d,frame,2);
          r(X-8,Y-20,8,2,'#484449');l(X+10,Y-20,X+10,Y-25,'#45515a',2);r(X+8,Y-26,8,2,'#55565b');
        }
        l(22,-22,22,-49,'#665447',2);p([[24,-47],[42,-43],[24,-37]],'#db825c');r(26,-44,6,1,'#ffdaad');
      }else if(who==='farmer'){
        wheel(t,-25,-7,8);wheel(t,27,-7,8);r(-36,-19,62,9,'#446953');r(-34,-18,49,4,'#76a167');
        l(17,-17,24,-27,'#496f58',3);r(23,-28,10,3,'#767357');l(25,-24,27,-7,'#577769',2);
        for(const X of [-32,-9]){r(X,-29,19,10,'#ae8354');r(X,-27,19,2,'#e6b570');r(X,-22,19,2,'#d4a369');
          for(let j=0;j<4;j++){o(X+3+j*4,-30-j%2,4,4,j%2?'#86a555':'#507e4a');r(X+1+j*4,-32,3,2,'#b5c76a')}}
        for(const X of [-34,10])r(X,-48,2,22,'#796541');
        p([[-40,-47],[-34,-56],[10,-56],[17,-47]],'#e7c681');
        for(let i=0;i<5;i++){r(-39+i*11,-47,6,4,'#c87844');r(-33+i*11,-47,5,3,'#f5df9f')}
      }else{
        wheel(t,-24,-6,8);wheel(t,24,-6,8);
        p([[-40,-35],[10,-35],[22,-28],[33,-26],[37,-16],[37,-8],[-40,-8]],'#536979');
        r(-39,-34,48,22,'#7993a2');r(-37,-32,44,16,'#384f61');r(-37,-28,44,2,'#b9936e');r(-37,-16,44,3,'#ceaa83');
        p([[12,-33],[18,-28],[27,-26],[30,-22],[13,-22]],'#c5ded0');r(13,-19,13,1,'#b5c8ba');r(33,-15,5,3,'#eac77e');
        for(const [X,col] of [[-30,'#9eb4a0'],[-16,'#dda16d'],[-3,'#9eb4cf']]){
          r(X-2,-27,4,3,col);o(X,-21,5,4,col);r(X-3,-18,6,1,'#d8c39e')}
        r(-41,-36,52,3,'#d3ad7b');r(-38,-37,47,1,'#f2d299');
      }
    });
  }
  function parking(g,s){
    const {r,l,o,p}=brush(g);r(0,0,W,H,'#9db9b9');r(0,43,W,48,'#dccdab');
    for(let i=0;i<6;i++){const x=i*69-28,y=49+(i%2)*5;r(x,y,62,52,i%2?'#ccba98':'#dbccab');
      p([[x-4,y],[x+5,y-13],[x+51,y-13],[x+65,y]],'#776e64');
      for(let j=0;j<3;j++){r(x+8+j*16,y+8,10,16,'#837e6d');r(x+9+j*16,y+9,8,11,'#aab5a0')}}
    o(23,66,27,24,'#698a72');o(4,53,31,23,'#819c7d');r(15,75,8,28,'#7e735d');
    r(0,96,W,64,'#adada0');r(0,97,W,3,'#e7d5b4');
    for(let i=0;i<4;i++)l(0,103+i*12,360,112+i*12,'#969e92');
    p([[51,123],[240,103],[311,132],[107,151]],'#9ba295');
    l(51,123,240,103,'#f5e6bd',2);l(240,103,311,132,'#f5e6bd',2);l(311,132,107,151,'#f5e6bd',2);l(107,151,51,123,'#f5e6bd',2);
    r(289,49,3,58,'#627775');r(278,35,25,22,'#f3e5bd');r(280,37,21,18,'#486a70');
    brush(g).text('P',290,35,15,'#f9efd1');
    const v=s?.alley?.visit;if(v)vehicle(g,177,131,1.55,v.who);
  }
  function stool(t,x,y){
    t.r(x-8,y-5,17,4,'#bd905f');t.r(x-7,y-2,3,7,'#786248');t.r(x+5,y-2,3,7,'#765740');t.r(x-6,y-6,13,2,'#e1b577');
  }
  function patron(g,x,y,i,fed,k=1){
    at(g,x,y,k,({r,o,p})=>{
      const short=i===1?3:0;
      r(-5,-7,3,10,'#484552');r(2,-7,3,10,'#53515b');
      p([[-5,-19+short],[3,-20+short],[7,-14],[6,-6],[-7,-6],[-8,-13]],shirts[i]);r(-5,-16+short,2,6,'#f0d5a37a');
      o(0,-23+short,5,6,'#dfad87');o(-1,-26+short,5,4,hair[i]);r(-6,-25+short,3,7,hair[i]);
      if(i===0){r(-6,-28,12,3,'#577a68');r(-3,-30,8,3,'#688c75')}
      if(i===1){r(-8,-26+short,4,4,hair[i]);r(-7,-25+short,2,2,'#e09b57')}
      if(fed==='food'){o(5,-11,5,2,'#fff0be');p([[0,-11],[10,-11],[8,-7],[3,-7]],'#9abbac')}
      if(fed==='drink'){r(3,-14,6,8,'#d5bd91');r(4,-12,4,5,'#a15d67');r(6,-18,1,6,'#e7d9af')}
    });
  }
  function film(g,x,y,w,h,id,time=0,focus=52){
    g.save();g.translate(x,y);g.scale(w/90,h/42);const t=brush(g),{r,l,o,p}=t;
    g.beginPath();g.rect(0,0,90,42);g.clip();
    const motion=Math.floor(time*3)%38;
    r(0,0,90,42,id==='lantern'?'#81506a':id==='post'?'#698a99':'#b5c5a4');o(70,10,6,6,'#fff0ae');
    p([[0,29],[14,19],[24,24],[38,15],[55,28],[70,18],[88,23],[90,40],[0,42]],id==='lantern'?'#503b55':'#618c86');
    if(id==='cat'){
      r(0,32,90,10,'#789d92');for(let i=0;i<5;i++)r((i*21+motion)%90,36+i%2*3,8,1,'#b5c3a1');
      p([[4,29],[16,25],[32,22],[52,22],[75,28],[84,30],[82,33],[59,28],[32,26],[15,30],[4,33]],'#805949');
      for(let i=0;i<5;i++)r(12+i*15,22+(i-2)**2,2,6,'#8b6554');
      const X=21+motion,Y=23;r(X,Y-3,10,4,'#bd743e');r(X+7,Y-7,5,5,'#d6934d');r(X+7,Y-9,2,3,'#a7683f');r(X+10,Y-9,2,3,'#a7683f');l(X,Y-2,X-4,Y-7,'#ad6b40',2);
    }else if(id==='post'){
      r(0,31,90,11,'#d5bc91');const X=5+motion;r(X,21,23,9,'#466e63');r(X+18,23,12,7,'#688d72');r(X+20,23,6,3,'#d5deb0');
      o(X+5,31,3,3,'#435251');o(X+23,31,3,3,'#435251');r(X+3,23,9,5,'#d9bc76');l(X+3,23,X+8,26,'#987e5b');
    }else{
      for(let i=0;i<5;i++){const X=8+i*18,Y=9+(i%2)*6+Math.floor(Math.sin(time+i)*2);l(X,0,X,Y,'#514553');o(X,Y+3,4,6,'#e59f61');r(X-2,Y-1,5,6,'#f7c47b')}
      r(0,32,90,10,'#604455');l(5,34,79,29,'#be846c');
    }
    if(focus<40||focus>65){g.globalAlpha=.28;r(0,0,90,42,'#eadcc3');for(let Y=1;Y<42;Y+=4)r(0,Y,90,1,'#c8b29a');g.globalAlpha=1}
    g.restore();
  }
  function screen(g,x,y,k,m,t=0){
    at(g,x,y,k,({r,l,o})=>{
      l(-52,-26,-54,35,'#806d61',2);l(51,-26,53,34,'#806d61',2);
      r(-53,-28,106,4,'#6b5550');r(-50,-25,100,49,'#d5bfa3');r(-48,-23,96,44,'#f6e7bb');
      if(m.stage==='show'||m.stage==='closed'||m.stage==='photo')film(g,-46,-22,92,43,m.film,t,m.focus);
      else{
        const clear=m.focus>=40&&m.focus<=65,ink=clear?'#7e8c82':'#b0ae95';
        l(-47,-23,46,-23,'#fff3cf');o(0,-1,12,12,ink);o(0,-1,9,9,'#ece0b9');o(0,-1,5,5,ink);
        for(let i=0;i<5;i++){r(-38+i*3,-8,clear?1:2,14,ink);r(24+i*3,-8,clear?1:2,14,ink)}
      }
      r(-52,21,105,3,'#806850');
    });
  }
  function lights(t,left,right,top,drop){
    let prev=top;
    for(let i=1;i<=12;i++){const x=left+(right-left)*i/12,y=top+Math.round(Math.sin(Math.PI*i/12)*drop);
      t.l(left+(right-left)*(i-1)/12,prev,x,y,'#534e56');prev=y;
      if(i%2){t.o(x,y+5,5,5,'#f8ce7822');t.l(x,y,x,y+3,'#79604f');t.o(x,y+5,2,3,i%4===1?'#ffe49a':'#efa17c');t.r(x,y+4,1,2,'#fff7c2')}}
  }
  function courtyardShops(t){
    const {r,l,o,p}=t;
    // Little Lin's greenhouse and the post office frame whichever wall the player picks.
    r(1,61,52,28,'#4e6561');r(5,65,45,21,'#c19b76');r(8,66,16,17,'#e4bc88');r(29,66,17,17,'#8f9280');
    p([[0,60],[7,48],[21,41],[34,41],[49,49],[55,60]],'#547478');
    for(const [x,y,end] of [[5,57,18],[16,57,24],[32,57,29],[48,57,35]])l(x,y,end,44,'#8aa5a0');
    r(1,58,53,4,'#384f57');r(3,63,48,2,'#627d72');r(25,64,3,23,'#576960');
    for(const [x,h,c] of [[7,6,'#b27983'],[12,10,'#da9b93'],[18,8,'#dba466'],[34,10,'#b98799'],[41,7,'#d9a756'],[47,8,'#ca827d']]){
      l(x,82,x-1,82-h,'#527567');o(x-1,82-h,2,2,c);r(x,81-h,1,1,'#f0d199')}
    r(0,83,54,4,'#7c6556');r(5,87,43,3,'#4e5356');
    p([[294,46],[300,34],[346,34],[359,46]],'#3b5059');r(293,45,67,3,'#81918a');
    r(298,48,62,40,'#9a8979');r(306,62,26,25,'#435c60');r(309,65,19,16,'#e2b781');
    r(318,64,2,19,'#7d7969');r(307,73,23,2,'#958472');r(305,82,27,3,'#6d6861');
    r(336,56,15,32,'#556a69');r(338,59,11,12,'#b99c7c');r(338,75,8,10,'#6e8175');r(346,73,2,2,'#e2c492');
    r(302,49,33,9,'#46585c');r(303,50,31,1,'#a58f70');t.text('巷口邮站',318,50,6,'#eacf9d');
    r(352,68,7,20,'#44655c');r(351,66,9,3,'#728b73');r(354,71,4,2,'#d7bf87');
  }
  function noodleStall(t){
    const {r,l,o,p}=t;
    o(20,145,24,4,'#444b576e');r(0,104,2,32,'#795641');r(36,104,2,30,'#906b51');
    p([[0,99],[28,99],[43,106],[39,108],[0,108]],'#db9a68');
    for(let i=0;i<4;i++){p([[i*11-3,100],[i*11+2,100],[i*11+10,106],[i*11+4,106]],'#f0ca8a');r(i*11,107,7,3,'#ab6754')}
    r(0,128,40,14,'#aa7657');r(0,125,42,4,'#d6aa77');r(2,132,36,1,'#d49966');r(3,141,4,4,'#654e48');r(33,141,4,4,'#654e48');
    for(const x of [9,23]){o(x,122,5,2,'#ead6a5');p([[x-5,122],[x+5,122],[x+3,125],[x-2,125]],'#88a598');l(x,120,x+3,116,'#795d4f')}
    l(31,111,31,120,'#805d4e');o(31,116,3,4,'#edab65');r(30,114,2,3,'#ffe3a4');
  }
  function movie(g,m,t=0){
    const b=brush(g),{r,l,o,p}=b;
    r(0,0,W,H,'#344966');r(0,34,W,15,'#4c6079');r(0,49,W,39,'#716d7b');o(311,20,13,13,'#d7c78c22');o(311,20,9,9,'#f2dca3');
    for(let i=0;i<18;i++)r((i*71+17)%360,7+(i*11)%43,1+(i%4===0),1,'#c0c9bc');
    for(let i=0;i<8;i++){
      const x=i*51-15,y=54+(i*19)%18;r(x,y,49,35,i%2?'#575665':'#605b66');
      p([[x-6,y],[x+8,y-12],[x+41,y-12],[x+52,y]],'#3e4657');
      for(let j=0;j<2;j++){r(x+8+17*j,y+5,9,13,'#3e4955');r(x+9+17*j,y+6,6,9,(i+j)%3?'#ba9976':'#e3be83')}
    }
    r(0,88,W,72,'#7a7880');r(0,88,W,7,'#6e6e77');r(0,124,W,36,'#817c7d');
    for(let j=0;j<6;j++){const Y=92+j*13;r(0,Y,360,1,'#676b74');
      for(let i=0;i<8;i++){const X=i*56+j%2*24;r(X,Y,1,13,'#6f7077');r(X+3,Y+1,10+(i*7+j)%23,1,'#92908b');
        if((i+j)%4===1){l(X+9,Y+7,X+13,Y+5,'#6b6b73');r(X+12,Y+8,4,1,'#9b9187')}}}
    courtyardShops(b);
    for(const [x,y] of [[99,141],[226,127],[322,114]]){o(x,y,10,2,'#72747a');r(x-7,y,9,1,'#b0a69a')}
    r(316,146,25,6,'#5b626b');for(let i=0;i<6;i++)r(318+i*4,147,1,4,'#95938e');
    lights(b,0,359,5,22);lights(b,255,360,37,9);
    const active=['show','closed','photo'].includes(m.stage);
    if(m.wall){const X=m.wall==='west'?107:250;if(active)p([[185,105],[X-48,31],[X+46,31],[185,108]],'#d6c79350');screen(g,X,53,1,m,t)}
    r(175,98,15,9,'#424c56');o(178,96,4,4,'#a38a6d');o(187,95,5,5,'#b09877');r(189,100,4,3,'#efcf85');l(181,108,176,117,'#57535a',2);l(183,108,190,117,'#57535a',2);
    for(let i=0;i<6;i++)if(m.seats.includes(i)){const [x,y]=places[i];o(x+3,y+4,i<3?10:13,3,'#565961');stool(b,x,y);if(active)patron(g,x,y-2,i,m.served.includes(i)&&window.AlleyLife.requestAt(m,i),i<3?.8:1)}
    if(active)noodleStall(b);
  }
  function street(g,s,layout){
    const a=s.alley;if(!a)return;const b=layout.find(i=>i.id==='balcony');
    const planter=s.planter||window.Pottery.mounted(s.pottery,'planter');
    if(b&&a.pots)a.pots.forEach((z,i)=>{if(z||i===0&&planter)pot(g,b.x*560-23+i*23,b.y*294-18,.46,z?.kind,window.AlleyLife.ripe(s,z)?2:z&&(z.watered||s.totalServed>z.planted)?1:0,z?.watered,i===0?planter:null)});
    const v=window.AlleyLife.present(s);if(v&&layout.some(i=>i.id==='parking'))vehicle(g,485,255,.91,v.who);
  }
  function streetMovie(g,s,time=0,frameOnly=false){
    const m=s.alley?.market;if(!m||(!m.wall&&!m.seats.length)||m.stage==='break')return;
    const live=m.stage==='show'||m.stage==='closed',x=m.wall==='west'?76:459,y=175;
    if(frameOnly){if(live&&m.wall)film(g,x-42,y-20,84,40,m.film,time,m.focus);return}
    const b=brush(g);
    if(live)lights(b,18,544,105,35);
    if(m.wall)screen(g,x,y,.92,m,time);
    for(const i of m.seats){const sx=125+(i%3)*104+(i<3?25:0),sy=i<3?245:270;stool(b,sx,sy);if(live)patron(g,sx,sy-2,i,m.served.includes(i)&&window.AlleyLife.requestAt(m,i),i<3?.82:1)}
    if(live){b.r(185,228,14,8,'#3a4953');b.o(188,225,4,4,'#aa926c');b.o(196,225,4,4,'#aa926c');b.r(198,230,3,2,'#f8dc90')}
  }
  function paint(c,type,s,photo,time=0){
    if(!c)return;if(c.width!==W||c.height!==H){c.width=W;c.height=H}
    const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    if(type==='garden')garden(g,s);else if(type==='parking')parking(g,s);
    else movie(g,photo||s.alley.market,time);
  }
  window.AlleyArt={paint,street,streetMovie,places};
})();
