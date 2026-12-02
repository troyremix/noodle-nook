(() => {
  'use strict';
  // Scene coordinates use the same 560 × 294 grid as the street and its furnishings.
  const anchors={postcard:[327,266],flowers:[304,271],lantern:[332,267],raincoat:[318,271],radio:[310,269],cinema:[330,268]};
  const wood='#76543e',brass='#e3b362',dark='#353f40',paper='#f6ddb0';
  function scene(g,id){
    if(!anchors[id])return;
    const [x,y]=anchors[id];g.save();g.translate(x,y);
    const {r,l,o,p}=window.EstateArt.tools(g);
    const wheel=(cx,cy,size)=>{
      o(cx,cy,size,size,dark);o(cx,cy,size-2,size-2,'#c6b899');o(cx,cy,size-3,size-3,'#a69a7b');
      l(cx-size+3,cy,cx+size-3,cy,'#ddd4ae');l(cx,cy-size+3,cx,cy+size-3,'#ddd4ae');r(cx-1,cy-1,3,3,'#665a48');
    };
    const parcel=(cx,cy,w,h)=>{
      r(cx,cy,w,h,'#8b633e');r(cx+1,cy+1,w-2,h-3,'#cb9b60');r(cx+2,cy+2,w-4,1,'#dfba7a');
      r(cx+Math.floor(w/2),cy+1,2,h-2,'#ebc782');r(cx+2,cy+Math.floor(h/2),w-4,1,'#926b46');
    };
    const bloom=(cx,cy,col)=>{
      l(cx-3,cy+12,cx,cy,'#406956');r(cx-2,cy+7,4,1,'#84a361');o(cx,cy,4,3,col);r(cx-1,cy-1,2,2,'#ffdc82');
    };
    const lantern=(cx,cy)=>{
      r(cx-1,cy-6,2,7,'#6c5038');r(cx-5,cy,10,2,'#774534');
      o(cx,cy+9,8,8,'#a53d3c');o(cx,cy+8,6,7,'#e36742');o(cx+1,cy+8,3,6,'#fa9d54');r(cx-6,cy+5,13,1,'#ffb861');r(cx-4,cy+15,9,2,'#874931');r(cx,cy+17,1,3,brass);r(cx-1,cy+20,3,4,'#c95939');
    };
    o(3,1,id==='cinema'?39:33,4,'#ab9675');
    switch(id){
      case 'postcard':{
        wheel(-21,-5,8);wheel(17,-5,8);l(-22,-6,-8,-24,'#466f61',3);l(-8,-24,2,-6,'#477764',3);l(-20,-6,2,-6,'#719178',3);l(2,-6,12,-26,'#3d675c',3);l(12,-26,18,-5,'#658273',2);l(12,-25,9,-35,dark,2);r(7,-35,9,2,wood);
        r(-15,-26,13,3,dark);r(-32,-24,20,11,'#346e62');r(-30,-24,16,2,'#82a482');r(-29,-21,13,6,'#e6d3a1');l(-29,-21,-23,-17,'#a77f52');l(-23,-17,-17,-21,'#a77f52');
        parcel(-27,-34,13,10);parcel(-16,-32,8,8);r(15,-25,10,5,'#a57a4c');r(17,-29,8,5,'#e7cba0');break;
      }
      case 'flowers':{
        wheel(-14,-4,6);wheel(19,-4,6);l(-20,-7,-25,-24,wood,3);r(-30,-25,9,3,'#947351');
        r(-22,-19,46,14,'#507c78');r(-20,-18,42,3,'#9cb9a2');r(-19,-10,40,2,'#365e5b');
        for(let j=0;j<5;j++){const xx=-18+j*8;r(xx,-27,8,9,'#af7759');for(let n=0;n<2;n++)bloom(xx+n*3,-35-j%3*3-n*4,['#ce5a70','#e99d55','#e5bcce','#c67da2','#eebb53'][j])}
        r(23,-31,2,22,wood);l(25,-31,30,-33,wood,2);break;
      }
      case 'lantern':{
        for(const xx of [-33,31]){r(xx,-52,3,50,wood);r(xx-3,-3,9,4,'#8d7551');r(xx,-53,3,2,brass)}
        l(-32,-49,-9,-43,'#755d42');l(-9,-43,9,-42,'#755d42');l(9,-42,32,-49,'#755d42');
        lantern(-22,-44);lantern(1,-38);lantern(24,-43);
        parcel(-13,-11,27,9);r(-9,-13,17,3,'#b94439');break;
      }
      case 'raincoat':{
        o(3,0,29,3,'#9aaea3');r(-2,-1,22,1,'#d8daca');
        l(9,-42,9,-5,'#715a42',2);o(5,-5,4,3,'#805e48');p([[-15,-40],[-11,-47],[1,-54],[10,-56],[18,-53],[31,-45],[34,-40],[23,-42],[17,-39],[9,-42],[2,-39],[-5,-42]],'#3e6a80');
        p([[-9,-43],[1,-52],[9,-55],[4,-43]],'#80acb1');p([[11,-54],[17,-51],[24,-43],[17,-40]],'#65949e');r(9,-58,2,3,'#5b675b');
        r(-20,-13,4,12,'#535c53');r(-10,-13,4,12,'#535c53');r(-23,-3,7,4,'#516d77');r(-11,-3,8,4,'#516d77');
        p([[-19,-30],[-12,-33],[-6,-28],[-2,-12],[-24,-11]],'#d89231');p([[-17,-29],[-10,-28],[-6,-14],[-19,-14]],'#f2bf53');o(-15,-34,7,7,'#c7923c');o(-13,-34,4,5,'#eec49a');r(-18,-40,7,2,'#f1bc59');l(-15,-28,-14,-14,'#a77a36');break;
      }
      case 'radio':{
        parcel(-22,-13,41,14);r(-23,-15,46,3,wood);r(-22,-16,43,2,brass);
        r(-20,-36,40,20,'#443e38');r(-18,-34,36,16,'#ab6245');r(-16,-31,17,11,'#695a47');for(let i=0;i<6;i++)for(let j=0;j<4;j++)r(-15+i*3,-30+j*3,1,1,'#e5b67b');
        r(4,-32,12,4,'#d5d0a2');r(8,-32,1,4,'#b74836');o(7,-23,2,2,brass);o(14,-23,2,2,brass);l(-14,-37,-14,-41,dark,2);l(-14,-41,7,-41,dark,2);l(7,-41,7,-36,dark,2);l(12,-36,25,-51,'#778584');r(24,-52,3,2,brass);break;
      }
      case 'cinema':{
        r(-25,-52,55,36,'#4d5051');r(-23,-50,51,32,'#e8dfbf');r(-21,-48,47,28,'#aabbb1');
        o(11,-41,5,5,'#f0d1a0');p([[-21,-25],[-10,-40],[0,-30],[5,-34],[21,-21],[-21,-21]],'#738980');
        l(-25,-52,-25,-1,wood,2);l(29,-52,29,-1,wood,2);l(-29,0,-21,0,wood,2);l(25,0,33,0,wood,2);
        parcel(-40,-11,16,12);r(-40,-18,15,7,'#464949');o(-37,-20,4,4,'#354649');o(-29,-21,5,5,'#4f5d5a');o(-29,-21,2,2,'#b1b19a');r(-25,-17,4,3,'#9b8863');break;
      }
    }
    g.restore();
  }
  function keepsakes(g,list,x,y,scale){
    if(!list?.length)return;
    const {r,l,o}=window.EstateArt.tools(g);
    g.save();g.translate(x,y);g.scale(scale,scale);
    const width=list.length*13+5;
    r(0,0,width,13,'#614a37');r(1,1,width-2,11,'#bb9872');r(1,11,width-2,1,'#a17e58');
    list.forEach((item,i)=>{
      const xx=4+i*13;
      switch(item.id){
        case 'postcard':
          r(xx,2,9,8,'#f7e2b7');r(xx+1,3,7,6,'#bb6654');r(xx+2,4,5,2,'#f5cb83');r(xx+3,6,3,2,'#ddd9ae');break;
        case 'flowers':
          l(xx+1,9,xx+7,3,'#477255');r(xx+3,6,3,1,'#648758');o(xx+6,4,3,2,'#fff1c6');r(xx+6,4,1,1,'#e4a24b');break;
        case 'radio':
          r(xx,3,10,7,'#4d5761');r(xx+1,4,8,3,'#e8c594');r(xx+2,5,2,2,'#545452');r(xx+6,5,2,2,'#545452');break;
        case 'cinema':
          r(xx,3,10,6,'#d2c4d8');r(xx+2,3,1,6,'#716482');r(xx+4,4,4,1,'#7d7188');r(xx+4,6,3,1,'#93859a');break;
      }
    });
    g.restore();
  }
  window.StreetStoryArt={scene,keepsakes};
})();
