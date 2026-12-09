(() => {
  'use strict';
  const furniture={
    desk:{name:'书桌',price:0},rack:{name:'车架',price:0},lamp:{name:'阅读灯',price:0},
    cushion:{name:'软垫',price:0},screen:{name:'竹屏风',price:28},scope:{name:'观鸟镜',price:42}
  };
  const rooms={
    willow:{name:'柳岸间',view:'柳影临窗',cost:0,rep:0},
    bridge:{name:'桥影间',view:'石桥晨光',cost:68,rep:2},
    attic:{name:'听雨阁',view:'阁楼听雨',cost:148,rep:7}
  };
  const places=['临河窗下','进门处','安静墙角','床尾'];
  const trays={tea:'桂花茶',towel:'热毛巾',map:'河岸地图',earplug:'棉耳塞'};
  const rates={neighbor:{name:'街坊价',value:22},regular:{name:'常住价',value:30},scenic:{name:'雅居价',value:38}};
  const guests={
    painter:{name:'沈青禾',work:'写生画家',ask:'我想靠窗画柳影，天亮了最好能在桌边坐上一会儿。',item:'desk',spot:0,extra:'lamp',light:[65,95],tray:'tea',again:'map',room:'willow',budget:34,long:false,seal:'柳色水彩',note:'第一笔柳枝画歪了，倒很像窗外的风。'},
    rider:{name:'阿澄',work:'长途骑手',ask:'车放进门的地方最省力。骑了半天，我很想坐软一点。',item:'rack',spot:1,extra:'cushion',light:[30,60],tray:'towel',again:'map',room:'bridge',budget:30,long:true,seal:'车轮拓印',note:'我把桥头最好骑的那段路描在了背面。'},
    binder:{name:'桑婆婆',work:'古书装订师',ask:'墙角放盏灯吧，我带来的旧书还差几针。手边有桌子就更好了。',item:'lamp',spot:2,extra:'desk',light:[35,65],tray:'tea',again:'earplug',room:'attic',budget:38,long:true,seal:'线装书签',note:'从书脊取下的一小段蓝线，刚好能替你夹住这一页。'},
    birder:{name:'贺川',work:'河滩观鸟员',ask:'望远镜放窗下，清早我能看见白鹭。有张软垫，等鸟也不累。',item:'scope',spot:0,extra:'cushion',light:[70,100],tray:'map',again:'tea',room:'willow',budget:38,long:true,seal:'白鹭剪影',note:'一早看见两只白鹭，一只飞了，一只留在这张纸上。'},
    musician:{name:'南音',work:'巡演琴师',ask:'想把竹屏风挡在门口，床边安静了，明天才有力气拉琴。',item:'screen',spot:1,extra:'lamp',light:[10,40],tray:'earplug',again:'towel',room:'attic',budget:38,long:false,seal:'船歌小谱',note:'昨夜听到水拍船舷，顺手记下四个音。'},
    photographer:{name:'方遥',work:'街巷摄影师',ask:'床尾摆张书桌，铺开底片才方便。我还带了一册要用灯看的旧相片。',item:'desk',spot:3,extra:'lamp',light:[15,45],tray:'towel',again:'tea',room:'bridge',budget:34,long:false,seal:'桥灯底片',note:'桥灯刚亮的时候，你家门口刚好有人回来。'}
  };
  const guestIds=Object.keys(guests),roomIds=Object.keys(rooms);
  const has=(map,key)=>typeof key==='string'&&Object.hasOwn(map,key);
  const nat=n=>Number.isSafeInteger(n)&&n>=0;
  const isSpot=n=>Number.isInteger(n)&&n>=0&&n<4;
  const makeRoom=id=>({id,slots:[null,null,null,null],curtain:50,rate:'regular',stay:null,hold:null});
  const emptyFlood=()=>({count:0,marks:[],works:[],riderFriend:false,active:null});
  const empty=()=>({open:false,night:1,rooms:[],gear:[],ferryGuests:{},ferryAway:null,visits:{},cards:{},reputation:0,income:0,roomNights:0,last:null,past:[],flood:emptyFlood()});
  const good=(message,memory)=>({ok:true,message,memory});
  const no=message=>({ok:false,message});
  const owned=(a,id)=>has(furniture,id)&&(furniture[id].price===0||a.gear.includes(id));
  const budget=(a,id)=>guests[id].budget+(a.visits[id]?8:0);
  const weather=a=>['clear','mist','clear','rain','mist','clear','rain'][(a.night-1)%7];
  const floodTides=[
    {name:'春汛初至',boat:1,party:4,leak:2,levels:[0,1,2,3,0],forecast:'末班船约在二更靠岸。船家说，四位过河客都还在船上。'},
    {name:'顶水来船',boat:0,party:5,leak:2,levels:[1,1,2,3,0],forecast:'逆水船提前到了，五个人正等在石埠。这一夜先忙哪头，由你定。'},
    {name:'回水叠浪',boat:2,party:4,leak:1,levels:[0,2,3,3,0],forecast:'上游先来一股急水，船却要到三更才靠岸。先看好临河的木箱。'}
  ];
  const floodWatches=['初更','二更','三更','四更','破晓'];
  const floodWorks={
    sill:{name:'垫高门槛',price:18,detail:'临水的两口木箱晚一更进水。'},
    cots:{name:'大堂折叠床',price:22,detail:'腾一次大堂，最多可以铺四个床位。'}
  };
  const lastFlood=a=>a.flood.marks.at(-1);
  const nextFlood=a=>(lastFlood(a)?.night??-2)+3;
  const trunkNames={painter:'画家的画匣',rider:'骑手的路书箱',binder:'婆婆的旧书箱',birder:'观鸟手记箱',musician:'琴师的谱箱',photographer:'摄影师的底片箱'};
  const trunkName=w=>trunkNames[w.guest]||'渡口账匣';
  function mooring(w,turn,aim){
    const ebb=(w.profile+turn)%2===0;
    const drift=(ebb?-1:1)*(6+(w.night+turn*3)%8);
    const ring=25+(w.night*13+turn*11+w.profile*7)%52;
    const landing=Number.isInteger(aim)?Math.max(0,Math.min(100,aim+drift)):null;
    return {drift,ring,landing,hit:landing!==null&&Math.abs(landing-ring)<=6};
  }
  function forecastFlood(a){
    const flood=a.flood,profile=flood.count%floodTides.length;
    const waterside=a.rooms.filter(r=>r.id!=='attic'),occupied=waterside.filter(r=>r.stay);
    const candidates=occupied.length?occupied:waterside;
    const room=candidates[flood.count%candidates.length];
    const rider=a.rooms.find(r=>r.stay?.guest==='rider');
    return {night:a.night,profile,room:room?.id||'willow',guest:room?.stay?.guest||null,
      rider:!!rider&&(flood.riderFriend||!!a.visits.rider&&rider.slots[1]==='rack'),
      sill:flood.works.includes('sill'),cots:flood.works.includes('cots'),moves:[]};
  }
  function floodChoices(w,v){
    const tide=floodTides[w.profile];
    return {
      room:v.dry+v.damaged<2||!!w.guest&&!v.evacuated,
      hall:v.beds<tide.party,
      pier:v.turn>=tide.boat&&v.roof<tide.party
    };
  }
  function floodView(w){
    const v={turn:0,dry:0,damaged:0,trunks:{keepsake:'waiting',quilt:'waiting'},evacuated:false,beds:0,roof:0,wet:0,helped:false};
    const tide=floodTides[w.profile];
    for(const move of w.moves){
      for(const job of [move.job,move.help]){
        if(job==='room'){
          v.evacuated=true;
          const box=(job===move.job&&move.box)||Object.keys(v.trunks).find(id=>v.trunks[id]==='waiting');
          if(box&&v.trunks[box]==='waiting'){
            v.trunks[box]='dry';v.dry++;
            if(box==='quilt')v.beds=Math.min(tide.party,v.beds+1);
          }
        }
        if(job==='hall')v.beds=Math.min(tide.party,v.beds+(w.cots?4:2));
        if(job==='pier'){
          const extra=job===move.job&&mooring(w,v.turn,move.aim).hit?1:0;
          v.roof=Math.min(tide.party,v.roof+2+extra);
        }
      }
      if(move.help)v.helped=true;
      if(v.turn>=tide.boat)v.wet=Math.max(v.wet,tide.party-v.roof);
      v.turn++;
      if(v.turn>=tide.leak+Number(w.sill)&&v.turn<4&&v.dry+v.damaged<2){
        const order=w.profile===1?['quilt','keepsake']:['keepsake','quilt'];
        const box=order.find(id=>v.trunks[id]==='waiting');
        v.trunks[box]='wet';v.damaged++;
      }
    }
    v.sleep=Math.min(v.beds,v.roof);
    v.level=tide.levels[v.turn];
    v.dryGuests=Math.min(v.roof,tide.party-v.wet);
    v.aid=v.roof*2+v.sleep*3+v.dry*4+v.dryGuests+(v.trunks.keepsake==='dry'?3:0);
    v.rep=Number(v.roof>0)+Number(v.sleep===tide.party)+Number(v.dry===2);
    return v;
  }
  function legalFloodMove(w,m){
    if(!m||w.moves.length>=4)return false;
    const v=floodView(w),options=floodChoices(w,v);
    if(m.aim!=null&&(m.job!=='pier'||!nat(m.aim)||m.aim>100))return false;
    if(m.box!=null&&(m.job!=='room'||!has(v.trunks,m.box)||v.trunks[m.box]!=='waiting'))return false;
    if(m.job==='wait')return m.help===null&&!Object.values(options).some(Boolean);
    if(!has(options,m.job)||!options[m.job])return false;
    return m.help===null||w.rider&&!v.helped&&m.help!==m.job&&has(options,m.help)&&options[m.help];
  }
  function readWatch(raw,night,finished){
    if(!raw||!nat(raw.night)||!raw.night||!nat(raw.profile)||!floodTides[raw.profile]||
      !['willow','bridge'].includes(raw.room)||raw.guest!==null&&!has(guests,raw.guest)||!Array.isArray(raw.moves)||
      (finished?raw.night>=night||raw.moves.length!==4:raw.night!==night||raw.moves.length>=4))return null;
    const w={night:raw.night,profile:raw.profile,room:raw.room,guest:raw.guest,rider:raw.rider===true,
      sill:raw.sill===true,cots:raw.cots===true,moves:[]};
    for(const m of raw.moves){
      if(!legalFloodMove(w,m))return null;
      w.moves.push({job:m.job,help:m.help,...(m.aim==null?{}:{aim:m.aim}),...(m.box==null?{}:{box:m.box})});
    }
    return w;
  }
  function restoreFlood(a,raw){
    const f=emptyFlood();
    if(raw&&typeof raw==='object'){
      f.riderFriend=raw.riderFriend===true;
      if(Array.isArray(raw.works))f.works=Object.keys(floodWorks).filter(id=>raw.works.includes(id));
      if(Array.isArray(raw.marks)){
        for(const entry of raw.marks.slice(-8)){
          const w=readWatch(entry,a.night,true);
          if(w&&(!f.marks.length||w.night>=f.marks.at(-1).night+3))f.marks.push(w);
        }
      }
      f.count=nat(raw.count)?Math.max(f.marks.length,raw.count):f.marks.length;
      const active=readWatch(raw.active,a.night,false);
      if(active&&a.rooms.some(r=>r.id===active.room)&&(!f.marks.length||active.night>=f.marks.at(-1).night+3))f.active=active;
    }
    if(a.cards.rider?.score===5)f.riderFriend=true;
    return f;
  }
  function floodAct(s,p){
    const a=s.inn,f=a.flood;
    if(p.at!==a.night)return no('汛夜已经翻页，请看当前水报。');
    if(p.cmd==='floodStart'){
      if(f.active||a.night<nextFlood(a))return no('这一场汛夜已经交接。');
      f.active=forecastFlood(a);
      return good('值更灯已点亮。选一个地点，安排初更的差事。');
    }
    if(p.cmd==='floodBuild'){
      if(f.active||!f.count||!has(floodWorks,p.id)||f.works.includes(p.id))return no('这项修缮现在不能动工。');
      const work=floodWorks[p.id];
      if(s.coins<work.price)return no('修缮还差 '+(work.price-s.coins)+' 枚。');
      s.coins-=work.price;f.works.push(p.id);f.works=Object.keys(floodWorks).filter(k=>f.works.includes(k));
      return good(work.name+'已完工。'+work.detail);
    }
    const w=f.active,move={job:p.job,help:p.help??null,...(p.aim==null?{}:{aim:p.aim}),...(p.box==null?{}:{box:p.box})};
    if(!w||p.turn!==w.moves.length||!legalFloodMove(w,move))return no('请依照这一更的水位重新安排。');
    w.moves.push(move);
    if(w.moves.length<4)return good(floodWatches[w.moves.length]+'到了。再看一眼水尺。');
    const result=settle(s,w.night,w);
    f.active=null;f.count++;f.marks=[...f.marks,w].slice(-8);
    if(f.count===1&&!result.memory)result.memory={id:'inn-first-flood',title:'门柱上的第一道水痕',text:'渡口的雷声歇了。你在门柱上刻下汛夜的水位，拾起大堂里还带着水汽的灯。'};
    return result;
  }
  function restoreBill(b){
    if(!b||!nat(b.night)||b.night<1||!nat(b.total)||!Array.isArray(b.rows)||b.rows.length>3)return null;
    const relief=nat(b.floodAid)?b.floodAid:null;
    if(!b.rows.length&&relief===null)return null;
    if(!b.rows.every(r=>r&&has(guests,r.guest)&&has(rooms,r.room)&&nat(r.rent)&&nat(r.tip)&&nat(r.rep)&&nat(r.score)&&r.score<=5&&
      typeof r.checkout==='boolean'&&typeof r.returning==='boolean')||b.rows.reduce((sum,r)=>sum+r.rent+r.tip,relief||0)!==b.total)return null;
    return {night:b.night,total:b.total,...(relief===null?{}:{floodAid:relief}),rows:b.rows.map(r=>({guest:r.guest,room:r.room,rent:r.rent,tip:r.tip,rep:r.rep,score:r.score,checkout:r.checkout,returning:r.returning,...(r.reserved===true?{reserved:true}:{})}))};
  }
  function restore(raw){
    const a=empty();
    for(const id of guestIds)if(nat(raw?.ferryGuests?.[id])&&raw.ferryGuests[id]>0)a.ferryGuests[id]=raw.ferryGuests[id];
    if(raw?.open!==true)return a;
    a.open=true;
    if(nat(raw.night)&&raw.night>0)a.night=raw.night;
    for(const key of ['reputation','income','roomNights'])if(nat(raw[key]))a[key]=raw[key];
    if(Array.isArray(raw.gear))a.gear=[...new Set(raw.gear.filter(id=>has(furniture,id)&&furniture[id].price))];
    const occupied=new Set();
    for(const id of roomIds){
      const old=Array.isArray(raw.rooms)&&raw.rooms.find(r=>r?.id===id);
      if(!old&&id!=='willow')break;
      const r=makeRoom(id);a.rooms.push(r);if(!old)continue;
      for(let i=0;i<4;i++){const item=old.slots?.[i];if(owned(a,item)&&!r.slots.includes(item))r.slots[i]=item}
      if(nat(old.curtain)&&old.curtain<=100)r.curtain=old.curtain;
      if(has(rates,old.rate))r.rate=old.rate;
      const b=old.stay;
      if(b&&has(guests,b.guest)&&!occupied.has(b.guest)&&has(rates,b.rate)&&[1,2].includes(b.length)&&
        nat(b.start)&&b.start>0&&b.start<=a.night&&a.night<b.start+b.length){
        r.stay={guest:b.guest,start:b.start,length:b.length,rate:b.rate,tray:has(trays,b.tray)?b.tray:null};occupied.add(b.guest);
        if(b.reserved===true)r.stay.reserved=true;
        if(nat(b.ferryTrip)&&b.ferryTrip>0)r.stay.ferryTrip=b.ferryTrip;
        delete a.ferryGuests[b.guest];
      }
    }
    const held=new Set();
    for(const r of a.rooms){
      const hold=Array.isArray(raw.rooms)?raw.rooms.find(q=>q?.id===r.id)?.hold:null;
      if(hold?.night===a.night+1&&has(guests,hold.guest)&&has(rates,hold.rate)&&!held.has(hold.guest)&&
        !conflictTomorrow(a,r,hold.guest)){r.hold={night:hold.night,guest:hold.guest,rate:hold.rate};held.add(hold.guest)}
    }
    for(const id of guestIds){
      if(nat(raw.visits?.[id])&&raw.visits[id]>0)a.visits[id]=raw.visits[id];
      const c=raw.cards?.[id];
      if(c&&a.visits[id]&&nat(c.night)&&c.night>0&&c.night<a.night&&has(rooms,c.room)&&nat(c.score)&&c.score<=5)
        a.cards[id]={night:c.night,room:c.room,score:c.score};
    }
    if(raw.last?.night===a.night-1)a.last=restoreBill(raw.last);
    if(Array.isArray(raw.past)){
      const bills=raw.past.slice(-13).map(restoreBill).filter(b=>b&&b.night<a.night-1);
      a.past=bills.filter((b,i)=>bills.findIndex(old=>old.night===b.night)===i).sort((x,y)=>x.night-y.night);
    }
    a.flood=restoreFlood(a,raw.flood);
    return a;
  }
  function arrivals(a){
    const offset=((a.night-1)*2)%guestIds.length;
    const ordered=guestIds.slice(offset).concat(guestIds.slice(0,offset));
    const continuing=a.rooms.filter(r=>r.stay&&r.stay.start<a.night).map(r=>r.stay.guest);
    const landed=Object.keys(a.ferryGuests);
    const regular=ordered.filter(id=>id!==a.ferryAway&&!continuing.includes(id)&&!landed.includes(id));
    return landed.concat(regular.slice(0,Math.max(0,3-landed.length)));
  }
  function tomorrow(a){
    const offset=(a.night*2)%guestIds.length;
    const carried=a.rooms.filter(r=>r.stay&&r.stay.start+r.stay.length>a.night+1).map(r=>r.stay.guest);
    return guestIds.slice(offset).concat(guestIds.slice(0,offset)).filter(id=>id!==a.ferryAway&&!carried.includes(id)).slice(0,3);
  }
  function boardFromFerry(a,stay){
    if(a.ferryGuests[stay.guest]){stay.ferryTrip=a.ferryGuests[stay.guest];delete a.ferryGuests[stay.guest]}
  }
  function conflictTomorrow(a,r,id){
    return a.rooms.some(q=>q.stay&&(q===r||q.stay.guest===id)&&q.stay.start+q.stay.length>a.night+1);
  }
  const hasPromise=(a,r,id)=>!!r.hold||a.rooms.some(q=>q.hold?.guest===id);
  function care(a,r,id){
    const g=guests[id],tray=r.stay?.start<a.night?g.again:g.tray;
    return {tray,checks:[
      {name:places[g.spot]+'放'+furniture[g.item].name,hit:r.slots[g.spot]===g.item,tip:4},
      {name:'房里有'+furniture[g.extra].name,hit:r.slots.includes(g.extra),tip:2},
      {name:'窗帘开度 '+g.light.join('–')+'%',hit:r.curtain>=g.light[0]&&r.curtain<=g.light[1],tip:3},
      {name:'晚安盘送'+trays[tray],hit:r.stay?.tray===tray,tip:4},
      {name:'偏爱'+rooms[g.room].view,hit:r.id===g.room,tip:2}
    ]};
  }
  function settle(s,night,watch=null){
    const a=s.inn;
    if(night!==a.night)return no('这张夜账已经收好了。');
    const occupied=a.rooms.filter(r=>r.stay);
    if(!occupied.length&&!watch)return no('先接待一位旅客，再打夜账。');
    const waiting=occupied.find(r=>!r.stay.tray);
    if(waiting&&!watch)return no('给'+rooms[waiting.id].name+'送一份晚安盘，客人就能歇下了。');
    const prior=Object.keys(a.cards).length;
    const rows=occupied.map(r=>{
      const stay=r.stay,id=stay.guest,checks=care(a,r,id).checks.filter(c=>c.hit),score=checks.length;
      const returning=Boolean(a.visits[id]),checkout=night+1===stay.start+stay.length;
      const reserved=stay.reserved===true&&stay.start===night;
      const rent=rates[stay.rate].value,tip=checks.reduce((n,c)=>n+c.tip,0)+(returning?3:0)+(reserved?4:0);
      const rep=1+Number(score>=3)+Number(stay.rate==='neighbor');a.reputation+=rep;
      if(id==='rider'&&r.slots[1]==='rack')a.flood.riderFriend=true;
      if(checkout){
        a.visits[id]=(a.visits[id]||0)+1;
        if(!a.cards[id])a.cards[id]={night,room:r.id,score};
        r.stay=null;
      }else stay.tray=null;
      return {guest:id,room:r.id,rent,tip,rep,score,checkout,returning,...(reserved?{reserved:true}:{})};
    });
    const flood=watch?floodView(watch):null;
    const total=rows.reduce((n,r)=>n+r.rent+r.tip,flood?.aid||0);
    if(flood)a.reputation+=flood.rep;
    if(a.last)a.past=a.past.concat(a.last).slice(-13);
    a.last={night,total,rows,...(flood?{floodAid:flood.aid}:{})};a.income+=total;s.coins+=total;a.roomNights+=rows.length;a.night++;
    for(const r of a.rooms){
      if(!r.hold||r.hold.night!==a.night)continue;
      const h=r.hold;
      r.stay={guest:h.guest,start:a.night,length:1,rate:h.rate,tray:null,reserved:true};boardFromFerry(a,r.stay);r.hold=null;
    }
    const count=Object.keys(a.cards).length;
    let memory;
    if(prior<6&&count===6)memory={id:'inn-six',title:'河岸六客题匾',text:'六位旅客的印记凑齐了，客栈门前多了一方手写匾。'};
    else if(prior<3&&count>=3)memory={id:'inn-lantern',title:'门廊下的回客灯',text:'三位旅客留下了印记。河畔客栈亮起一盏回客灯。'};
    else if(night===1&&occupied.length)memory={id:'inn-first',title:'河畔客栈的第一夜',text:'你递出了第一把客房钥匙，晨账上记下 '+total+' 枚。'};
    return good('第 '+night+' 夜入账 '+total+' 枚。',memory);
  }
  function act(s,p){
    const a=s.inn,cmd=p?.cmd;
    if(p?.at!==undefined&&p.at!==a.night)return no('客栈已经翻到新的一夜，请按新房态安排。');
    if(cmd==='open'){
      if(a.open)return no('钥匙已经在你手里了。');
      a.open=true;a.rooms.push(makeRoom('willow'));return good('柳岸间开门了。先看看渡口来信，替今晚的旅人留间房。');
    }
    if(!a.open)return no('先到渡口接下客栈钥匙。');
    if(['floodStart','floodMove','floodBuild'].includes(cmd))return floodAct(s,p);
    if(a.flood.active)return no('正在值汛。到「渡口大汛」交过四更再安排前台。');
    if(cmd==='settle')return settle(s,p.night);
    if(cmd==='expand'){
      const id=roomIds[a.rooms.length],plan=rooms[id];
      if(!plan||p.id!==id)return no('这间客房已经修好了，或还未轮到动工。');
      if(a.reputation<plan.rep||s.coins<plan.cost)return no('修缮需要 '+plan.cost+' 枚和 '+plan.rep+' 点口碑。');
      s.coins-=plan.cost;a.rooms.push(makeRoom(id));
      return good(plan.name+'收拾好了，今晚就能入住。',{id:'inn-room-'+id,title:'河畔扩建 · '+plan.name,text:'亲手把空房修出来，河面又多了一扇亮着的窗。'});
    }
    if(cmd==='buy'){
      if(!has(furniture,p.id)||owned(a,p.id))return no('这件家具已经可以摆放了。');
      const gear=furniture[p.id];if(s.coins<gear.price)return no('还差 '+(gear.price-s.coins)+' 枚。');
      s.coins-=gear.price;a.gear.push(p.id);return good('木匠送来了'+gear.name+'。每间客房都可以摆一件。');
    }
    const r=a.rooms.find(room=>room.id===p?.room);
    if(!r)return no('请选择已经开门的客房。');
    if(cmd==='reserve'){
      if(a.night<2||p.night!==a.night+1||!tomorrow(a).includes(p.guest)||!has(rates,p.rate))return no('请挑明夜的一封订房信。');
      if(hasPromise(a,r,p.guest)||conflictTomorrow(a,r,p.guest))return no('这间房或这位旅客明夜已经有约了。');
      if(rates[p.rate].value>budget(a,p.guest))return no('这个报价超过了客人的预算。');
      r.hold={night:p.night,guest:p.guest,rate:p.rate};return good('回信已寄出，明夜会为'+guests[p.guest].name+'留房。');
    }
    if(cmd==='unreserve'){
      if(!r.hold||p.night!==r.hold.night)return no('没有这张预订可以改签。');
      r.hold=null;return good('已经替旅客改签，明夜的房间可以重新安排。');
    }
    if(cmd==='place'){
      if(!isSpot(p.to))return no('把家具放到房内的四个位置之一。');
      if(p.from!==undefined){
        if(!isSpot(p.from)||!r.slots[p.from])return no('先挑一件已摆好的家具。');
        [r.slots[p.from],r.slots[p.to]]=[r.slots[p.to],r.slots[p.from]];
      }else if(p.item===null)r.slots[p.to]=null;
      else{
        if(!owned(a,p.item))return no('木匠还没送来这件家具。');
        const old=r.slots.indexOf(p.item);
        if(old!==-1)r.slots[old]=r.slots[p.to];
        r.slots[p.to]=p.item;
      }
      return good('已经摆好。');
    }
    if(cmd==='curtain'){
      if(!nat(p.value)||p.value>100)return no('开度需要在 0 到 100 之间。');
      r.curtain=p.value;return good('窗帘开度已记下。');
    }
    if(cmd==='rate'){
      if(r.stay||!has(rates,p.id))return no('已经交钥匙的房价按约定结算。');
      r.rate=p.id;return good('已写好今晚的房牌。');
    }
    if(cmd==='book'){
      const id=p.guest;
      if(r.stay||!arrivals(a).includes(id)||a.rooms.some(q=>q.stay?.guest===id))return no('先挑一间空房和一封还没安排的来信。');
      if(rates[r.rate].value>budget(a,id))return no('这位旅客的预算是 '+budget(a,id)+' 枚，可以换一档房价。');
      if(![1,2].includes(p.length)||p.length===2&&!guests[id].long&&!a.visits[id])return no('来信上约的是一夜。');
      if(p.length===2&&hasPromise(a,r,id))return no('明夜已有预订，可以先接待一夜。');
      r.stay={guest:id,start:a.night,length:p.length,rate:r.rate,tray:null};boardFromFerry(a,r.stay);
      return good(guests[id].name+'收下了'+rooms[r.id].name+'的钥匙。');
    }
    if(!r.stay)return no('等旅客入住后就能送晚安盘。');
    if(cmd==='cancel'){
      if(r.stay.start!==a.night||r.stay.reserved)return no('这把钥匙已经提前留给客人了。');
      if(r.stay.ferryTrip)a.ferryGuests[r.stay.guest]=r.stay.ferryTrip;
      r.stay=null;return good('钥匙放回前台，可以重新安排今晚的房间。');
    }
    if(cmd==='tray'){
      if(!has(trays,p.id))return no('先选一份晚安盘。');
      r.stay.tray=p.id;return good(guests[r.stay.guest].name+'收到了'+trays[p.id]+'。熄灯前还可以更换。');
    }
    if(cmd==='extend'){
      const score=care(a,r,r.stay.guest).checks.filter(c=>c.hit).length;
      if(hasPromise(a,r,r.stay.guest))return no('明夜已有订房约定，这次按原计划退房。');
      if(r.stay.length!==1||!r.stay.tray||score<4)return no('照顾好四项心愿，旅客会愿意多住一夜。');
      r.stay.length=2;return good('旅客把回程留到后天，明晚的房钱仍按原价。');
    }
    return no('这项安排暂时用不了。');
  }
  const flood={tides:floodTides,watches:floodWatches,works:floodWorks,forecast:forecastFlood,view:floodView,choices:floodChoices,nextNight:nextFlood,trunkName,mooring};
  window.RiverInn={rooms,furniture,guests,places,trays,rates,empty,restore,arrivals,tomorrow,hasPromise,weather,budget,owned,care,act,flood};
})();
