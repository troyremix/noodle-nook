(() => {
  'use strict';
  const W=560,H=294, dark='#49463a', walnut='#77513d', oak='#b98354', light='#e2b881';
  // The same miniature is used for the catalogue and for the installed object.
  function tools(g) {
    function r(x,y,w,h,c) {
      if(w<=0||h<=0)return;
      g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));
    }
    function l(x,y,u,v,c,w=1) {
      const n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)));
      for(let i=0;i<=n;i++)r(x+(u-x)*i/(n||1),y+(v-y)*i/(n||1),w,w,c);
    }
    function o(x,y,a,b,c) {
      for(let j=-b;j<=b;j++){let w=Math.round(a*Math.sqrt(Math.max(0,1-j*j/(b*b))));r(x-w,y+j,w*2+1,1,c)}
    }
    function p(pts,c) {
      const top=Math.floor(Math.min(...pts.map(v=>v[1]))),bottom=Math.ceil(Math.max(...pts.map(v=>v[1])));
      for(let y=top;y<bottom;y++) {
        const hits=[];for(let i=0;i<pts.length;i++) {
          const [a,b]=pts[i],[u,v]=pts[(i+1)%pts.length];
          if((b<=y+.5&&y+.5<v)||(v<=y+.5&&y+.5<b))hits.push(a+(u-a)*(y+.5-b)/(v-b));
        }
        hits.sort((a,b)=>a-b);for(let i=0;i+1<hits.length;i+=2)r(Math.ceil(hits[i]),y,Math.ceil(hits[i+1])-Math.ceil(hits[i]),1,c);
      }
    }
    function text(s,x,y,n,c,align='center'){g.save();g.font='bold '+n+'px "Microsoft YaHei","SimHei",sans-serif';g.fillStyle=c;g.textAlign=align;g.textBaseline='top';g.fillText(s,x,y);g.restore()}
    return {r,l,o,p,text};
  }
  function flower(t,x,y,h,v=0) {
    const {l,r}=t, colors=v?['#b56d83','#e599ab','#f3c4bd']:['#c78045','#e4ad52','#f8d482'];
    l(x,y,x+2,y-h,'#4c6b50');r(x-2,y-h*.55,4,2,'#779465');r(x+2,y-h*.67,4,2,'#688657');
    r(x,y-h-1,5,3,colors[0]);r(x+1,y-h-2,3,5,colors[1]);r(x+1,y-h-1,1,2,colors[2]);
  }
  function paintItem(g,id,x,y,v=0,options={}) {
    g.save();g.translate(Math.round(x),Math.round(y));if(options.scale)g.scale(options.scale,options.scaleY||options.scale);
    const t=tools(g),{r,l,o,p,text}=t;
    const palettes={
      table:[['#815e3d','#b68a56','#d7ae71'],['#3f5966','#688796','#aec3b6']],
      bench:[['#74523b','#a87b54','#cc9b71'],['#395e50','#5c8270','#a2b69b']],
      awning:[['#3d5963','#62818c','#aec1b5'],['#994d3a','#ca7550','#e8ac7a']],
      balcony:[['#72513d','#a77d56','#ccaa7b'],['#406753','#64816a','#a4b594']],
      bed:[['#536a72','#7798a1','#b2c0ad'],['#a98043','#d1ac69','#f1d49c']],
      rug:[['#824d3c','#bd7b57','#ecc48b'],['#48787d','#72a0a1','#c9cab1']],
      loft:[['#7a5941','#ad8158','#e1b984'],['#4e716b','#7c9c91','#bfd0b2']]
    };
    const [edge,main,hi]=palettes[id]?.[Number(!!v)]||(v?['#914c3c','#bb7154','#dfab7b']:['#465f51','#77947b','#adc29e']);
    const wood=id==='desk'?(v?'#815c43':'#bf955e'):id==='bookcase'?(v?'#b38c64':'#856146'):v?'#966549':'#a37b50',trim=v?'#583f34':'#65543d';
    function leg(x,y,h){r(x,y,4,h,trim);r(x+1,y,2,h-2,wood)}
    function shade(rx){o(0,0,rx,2,'#a08e72')}
    function frame(x,y,w,h){r(x,y,w,h,trim);r(x+2,y+2,w-4,h-4,wood);r(x+3,y+3,w-6,1,light)}
    function books(x,y,n){for(let i=0;i<n;i++){const h=6+(i*5)%7;r(x+i*4,y-h,3,h,['#ad523e','#6d9275','#d5aa58','#607f8a'][i%4]);r(x+4*i,y-h+2,3,1,'#ecd6a6')}}
    switch(id){
      case 'bunting':{
        const colors=v?['#397f6a','#e8bd50','#6ca952']:['#bc4c3b','#fceac2','#e28953'];
        for(let j=0;j<74;j++){const yy=-20+Math.round(6*Math.sin(j/73*Math.PI));r(j-37,yy,1,1,'#615642');}
        for(let j=0;j<7;j++){const xx=-34+j*10,yy=-19+Math.round(6*Math.sin((j+.4)/7*Math.PI));if(v){p([[xx,yy],[xx+8,yy+1],[xx+8,yy+11],[xx+4,yy+7],[xx,yy+11]],colors[j%3]);r(xx+2,yy+3,4,1,'#f3dc9b')}else{p([[xx,yy],[xx+8,yy+1],[xx+4,yy+13]],colors[j%3]);l(xx+1,yy+2,xx+4,yy+10,'#f4c58d')}}
        r(-38,-22,3,4,walnut);r(36,-22,3,4,walnut);break;
      }
      case 'lamp':{
        const on=options.lit!==false;
        if(on&&options.glow){o(0,-15,20,16,'rgba(255,203,106,.12)');o(0,-15,13,12,'rgba(255,212,112,.22)')}
        if(v){
          r(-1,-37,2,9,dark);r(-7,-29,14,3,'#713c31');o(0,-18,13,10,'#7b3431');o(0,-18,11,9,on?'#c74b37':'#9e534b');o(1,-18,6,9,on?'#ef7050':'#b57366');r(-6,-23,1,11,'#9b3b34');r(5,-24,1,12,'#a43c30');r(-9,-20,19,1,'#f19266');r(-6,-9,13,3,'#8d4a32');r(-1,-6,2,4,'#eaa548');for(const dx of [-3,0,2])r(dx,-3,2,4+(dx===0?2:0),'#cd4c34');break;
        }
        r(-4,-35,8,3,trim);r(-1,-32,2,6,dark);
        p([[-7,-27],[7,-27],[11,-19],[9,-9],[5,-5],[-5,-5],[-10,-10],[-11,-19]],v?'#925242':'#a97143');
        o(0,-16,9,10,on?(v?'#df8e61':'#ebbb6a'):'#b79f7c');
        o(1,-16,6,10,on?'#ffdb94':'#c8b38e');r(-4,-23,1,14,'#d0985e');r(4,-23,1,14,'#d0985e');
        r(-7,-26,14,3,trim);r(-6,-7,12,3,trim);r(-1,-4,2,3,oak);r(-2,-1,4,2,v?'#b25849':'#a97840');break;
      }
      case 'plant':{
        shade(15);r(-10,-13,21,12,v?'#a75d45':'#5c8174');r(-12,-16,25,5,v?'#bf7852':'#8bad95');r(-11,-16,22,2,v?'#dfae81':'#c0c9a9');r(-7,-10,3,7,v?'#ce8b65':'#9ab09a');
        for(let i=0;i<13;i++){const dx=(i*7%25)-12,dy=-21-(i*11%18);l(0,-15,dx,dy,'#4f6548');o(dx,dy,4,3,['#587650','#75915a','#8ca565'][i%3]);r(dx-2,dy-2,3,1,'#b5bb7a')}
        if(v)for(let i=0;i<5;i++)flower(t,-9+i*4,-23,7+i%3,1);break;
      }
      case 'stove':{
        frame(-17,-12,36,12);r(-16,-11,34,4,v?'#9eb9a6':'#676c63');r(-14,-7,30,5,v?'#80a396':'#545b52');r(-12,-6,6,3,'#454f44');r(8,-6,6,3,'#484e43');
        r(-15,-15,32,3,dark);r(-10,-17,20,3,'#cf8f44');r(-9,-18,18,2,'#f2ba61');
        o(0,-20,13,4,'#59655c');r(-13,-23,27,4,'#9ea99a');r(-17,-24,5,3,dark);r(12,-24,6,3,dark);o(0,-24,13,3,'#67786a');
        o(1,-24,7,2,'#e9d5a0');r(-1,-25,5,2,'#dfa649');r(-9,-22,3,2,'#c7d0b8');
        r(-3,-30,1,4,'#dfd8b5');r(-2,-33,1,3,'#eee4c9');r(4,-34,1,4,'#e5e0c7');break;
      }
      case 'table':{
        shade(31);for(const xx of [-24,20]){leg(xx-4,-10,10);leg(xx+4,-10,10);r(xx-8,-12,18,4,trim);r(xx-7,-13,16,2,wood)}
        leg(-13,-23,18);leg(11,-23,19);r(-17,-22,34,5,trim);p([[-20,-24],[-13,-30],[15,-30],[21,-24],[17,-21],[-16,-21]],wood);
        if(v){
          p([[-20,-24],[-13,-30],[15,-30],[21,-24],[18,-17],[-18,-17]],'#395a79');
          for(let j=-16;j<=13;j+=6){l(j,-27,j+3,-23,'#a9bec1');r(j,-21,3,2,'#e4dec4')}
          r(-18,-17,36,2,'#8db0bd');
        }else{o(0,-25,16,3,'#bd925b');l(-11,-25,9,-26,'#e7b676');r(-15,-24,27,1,'#d1a368')}
        o(8,-28,5,2,'#e9debd');r(6,-28,4,1,'#ad924f');l(11,-30,16,-36,trim);break;
      }
      case 'sign':{
        l(-14,-37,-19,-1,trim,3);l(12,-37,20,-1,walnut,3);p([[-14,-36],[15,-36],[12,-5],[-17,-5]],trim);
        p([[-12,-34],[12,-34],[10,-7],[-14,-7]],main);r(-10,-32,20,2,hi);text(v?'新味':'手打',0,-28,9,'#fff0c2');
        r(-9,-16,15,1,'#e1cf9d');r(-8,-12,11,1,'#cfc99e');break;
      }
      case 'bench':{
        shade(28);leg(-20,-15,15);leg(17,-15,15);leg(-21,-27,15);leg(18,-27,15);
        r(-25,-28,51,5,edge);r(-24,-27,48,2,hi);r(-25,-21,51,5,main);r(-26,-14,53,5,trim);r(-26,-15,52,3,main);
        r(-24,-15,48,1,hi);if(v){for(const xx of [-24,22]){o(xx,-20,3,3,'#375b52');r(xx-1,-20,2,7,'#3c6556')}p([[-14,-18],[-11,-23],[-4,-22],[0,-18]],'#d5b04e');r(-14,-18,15,3,'#e6c96f')}else r(11,-16,11,2,'#c9a16a');break;
      }
      case 'flowerbox':{
        shade(26);p([[-25,-13],[25,-13],[22,0],[-21,0]],trim);r(-21,-11,43,10,wood);
        for(let i=0;i<12;i++)flower(t,-21+i*3.6,-12,5+(i*7%9),v);
        if(v)for(let i=0;i<4;i++){const x=-18+i*11;r(x,-22-i%3,4,2,'#f3ddd0');r(x+1,-23-i%3,2,4,'#f6e5d4')}
        r(-26,-14,52,4,trim);r(-24,-14,49,2,'#d1a277');for(let x=-18;x<21;x+=8)r(x,-9,1,7,oak);break;
      }
      case 'awning':{
        r(-33,-24,67,3,trim);p([[-31,-23],[31,-23],[38,-7],[-38,-7]],edge);
        for(let i=0;i<7;i++){let x=-31+i*9,xx=-38+i*11;p([[x,-23],[x+9,-23],[xx+11,-8],[xx,-8]],i%2?'#e9d5a1':main);r(xx,-8,11,5,i%2?'#c8b58c':edge);r(xx+2,-3,7,2,i%2?'#c8b58c':edge)}
        l(-33,-3,-26,-11,trim);l(33,-3,25,-11,trim);break;
      }
      case 'parking':{
        p([[-43,-11],[24,-18],[44,-4],[-21,2]],v?'#b88465':'#b2aa93');
        if(v)for(let i=0;i<8;i++)l(-36+i*8,-11-i*.65,-21+i*8,-2-i*.7,'#d7b390');
        const corners=[[-42,-11],[24,-18],[43,-4],[-21,2],[-42,-11]];
        for(let j=0;j<4;j++)l(...corners[j],...corners[j+1],'#f8eac7',2);
        r(32,-40,3,33,'#646e60');r(25,-48,17,16,'#e9e5c9');r(26,-47,15,14,edge);text('P',34,-48,12,'#fff2cf');
        r(-29,-15,14,3,'#827f6e');r(-28,-16,5,2,'#e7bf72');r(-21,-16,4,2,'#e7bf72');
        if(options.vehicle||options.icon)vehicle(g,0,-13,v);
        break;
      }
      case 'balcony':{
        r(-29,-5,58,4,trim);p([[-31,-5],[31,-5],[27,0],[-27,0]],wood);
        if(v){for(let i=0;i<5;i++){const x=-27+i*11;l(x,-17,x+10,-6,'#436a56',2);l(x,-6,x+10,-17,'#5a8564',2)}}else for(let i=0;i<9;i++){r(-27+i*6,-19,2,15,trim);r(-26+i*6,-18,1,13,oak)}
        r(-30,-21,60,4,main);r(-29,-21,58,1,hi);r(-13,-14,24,8,wood);
        for(let i=0;i<7;i++)flower(t,-10+i*3,-15,5+i%3,v);break;
      }
      case 'loft':{
        frame(-25,-33,50,32);r(-22,-29,43,24,'#e7c392');frame(-18,-27,15,18);r(-15,-24,9,11,'#b1c3a9');frame(3,-27,15,18);r(6,-24,9,11,'#f2ce94');
        p([[-32,-34],[-20,-46],[18,-46],[32,-34],[24,-30],[-26,-30]],edge);l(-20,-45,20,-45,hi,2);for(let i=0;i<8;i++)l(-19+i*5,-42,-24+i*6,-35,main,2);
        if(v){r(-22,-28,44,22,'#e5dfbb');o(0,-17,12,11,'#365952');o(0,-17,9,8,'#a3c5bc');l(-8,-17,8,-17,edge,2);l(0,-24,0,-10,edge,2);r(-32,-37,5,3,edge);r(28,-37,5,3,edge)}else{for(const x of [-19,2]){l(x+3,-23,x+3,-13,trim);l(x+8,-23,x+8,-13,trim)}}
        r(-27,-33,54,3,trim);r(-25,-7,50,3,wood);r(-25,-1,50,3,trim);break;
      }
      case 'bed':{
        shade(49);leg(-42,-17,17);leg(37,-17,17);r(-45,-46,6,40,trim);r(-43,-43,3,32,wood);r(-41,-40,17,5,wood);
        p([[-43,-22],[-23,-36],[49,-23],[31,-9]],'#725c49');
        p([[-44,-25],[-23,-38],[48,-26],[30,-12]],'#e9d9b8');
        p([[-20,-25],[-7,-34],[48,-25],[31,-12]],main);p([[31,-12],[48,-25],[47,-17],[32,-5]],edge);
        p([[-22,-25],[-7,-35],[-1,-34],[-16,-24]],hi);l(-14,-23,29,-16,hi,2);
        if(v){for(const [x,y] of [[5,-28],[20,-26],[32,-24],[11,-22],[24,-19]]){r(x-2,y,5,1,'#f8dda1');r(x,y-1,1,4,'#ffdf99');r(x,y,1,1,'#b97437')}}
        else for(let i=0;i<4;i++){l(-8+i*10,-30+i*1.8,-17+i*10,-24+i*1.7,'#486e83',2);l(-5+i*10,-30+i*1.8,-14+i*10,-24+i*1.7,'#dce1c8')}
        p([[-39,-27],[-29,-33],[-16,-31],[-24,-25]],'#fcf0ce');l(-35,-25,-25,-23,'#b6b794',2);
        r(31,-15,4,16,trim);r(46,-24,4,17,trim);l(-43,-17,32,-4,trim,3);break;
      }
      case 'desk':{
        shade(34);leg(-28,-30,29);leg(24,-30,30);leg(15,-30,16);
        p([[-33,-30],[-23,-38],[33,-35],[26,-27]],wood);r(-33,-30,58,4,trim);
        r(3,-27,20,11,wood);r(5,-23,14,1,trim);r(10,-25,4,1,'#d5bb7d');
        r(-23,-49,4,13,trim);p([[-32,-47],[-25,-54],[-20,-54],[-15,-46]],main);r(-30,-47,13,2,hi);
        r(-9,-36,15,2,'#efe2b8');l(-8,-35,3,-34,'#c18e58');
        if(v){r(10,-41,8,7,'#324848');r(9,-42,10,2,'#526f69');l(13,-40,18,-53,'#af7a4d',2);l(19,-53,20,-56,'#433d35',2);r(11,-38,3,2,'#8a9c87')}else books(11,-36,3);break;
      }
      case 'rug':{
        p([[-53,-20],[29,-24],[52,-6],[-33,1]],edge);p([[-48,-18],[28,-21],[46,-7],[-32,-2]],main);l(-45,-17,27,-20,hi,2);l(-31,-4,41,-9,hi,2);
        for(let i=0;i<8;i++){const x=-30+i*8;if(v){l(x-4,-17,x+2,-9,'#3d7579',2);l(x+1,-18,x+7,-10,'#d0e0c2',2)}else p([[x,-12],[x+3,-16],[x+7,-12],[x+4,-9]],hi);l(-48+i*3,-18+i*2,-52+i*3,-17+i*2,'#e2d2ab');l(32+i*2,-22+i*2,36+i*2,-23+i*2,'#e2d2ab')}
        break;
      }
      case 'bookcase':{
        shade(22);frame(-22,-58,44,56);r(-17,-52,34,19,'#776349');r(-17,-29,34,19,'#756048');
        books(-15,-34,6);books(-14,-11,4);r(5,-20,10,8,main);r(4,-21,12,2,hi);flower(t,7,-21,8,v);
        r(-22,-33,43,3,oak);r(-22,-9,43,3,oak);r(-24,-59,48,4,wood);leg(-19,-3,3);leg(15,-3,3);break;
      }
      case 'curtain':{
        r(-36,-48,74,3,trim);for(const xx of [-35,20]){
          p([[xx,-45],[xx+15,-45],[xx+10,-19],[xx+15,-2],[xx,-1],[xx+3,-20]],main);
          l(xx+4,-44,xx+6,-21,hi,2);l(xx+11,-43,xx+7,-22,edge);r(xx+2,-22,11,3,'#d1ac6a');l(xx+6,-19,xx+4,-3,hi,2);
        }break;
      }
    }
    g.restore();
  }
  function vehicle(g,x,y,v) {
    g.save();g.translate(x,y);const {o,r,l,p}=tools(g);
    for(const xx of [-18,19]){o(xx,5,7,7,'#514c44');o(xx,5,5,5,'#b1b4a3');o(xx,5,2,2,'#73796d')}
    const col=v?'#b76d4f':'#778e75',hl=v?'#d99a6b':'#a1b295';
    p([[-23,-9],[-9,-11],[-2,-4],[6,-3],[10,-16],[15,-14],[19,0],[13,1],[10,6],[-7,5],[-10,1],[-22,1]],col);
    r(-22,-11,18,4,'#574e42');r(-21,-12,16,2,'#887a62');r(-19,-6,12,2,hl);l(13,-10,17,3,'#605c4e',2);
    l(11,-13,8,-22,'#5b665b',2);r(5,-22,8,2,dark);r(12,-18,5,4,'#ecd694');
    r(-28,-22,13,11,'#8d7151');r(-27,-21,11,8,'#c6a776');r(-23,-22,2,10,'#ac8c63');g.restore();
  }
  const metrics={bunting:[80,27],lamp:[30,40],plant:[33,41],stove:[42,37],table:[66,39],sign:[44,42],bench:[60,33],flowerbox:[58,37],awning:[81,29],loft:[67,50],parking:[95,55],balcony:[65,32],bed:[104,50],desk:[74,60],rug:[115,31],bookcase:[55,64],curtain:[80,54]};
  window.drawDecorSprite=function(canvas,id,variant=0){
    const dim=metrics[id];if(!dim)return;
    canvas.width=canvas.height=70;const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
    const scale=Math.min(60/dim[0],58/dim[1],1.8);
    paintItem(g,id,35,Math.floor((70+dim[1]*scale)/2)-4,variant,{scale,icon:true});
  };
  function upperFloor(g,v,night){
    const {r,l,o,p}=tools(g);
    const beam=v?'#4e7066':'#875a3c', mid=v?'#86a696':'#bb8c55',high=v?'#bac8ac':'#dfb783';
    p([[97,31],[397,32],[440,20],[441,84],[396,101],[98,99]],'#936f50');
    r(101,34,296,62,'#e2c598');r(104,39,289,51,'#ecd5a6');
    p([[399,35],[438,22],[438,82],[399,97]],'#ba9d77');l(434,25,436,80,'#8d795b',4);
    for(let j=0;j<90;j++){const x=102+j*37%291,y=41+j*17%48;r(x,y,j%4+1,1,j%2?'#dbbe93':'#f0dcad')}
    for(const x of [102,181,251,324,392]){r(x,35,5,63,beam);r(x+1,36,1,57,high)}
    r(100,86,299,6,beam);r(100,86,299,2,high);r(100,94,300,4,'#836247');
    for(const x of [124,194,268,337]){
      r(x-2,46,43,35,beam);r(x,47,39,32,mid);r(x+2,49,36,27,night?'#e4bc7b':'#96aaa0');
      r(x+4,50,13,24,night?'#f1d69a':'#afc2ad');r(x+20,50,15,24,night?'#e5c389':'#a7bbab');
      p([[x+2,48],[x+12,48],[x+8,66],[x+3,72]],'#ece0b6');p([[x+30,48],[x+37,48],[x+37,72],[x+33,62]],'#ded4ac');
      r(x+18,48,2,28,beam);r(x+2,62,36,2,mid);r(x-4,80,46,3,beam);r(x-3,79,44,2,high);
      if(v){
        r(x-3,45,45,35,'#dbdfc3');o(x+18,62,17,16,'#46655c');o(x+18,62,14,13,night?'#f2cd89':'#b4cfbf');
        for(const off of [-6,6]){l(x+18+off,51,x+18+off,73,beam,2);l(x+7,62+off,x+30,62+off,beam,2)}
        r(x+14,59,8,8,beam);r(x+16,61,4,4,night?'#ffdd97':'#b8d4c7');
      }else for(const dx of [9,27])r(x+dx,50,2,25,'#936140');
    }
    p([[408,43],[429,36],[429,60],[408,68]],beam);p([[410,44],[427,39],[427,59],[410,64]],night?'#e9c58e':'#8da99d');l(418,42,418,61,beam,2);
    // A stepped clay roof runs above the new windows; the old pitched roof is replaced.
    p([[75,34],[95,24],[111,6],[375,6],[391,2],[452,18],[459,27],[402,44],[82,44]],'#6a5041');
    p([[84,34],[110,8],[374,8],[402,33],[394,37]],v?'#587d73':'#ae7358');
    const colors=v?['#3f695f','#577d70','#709184','#52786d','#678b7c']:['#a66e55','#b47d60','#c18a66','#af795e','#b98060'];
    for(let j=0;j<3;j++){
      const y=8+j*8,left=110-j*8,right=374+j*8;
      for(let x=left,i=0;x<right;x+=10,i++){const w=Math.min(9,right-x);p([[x,y],[x+w,y],[x+w-2,y+7],[x-2,y+7]],colors[(i*13+j*7)%5]);l(x+1,y,x-1,y+5,v?'#a4c0a5':'#d59a72');r(x-1,y+6,w,1,v?'#385e57':'#94644e')}
    }
    p([[375,8],[390,4],[448,19],[450,24],[404,36]],'#925f4e');for(let i=0;i<7;i++)l(383+i*8,8+i*2,406+i*6,32-i,'#b07c60',2);
    l(111,6,375,6,'#cd9871',3);r(108,4,271,3,'#93654c');l(374,5,389,2,'#ab7958',2);
    p([[73,32],[83,35],[395,35],[412,30],[406,39],[398,44],[82,44],[73,39]],'#614a3b');
    for(let x=83;x<396;x+=8){r(x,35,7,4,'#b27c5a');r(x+1,35,4,1,'#dba177');r(x+1,40,4,3,'#936447')}
    l(405,39,456,23,'#78533f',3);l(406,37,451,23,'#c28c63',2);
    if(v){
      p([[375,7],[389,3],[450,18],[450,24],[404,36]],'#4f7369');for(let i=0;i<7;i++)l(383+i*8,8+i*2,406+i*6,32-i,'#76978a',2);
      l(110,6,376,6,'#92ac92',3);p([[73,30],[83,35],[395,35],[414,29],[406,39],[396,43],[84,43],[73,38]],'#35564d');
      for(let x=84;x<396;x+=8){r(x,35,7,4,'#69867a');r(x+1,35,4,1,'#b2c7a4');r(x+2,40,3,2,'#54756a')}
      l(405,39,457,21,'#3c6258',3);
    }
    o(249,81,5,2,'#ad815e');r(247,77,5,5,'#ad7053');r(246,75,7,2,'#799369');
  }
  function neighbors(g,state){
    const {r,l,o,p,text}=tools(g);
    // The flower shop and postal counter have distinct silhouettes and painted street signs.
    p([[13,146],[21,130],[39,119],[53,120],[71,131],[77,146]],'#38574d');
    p([[17,144],[25,131],[40,122],[52,122],[68,132],[73,144]],'#91c4b4');
    for(const [x,y,xx,yy] of [[40,122,33,144],[51,123,55,144],[24,132,20,144],[66,133,70,144],[21,137,68,137]])l(x,y,xx,yy,'#e0e7c9',2);
    p([[35,125],[39,123],[31,137],[27,137]],'#c7e1cd');
    r(13,145,63,14,'#365d4d');r(15,146,59,1,'#c2cf83');text('小 林 花 铺',45,148,8,'#fff0c8');
    r(16,161,53,42,'#637969');r(18,163,49,36,'#9eb2a0');l(21,184,37,166,'#b3c4af',3);r(39,161,3,40,'#817961');r(17,187,51,2,'#828570');
    p([[14,158],[72,158],[78,167],[11,167]],'#d6b0a9');
    for(let x=15;x<72;x+=11){r(x,162,6,7,'#be7982');r(x+6,162,5,7,'#efe0c3');r(x+1,169,4,2,'#9d6571')}
    for(let j=0;j<5;j++){const x=17+j*12,y=212+j%2*2;r(x-4,y-10,9,10,['#a5594a','#718e71','#9e6f47','#709589','#bd7d62'][j]);for(let n=0;n<3;n++){const xx=x-4+n*3,yy=y-13-(n+j)%3*3;l(x,y-10,xx,yy,'#47694b',2);o(xx,yy,3,2,['#f2bc4a','#cf677b','#ded4ea','#eba1a1','#f3d382'][j]);r(xx,yy-1,1,2,'#f6dea5')}}
    r(480,140,60,22,'#274b56');r(481,141,58,2,'#88a69c');r(482,157,55,2,'#bd9b5c');text('巷 口 邮 站',510,147,8,'#f8e4b0');
    r(490,164,28,26,'#6d7666');r(492,166,24,21,'#a5b6a0');r(503,166,2,21,'#727c69');
    r(489,188,31,4,'#897858');
    o(534,212,11,3,'#9c9075');r(527,201,13,10,'#31575d');r(524,208,19,4,'#3c5d5c');r(525,169,17,34,'#315961');r(527,169,12,30,'#467c79');r(528,173,3,24,'#679687');o(533,169,10,4,'#315760');o(533,167,8,3,'#72968b');r(524,170,19,2,'#ddc184');r(528,175,10,3,'#233f47');r(529,185,8,6,'#e4ce93');l(529,185,533,188,'#987945');l(533,188,537,185,'#987945');
    if(state.estate?.neighbors?.florist?.count){for(let i=0;i<8;i++)flower(tools(g),400+i*2,214,9+i%4,1);r(398,212,21,9,'#a97c56');r(398,212,21,2,'#d3a378')}
  }
  function room(g,state,layout){
    const t=tools(g),{r,l,o,p,text}=t,night=!!state.evening;
    const has=id=>layout.some(a=>a.id===id);
    const building=layout.find(a=>a.id==='loft'),trim=building?.variant?'#618677':'#976e4d';
    r(0,0,W,H,'#8b7054');
    // A fixed cutaway into the eaves, with two real windows onto the alley.
    r(12,8,536,276,'#4e493b');r(19,15,522,262,'#d3b389');r(48,24,464,144,night?'#c9a982':'#ead2a7');
    p([[19,15],[49,28],[49,166],[19,218]],'#c4a17d');p([[512,27],[541,15],[541,218],[512,166]],'#c3a47f');
    for(let i=0;i<70;i++){const x=54+i*47%449,y=32+i*31%106;r(x,y,2+i%4,1,night?'#c4a37d':'#dec69d')}
    r(47,145,466,23,'#c39b73');for(let x=49;x<515;x+=16){r(x,146,1,22,'#b18d68');r(x+2,146,1,19,'#d6b38a')}
    r(46,143,468,4,trim);r(45,163,470,6,'#946e52');
    p([[49,168],[511,168],[541,217],[541,276],[19,276],[19,217]],night?'#b28f68':'#c8a579');
    const courses=[168,176,186,199,215,235,259,276];
    for(let i=0;i<courses.length-1;i++){
      const y=courses[i],h=courses[i+1]-y;
      for(let x=20-(i%2)*41,j=0;x<540;x+=84,j++){const left=Math.max(x,20,49-(y-168)*.63),right=Math.min(x+83,540,511+(y-168)*.63);
        if(right<=left)continue;r(left,y+1,right-left,h-1,['#c69d70','#d0ab7c','#caa374','#d2ac7d'][(i*3+j)%4]);
        r(left,y,right-left,1,'#a6825c');r(left+1,y+2,Math.max(1,right-left-3),1,'#dcb78b');
        if(right-left>20)r(left+7+(j*9)%13,y+Math.floor(h/2),9+(j*11)%16,1,'#bc956d');
      }
    }
    if(!night){p([[110,169],[176,169],[231,237],[147,243]],'rgba(255,229,158,.27)');p([[306,169],[350,169],[400,220],[348,227]],'rgba(255,230,166,.21)')}
    for(const c of [173,372]){
      r(c-49,55,98,91,'#ad8865');r(c-46,57,92,84,trim);r(c-42,61,84,77,night?'#938f8c':'#b9d5c4');
      r(c-41,94,82,42,night?'#94917b':'#a8bba2');
      p([[c-41,107],[c-27,89],[c-12,92],[c-4,86],[c+12,94],[c+29,86],[c+41,91],[c+41,115],[c-41,115]],night?'#778774':'#88a18a');
      for(let i=0;i<3;i++){const xx=c-41+i*27,yy=113-(i%2)*5;r(xx,yy,27,23,night?'#a7987b':'#cab596');p([[xx-1,yy],[xx+6,yy-8],[xx+21,yy-8],[xx+27,yy]],'#7a8070');r(xx+6,yy+4,6,7,night?'#efd195':'#96a48e')}
      for(const i of [-15,12])r(c+i,60,3,77,trim);r(c-42,94,84,4,trim);r(c-46,136,92,5,'#976d4a');r(c-51,142,102,5,'#b6875b');r(c-50,142,99,2,'#d7ac75');
      if(night){r(c+23,68,4,5,'#ffdf9b');r(c+26,67,2,3,'#9c9a8e')}
    }
    // The stair landing is visible between the two windows.
    r(249,61,62,106,'#927055');r(253,65,53,98,'#675849');r(257,69,46,89,'#84755d');
    for(let i=0;i<6;i++){r(258+i*3,152-i*10,42-i*3,4,'#a28a6a');r(258+i*3,156-i*10,41-i*3,3,'#695947')}
    l(256,121,285,83,'#d2b081',3);r(252,65,3,96,trim);r(306,64,3,101,trim);
    r(269,49,23,8,'#a68761');r(270,50,21,6,'#d7bf91');text('楼 梯',280,49,6,'#6f5d46');
    for(const x of [45,102,221,327,470,508]){r(x,26,5,135,trim);r(x+1,27,1,134,'#c59e73')}
    p([[17,11],[541,11],[530,22],[31,22]],'#6b5643');r(40,22,483,7,'#936b4d');r(42,22,480,2,'#c69c70');
    r(18,15,7,203,'#7b5f49');r(535,15,7,204,'#7b5f49');r(17,272,525,6,'#806046');r(18,272,521,2,'#d8b184');
    // Personal effects belonging to the cook even on the first night upstairs.
    r(69,80,23,31,trim);r(71,82,19,26,'#edddad');text('安',80,87,13,'#986348');r(75,103,10,1,'#b69a67');
    if(building)window.StreetStoryArt?.keepsakes(g,state.events?.souvenirs,112,137,1.55);
    r(441,104,19,3,trim);r(445,107,2,5,'#7f6c4c');r(454,107,2,5,'#7f6c4c');
    p([[442,112],[449,110],[455,113],[458,135],[439,135]],'#77958a');r(443,121,10,6,'#a0ad94');r(455,113,5,16,'#c9b18a');
    r(275,26,1,10,dark);p([[270,37],[281,37],[287,44],[264,44]],'#7d8e70');r(267,44,17,2,'#e4bf7a');r(273,46,6,2,'#ffe2a4');
    if(!building){p([[33,160],[68,139],[107,151],[82,181]],'#8c775a');for(let i=0;i<3;i++)r(62+i*21,162-i*3,22,22,'#a4835d')}
    const movable=layout.filter(z=>z.view==='home'),curtains=movable.filter(a=>a.id==='curtain');
    for(const z of curtains)paintItem(g,z.id,z.x*W,z.y*H,z.variant,{scale:1.32,scaleY:1.83});
    for(const z of movable.filter(z=>z.id==='rug'))paintItem(g,z.id,z.x*W,z.y*H,z.variant,{scale:1.45});
    const bed=movable.find(z=>z.id==='bed');
    const freeLeft=!movable.some(z=>z.x<.38&&z.y>.8&&z.id!=='rug'), freeRight=!movable.some(z=>z.x>.65&&z.y>.8);
    const bx=bed?bed.x*W:freeLeft?129:freeRight?422:279,by=bed?bed.y*H:241;
    if(!bed){ // A straw sleeping mat, pillow, and folded linen, visibly different from the framed bed.
      p([[bx-48,by-13],[bx-22,by-35],[bx+46,by-25],[bx+20,by-4]],'#a48055');
      p([[bx-44,by-14],[bx-22,by-33],[bx+41,by-25],[bx+20,by-7]],'#beac73');
      for(let j=0;j<10;j++)l(bx-38+j*6,by-15+j*.55,bx-19+j*6,by-30+j*.55,'#cfc191');
      p([[bx-34,by-22],[bx-24,by-30],[bx-12,by-27],[bx-23,by-20]],'#e8ddbc');
      p([[bx+7,by-18],[bx+19,by-27],[bx+38,by-24],[bx+25,by-13]],'#829184');
    }
    for(const z of movable.filter(z=>!['rug','curtain'].includes(z.id)).sort((a,b)=>a.y-b.y))paintItem(g,z.id,z.x*W,z.y*H,z.variant,{scale:z.id==='bookcase'?1.48:1.16});
    if(state.estate?.stayDay===state.day&&night){
      const x=bx-26,y=by-(bed?35:23);o(x,y,6,4,'#5c4b3d');o(x+3,y+1,4,3,'#dcad80');r(x+4,y+1,2,1,'#6e5a44');r(x-2,y+4,10,3,'#9baa89');
      text('z',x+10,y-11,6,'#877f68');text('Z',x+17,y-17,8,'#877f68');
    }else if(night){
      const x=282,y=183;r(x-4,y-8,3,8,'#5d6356');r(x+2,y-8,3,8,'#5d6356');r(x-5,y-17,12,12,'#798e79');r(x-4,y-25,10,8,'#f0c39b');r(x-5,y-26,11,4,'#5c4c3f');r(x-3,y-28,6,3,'#61503e');r(x+3,y-22,1,1,dark);
    }
    if(night)r(0,0,W,H,'rgba(142,91,64,.07)');
  }
  window.EstateArt={tools,paintItem,vehicle,upperFloor,neighbors,room};
})();
