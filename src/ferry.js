(() => {
  'use strict';
  const ports={
    market:{name:'芦湾鱼市',short:'鱼市',cargo:'鲜鱼篓',unit:'篓',fare:9,kind:'fish'},
    willow:{name:'柳汀客栈',short:'客栈',cargo:'春茶箱',unit:'箱',fare:8,kind:'tea'},
    kiln:{name:'青瓦窑口',short:'窑口',cargo:'青瓷匣',unit:'匣',fare:11,kind:'clay'}
  };
  const skies={
    clear:{name:'晴水',note:'水面平缓，适合试走近路。',flow:0},
    mist:{name:'晨雾',note:'河标时隐时现，慢桨能多留些纠偏余地。',flow:5},
    rain:{name:'暴雨',note:'第二段会遇雨墙。靠湾可以等雨，有货架还能系双绳护货。',flow:9},
    low:{name:'浅水',note:'芦汊露出沙脊，满载时需要浅水龙骨。',flow:3}
  };
  const calendar=['clear','mist','low','rain','clear','rain','low','mist'];
  const routes={channel:{name:'走大河',time:3,marks:['石桥洞','白鹭洲','埠头灯']},reed:{name:'穿芦汊',time:2,marks:['芦花口','沙脊弯']}};
  const squalls={
    wait:{name:'靠湾等雨',note:'多花两刻，保干燥，雨后横流减弱。',delay:2,flow:-6,wear:4},
    lash:{name:'系双绳压篷',note:'多花一刻，保干燥。需要绑货木架。',delay:1,flow:-2,wear:8},
    run:{name:'趁水抢渡',note:'照常赶路，横流更强，篷布多磨损。',delay:0,flow:4,wear:15}
  };
  const atSquall=v=>v?.sky==='rain'&&v.moves.length===1&&!v.squall;
  const hulls={
    skiff:{name:'乌篷客舟',cols:3,hold:4,price:0},
    barge:{name:'双舱货驳',cols:4,hold:7,price:104}
  };
  const fittings={
    bench:{name:'靠窗长凳',price:14,size:2,weight:1,note:'添 2 个客位',color:'#ba694f'},
    rack:{name:'绑货木架',price:16,size:2,weight:2,note:'添 2 个货位',color:'#8a7641'},
    chest:{name:'保鲜冰舱',price:24,size:1,weight:2,note:'鲜鱼保鲜，多得鱼钱',color:'#46878a'},
    stove:{name:'船头茶炉',price:19,size:1,weight:1,note:'给旅客热茶，多收茶钱',color:'#a45937'}
  };
  const upgrades={
    length:{name:'接长船身',price:38,note:'多一列舱格，载重加 2。'},
    keel:{name:'浅水龙骨',price:32,note:'满载也能过浅滩，少磨船底。'},
    tiller:{name:'铜套长舵',price:28,note:'航行时舵更稳，容易对准河标。'}
  };
  const parts={
    hull:{name:'船底',warnAt:45,symptom:'船板渗水，过河要多花一刻。',steps:['合上补板','钉住船首一端','钉住船尾一端'],marks:[28,73]},
    rudder:{name:'船舵',warnAt:50,symptom:'舵轴松旷，过河标的余量变小。',steps:['摆正舵叶','插进轴销','扣紧销环'],marks:[64,37]},
    canvas:{name:'篷布',warnAt:50,symptom:'雨水会打湿旅客和货物。',steps:['拉齐布边','穿过第一针眼','收紧末针'],marks:[34,77]}
  };
  const keys=Object.keys, has=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  const num=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const guests=()=>window.RiverInn.guests;
  const guestName=id=>guests()[id]?.name||'赶集的街坊';
  const ok=message=>({ok:true,message}),no=message=>({ok:false,message});
  function newBoat(type,port){
    return {type,port,up:[],parts:{hull:100,rudder:100,canvas:100},stock:{},layout:[
      {kind:type==='skiff'?'bench':'rack',x:0,y:0,vertical:false},
      {kind:'rack',x:0,y:1,vertical:false}
    ]};
  }
  const empty=()=>({rev:0,trips:0,earned:0,selected:'skiff',boats:{skiff:newBoat('skiff','market')},voyage:null,repair:null,log:[]});
  const boat=f=>f.boats[f.selected];
  const weather=f=>calendar[f.trips%calendar.length];
  const cols=b=>hulls[b.type].cols+Number(b.up.includes('length'));
  const cells=(m)=>Array.from({length:fittings[m.kind].size},(_,i)=>[m.x+(m.vertical?0:i),m.y+(m.vertical?i:0)]);
  function fits(b,m,skip=-1){
    if(!has(fittings,m.kind)||!num(m.x)||!num(m.y)||typeof m.vertical!=='boolean')return false;
    const used=b.layout.flatMap((item,i)=>i===skip?[]:cells(item));
    return cells(m).every(([x,y])=>x<cols(b)&&y<2&&!used.some(([u,v])=>u===x&&v===y));
  }
  function capacity(b){
    let seats=1,cargo=b.type==='barge'?2:1,trim=0;
    for(const m of b.layout){
      if(m.kind==='bench')seats+=2;
      if(m.kind==='rack')cargo+=2;
      const footprint=cells(m);
      trim+=fittings[m.kind].weight*footprint.reduce((s,[,y])=>s+(y?1:-1),0)/footprint.length;
    }
    return {seats,cargo,trim,load:hulls[b.type].hold+2*Number(b.up.includes('length'))};
  }
  function candidate(s,dest){
    if(dest!=='willow')return null;
    const ids=keys(guests()),inn=s.inn;
    return ids.map((_,i)=>ids[(s.ferry.trips+i)%ids.length]).find(id=>
      !inn.ferryGuests[id]&&!inn.rooms.some(r=>r.stay?.guest===id||r.hold?.guest===id))||null;
  }
  function order(s,dest){
    const f=s.ferry,b=boat(f),index=keys(ports).indexOf(dest),toInn=dest==='willow';
    const guest=candidate(s,dest);
    return {guest,people:toInn?2+f.trips%2:1+(f.trips+index)%3,freight:2+(f.trips+index)%3,
      peopleFare:toInn?12:10,cargoFare:ports[b.port].fare+(dest==='kiln'?1:0)};
  }
  function restriction(s,dest,route,pax,freight){
    const f=s.ferry,b=boat(f),c=capacity(b);
    if(!has(ports,dest)||dest===b.port||!has(routes,route))return '先选另一处码头和航线。';
    const o=order(s,dest);
    if(!num(pax)||!num(freight)||pax>o.people||freight>o.freight)return '这班码头没有这么多客货。';
    if(!pax&&!freight)return '至少带上一位旅客或一件货。';
    if(pax>c.seats||freight>c.cargo||pax+freight>c.load)return '舱位或载重不足，少带一些或改装船舱。';
    if(route==='reed'&&weather(f)==='low'&&pax+freight>=c.load-1&&!b.up.includes('keel'))return '眼下水浅。减载、走大河，或装浅水龙骨。';
    if(b.parts.hull<20||b.parts.rudder<20)return '船底或船舵需要修到二成才能开航。';
    if(f.repair)return '先收好修船工具，再开航。';
    return '';
  }
  function pilot(b,v){
    const i=v.moves.length,pi=keys(ports).indexOf(v.to),seed=v.id*13+i*29+pi*7;
    const sign=(seed+i)%3===0?-1:1;
    const stormFlow=i>0&&v.squall?squalls[v.squall].flow:0;
    const current=sign*(4+(seed%7)+skies[v.sky].flow+stormFlow+(v.route==='reed'?5:0));
    const c=capacity(b),drift=current+Math.round(c.trim*(v.pax+v.freight)/c.load);
    const gate=clamp(31+(seed*7)%40,Math.max(18,drift+8),Math.min(82,92+drift));
    const tolerance=8+(b.up.includes('tiller')?5:0)-(b.parts.rudder<parts.rudder.warnAt?3:0)-(v.route==='reed'?1:0);
    return {gate,drift,tolerance,mark:routes[v.route].marks[i]||'泊位'};
  }
  function passage(b,v,helm,pace){
    const p=pilot(b,v),landing=clamp(helm+p.drift,0,100),error=Math.abs(landing-p.gate);
    const safe=error<=p.tolerance+(pace==='slow'?6:-1);
    return {helm,pace,landing,safe,close:error<=4};
  }
  function bill(b,v){
    const mishaps=v.moves.filter(m=>!m.safe).length,precise=v.moves.filter(m=>m.close).length;
    const slow=v.moves.filter(m=>m.pace==='slow').length,rough=v.sky==='rain',short=v.route==='reed';
    const storm=v.squall?squalls[v.squall]:null;
    const time=v.moves.length+slow+mishaps+Number(b.parts.hull<parts.hull.warnAt)+(storm?.delay||0),deadline=4;
    const fitted=k=>b.layout.some(m=>m.kind===k);
    const dry=!rough||b.parts.canvas>=parts.canvas.warnAt||['wait','lash'].includes(v.squall),goods=ports[v.from].kind;
    const travel=v.pax*v.peopleFare,freight=v.freight*v.cargoFare;
    const timely=time<=deadline?3*(Number(v.freight>0)+Number(v.pax>0)):0;
    const service=(v.pax&&dry?(precise+Number(fitted('stove'))*3)*v.pax:0);
    const cargoBonus=goods==='fish'&&fitted('chest')?v.freight*4:goods==='clay'&&!mishaps?v.freight*3:0;
    const loss=Math.min(freight, v.freight*(mishaps*(goods==='clay'?3:1)+Number(!dry)*2+(goods==='fish'&&!fitted('chest')&&time>deadline?2:0)));
    const wear={hull:Math.max(1,3+2*Number(short)+mishaps*6-2*Number(b.up.includes('keel'))),
      rudder:2+mishaps*4+Number(short),canvas:storm?.wear??(rough?12:2)};
    const total=travel+freight+timely+service+cargoBonus-loss;
    return {id:v.id,boat:b.type,from:v.from,to:v.to,route:v.route,sky:v.sky,pax:v.pax,boxes:v.freight,guest:v.guest,
      travel,freight,timely,service,cargoBonus,loss,total,time,precise,mishaps,wear,squall:v.squall,sold:null};
  }
  function syncInn(s){
    const v=s.ferry.voyage;
    s.inn.ferryAway=v?.guest||null;
  }
  function sail(s,p){
    const f=s.ferry,b=boat(f),v=f.voyage;
    if(p.cmd==='depart'){
      if(v)return no('船已经离岸了。');
      const fail=restriction(s,p.to,p.route,p.pax,p.freight);
      if(fail)return no(fail);
      const o=order(s,p.to);
      if(p.pax&&p.guest!==undefined&&p.guest!==o.guest)return no('客栈刚换了客单，请按现在等船的人重新配载。');
      if(p.pieceId!=null&&(b.port!=='kiln'||!p.freight||!window.Pottery.inStorage(s.pottery,window.Pottery.pieceById(s.pottery,p.pieceId))))return no('请从窑口库房挑一件可售的作品，并给它留一个货位。');
      f.voyage={id:f.trips+1,from:b.port,to:p.to,route:p.route,sky:weather(f),pax:p.pax,freight:p.freight,
        guest:p.pax?o.guest:null,peopleFare:o.peopleFare,cargoFare:o.cargoFare,squall:null,pieceId:p.pieceId??null,moves:[]};
      syncInn(s);return ok('解缆。看河标和水流，把船送进两支浮标之间。');
    }
    if(!v)return no('这班船还没离岸。');
    const stages=routes[v.route].time;
    if(p.cmd==='squall'){
      if(!atSquall(v)||!has(squalls,p.kind)||p.kind==='lash'&&!b.layout.some(m=>m.kind==='rack'))return no('请依照眼下的雨势和舱具决定怎么过。');
      v.squall=p.kind;return ok(squalls[p.kind].name+'。再看第二段的河标。');
    }
    if(atSquall(v))return no('前面是雨墙，先决定怎么过。');
    if(p.cmd==='steer'){
      if(v.moves.length>=stages||!num(p.helm,100)||!['slow','fast'].includes(p.pace))return no('先确认这一段的舵位和桨速。');
      const move=passage(b,v,p.helm,p.pace);v.moves.push(move);
      return ok(move.safe?'船身稳稳穿过了浮标。':'船擦过浅滩，检查下一段的横流。');
    }
    if(v.moves.length!==stages)return no('过完河标才能靠岸。');
    const receipt=bill(b,v);
    if(v.pieceId!=null){
      const pot=window.Pottery,piece=pot.pieceById(s.pottery,v.pieceId);
      if(pot.inStorage(s.pottery,piece))receipt.sold={name:piece.name,price:pot.sellStored(s,piece,receipt.mishaps?2:8)};
    }
    for(const key of keys(parts))b.parts[key]=Math.max(0,b.parts[key]-receipt.wear[key]);
    b.port=v.to;f.trips++;f.earned+=receipt.total;s.coins+=receipt.total;
    if(v.guest)s.inn.ferryGuests[v.guest]=v.id;
    f.log=f.log.concat(receipt).slice(-16);f.voyage=null;syncInn(s);
    const result=ok('靠岸收了 '+receipt.total+' 枚船钱。'+(receipt.sold?'陶款另收 '+receipt.sold.price+' 枚。':'')+(v.guest?guestName(v.guest)+'已到客栈前台。':'船已系好。'));
    if(f.trips===1)result.memory={id:'ferry-first',title:'第一张过河船票',text:'从'+ports[v.from].name+'驶到'+ports[v.to].name+'，船行收下了第一笔船钱。'};
    return result;
  }
  function refit(s,p){
    const b=boat(s.ferry);
    if(p.cmd==='upgrade'){
      if(!has(upgrades,p.kind)||b.up.includes(p.kind))return no('船上已有这项改造，或没有这张图纸。');
      const u=upgrades[p.kind];if(s.coins<u.price)return no('船钱还不够。');
      s.coins-=u.price;b.up.push(p.kind);return ok(u.name+'装好了。');
    }
    if(p.cmd==='buyBoat'){
      if(s.ferry.boats.barge||s.coins<hulls.barge.price)return no('需要 104 枚船钱，并且只能购置一艘货驳。');
      s.coins-=hulls.barge.price;s.ferry.boats.barge=newBoat('barge',b.port);s.ferry.selected='barge';
      return ok('双舱货驳在这处码头交船。');
    }
    if(p.cmd==='switch'){
      if(!has(s.ferry.boats,p.kind)||p.kind===s.ferry.selected)return no('请选择另一艘自家的船。');
      s.ferry.selected=p.kind;return ok('已到'+ports[boat(s.ferry).port].name+'照看这艘船。');
    }
    const moving=p.index!=null;
    if(moving&&(!num(p.index)||!b.layout[p.index]))return no('这件舱具已经移走了。');
    if(p.cmd==='remove'){
      if(!moving)return no('先选一件船上的舱具。');
      const [m]=b.layout.splice(p.index,1);b.stock[m.kind]=(b.stock[m.kind]||0)+1;return ok('拆下的'+fittings[m.kind].name+'收进库房，可免费再装。');
    }
    const kind=moving?b.layout[p.index].kind:p.kind,m={kind,x:p.x,y:p.y,vertical:p.vertical};
    if(!fits(b,m,moving?p.index:-1))return no('舱具会相撞或伸出船舷，换个位置或转个方向。');
    if(moving)b.layout[p.index]=m;
    else{
      const inStock=b.stock[kind]>0,price=inStock?0:fittings[kind].price;
      if(s.coins<price)return no('船钱不够造这件舱具。');
      if(inStock)b.stock[kind]--;s.coins-=price;b.layout.push(m);
    }
    return ok(fittings[kind].name+'已固定在甲板上。');
  }
  function mend(s,p){
    const f=s.ferry,b=boat(f),job=f.repair;
    if(p.cmd==='startRepair'){
      if(job||!has(parts,p.part)||b.parts[p.part]===100||!['scrap','new'].includes(p.kit))return no('先选一处损伤和一份材料。');
      const cost=p.kit==='new'?9:0;
      if(s.coins<cost)return no('新料要 9 枚，旧料可以免费用。');
      s.coins-=cost;f.repair={part:p.part,kit:p.kit,step:0};return ok('工具铺开了，先对齐两道刻线。');
    }
    if(!job)return no('先在船坞选一个修理部位。');
    if(p.cmd==='stopRepair'){
      if(job.kit==='new')s.coins+=9;f.repair=null;return ok('材料已退回，船已收工。');
    }
    const target=repairTargets(job.part)[job.step];
    if(!num(p.aim,100)||Math.abs(p.aim-target)>(job.step===0?6:9))return no('还差一点，照着白色刻线再试一次。');
    if(++job.step<3)return ok(parts[job.part].steps[job.step]+'。');
    b.parts[job.part]=Math.min(100,b.parts[job.part]+(job.kit==='new'?58:24));f.repair=null;
    return ok(parts[job.part].name+'修好了，完好度 '+b.parts[job.part]+'%。');
  }
  const repairTargets=part=>[({hull:45,rudder:57,canvas:38})[part],...parts[part].marks];
  function act(s,p){
    const f=s.ferry;
    if(!p||p.rev!==f.rev)return no('船簿已翻页，请按最新的船况再试。');
    let result;
    if(['depart','steer','dock','squall'].includes(p.cmd))result=sail(s,p);
    else if(f.voyage)return no('先靠岸，再动船上的工具。');
    else if(['startRepair','repairStep','stopRepair'].includes(p.cmd))result=mend(s,p);
    else if(f.repair)return no('先把眼前这处补好，或收工退料。');
    else if(['upgrade','buyBoat','switch','remove','fit'].includes(p.cmd))result=refit(s,p);
    else return no('没有这项船务。');
    if(result.ok)f.rev++;return result;
  }
  function restoreBoat(raw,type){
    if(!raw||!has(ports,raw.port))return null;
    const b=newBoat(type,raw.port);
    b.up=keys(upgrades).filter(k=>Array.isArray(raw.up)&&raw.up.includes(k));
    for(const k of keys(parts))if(num(raw.parts?.[k],100))b.parts[k]=raw.parts[k];
    for(const k of keys(fittings))if(num(raw.stock?.[k],999))b.stock[k]=raw.stock[k];
    if(Array.isArray(raw.layout)){
      b.layout=[];for(const item of raw.layout.slice(0,10)){
        if(item&&fits(b,item))b.layout.push({kind:item.kind,x:item.x,y:item.y,vertical:item.vertical});
      }
    }
    return b;
  }
  function restore(raw){
    const f=empty();
    if(!raw||!num(raw.rev)||!num(raw.trips)||!num(raw.earned))return f;
    f.rev=raw.rev;f.trips=raw.trips;f.earned=raw.earned;
    for(const type of keys(hulls)){const b=restoreBoat(raw.boats?.[type],type);if(b)f.boats[type]=b;}
    if(has(f.boats,raw.selected))f.selected=raw.selected;
    const b=boat(f),v=raw.voyage,c=capacity(b);
    if(v&&v.id===f.trips+1&&v.from===b.port&&has(ports,v.to)&&v.to!==v.from&&has(routes,v.route)&&v.sky===weather(f)&&
      num(v.pax,c.seats)&&num(v.freight,c.cargo)&&v.pax+v.freight>0&&v.pax+v.freight<=c.load&&
      v.peopleFare===(v.to==='willow'?12:10)&&v.cargoFare===ports[b.port].fare+Number(v.to==='kiln')&&
      (v.guest===null||v.pax>0&&v.to==='willow'&&has(guests(),v.guest))&&Array.isArray(v.moves)&&v.moves.length<=routes[v.route].time&&
      v.moves.every(m=>m&&num(m.helm,100)&&['fast','slow'].includes(m.pace))&&
      (v.squall==null? v.sky!=='rain'||v.moves.length<=1 : v.sky==='rain'&&v.moves.length>=1&&has(squalls,v.squall)&&(v.squall!=='lash'||b.layout.some(m=>m.kind==='rack')))){
      f.voyage={id:v.id,from:v.from,to:v.to,route:v.route,sky:v.sky,pax:v.pax,freight:v.freight,guest:v.guest,peopleFare:v.peopleFare,cargoFare:v.cargoFare,
        squall:v.squall??null,pieceId:v.from==='kiln'&&v.freight&&num(v.pieceId)&&v.pieceId>0?v.pieceId:null,moves:[]};
      for(const m of v.moves)f.voyage.moves.push(passage(b,f.voyage,m.helm,m.pace));
    }
    const j=raw.repair;
    if(!f.voyage&&j&&has(parts,j.part)&&b.parts[j.part]<100&&['scrap','new'].includes(j.kit)&&num(j.step,2))f.repair={part:j.part,kit:j.kit,step:j.step};
    if(Array.isArray(raw.log))f.log=raw.log.slice(-16).filter(a=>a&&num(a.id,f.trips)&&a.id>0&&has(ports,a.from)&&has(ports,a.to)&&has(routes,a.route)&&
      has(skies,a.sky)&&has(hulls,a.boat)&&(a.guest===null||has(guests(),a.guest))&&
      ['pax','boxes','travel','freight','timely','service','cargoBonus','loss','total','time','precise','mishaps'].every(k=>num(a[k]))&&
      keys(parts).every(k=>num(a.wear?.[k],100))&&a.total===a.travel+a.freight+a.timely+a.service+a.cargoBonus-a.loss
    ).map(a=>({...Object.fromEntries(['id','from','to','route','sky','boat','guest','pax','boxes','travel','freight','timely','service','cargoBonus','loss','total','time','precise','mishaps'].map(k=>[k,a[k]])),
      wear:Object.fromEntries(keys(parts).map(k=>[k,a.wear[k]])),squall:has(squalls,a.squall)?a.squall:null,
      sold:a.from==='kiln'&&typeof a.sold?.name==='string'&&a.sold.name.length<=64&&num(a.sold.price)?{name:a.sold.name,price:a.sold.price}:null}));
    return f;
  }
  window.RiverFerry={ports,skies,routes,squalls,atSquall,hulls,fittings,upgrades,parts,empty,restore,boat,weather,cols,cells,fits,capacity,guestName,order,restriction,pilot,repairTargets,bill,act,syncInn};
})();
