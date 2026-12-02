(() => {
  'use strict';
  const herbs={
    scallion:{name:'小香葱',for:['noodle'],price:2},
    mint:{name:'薄荷',for:['drink'],price:3},
    shiso:{name:'紫苏',for:['noodle','drink'],price:3}
  };
  const glazes={
    jade:{name:'雨青釉',body:'#b9d8bf',shade:'#79a899',low:'#4a7b72',edge:'#375a53',rim:'#497d70',well:'#e3edce'},
    blue:{name:'靛蓝釉',body:'#789bc4',shade:'#54749d',low:'#375276',edge:'#2b3b58',rim:'#335583',well:'#d8e3e3'},
    amber:{name:'柿红釉',body:'#e1a17b',shade:'#bd755b',low:'#99553e',edge:'#6a4137',rim:'#a24c34',well:'#f5ddbc'}
  };
  const visitors={farmer:'芬姨的菜车',potter:'阿禾的陶车',riders:'桥头骑行队'};
  const combos={tomato:{name:'番茄炒蛋配金桔水',topping:'tomato',drink:'citrus'},tofu:{name:'青椒豆干配酸梅饮',topping:'tofu',drink:'plum'}};
  const films={cat:'橘猫过桥',post:'月下邮车',lantern:'巷口旧影'};
  const foods={broth:'阳春汤面',scallion:'葱油拌面'},drinks={citrus:'金桔气泡水',plum:'桂花酸梅饮'};
  const seatNames=['花铺前座','树下前座','邮局前座','花铺后座','树下后座','邮局后座'];
  const guests=['周伯','圆圆','小林','顾师傅','苏姨','阿梁'];
  const blankShow=()=>({stage:'plan',wall:null,seats:[],film:'cat',food:'broth',drink:'citrus',focus:20,served:[]});
  const empty=()=>({pots:[null,null,null],stock:{scallion:0,mint:0,shiso:0},harvests:0,garnish:{noodle:null,drink:null},
    visit:null,job:null,glazes:[],glaze:null,deliveries:0,riderToday:0,market:blankShow(),nights:0,nightCoins:0,lastNight:0});
  const owns=(map,id)=>typeof id==='string'&&Object.hasOwn(map,id);
  const nat=n=>Number.isSafeInteger(n)&&n>=0;
  const slot=i=>Number.isInteger(i)&&i>=0&&i<3;
  const seat=i=>Number.isInteger(i)&&i>=0&&i<6;
  const ok=message=>({ok:true,message});
  const no=message=>({ok:false,message});
  const closing=s=>s.phase==='summary'||s.phase==='ending';
  const ticketStub=s=>s.eventLedger?.souvenirs?.some(item=>item.id==='cinema');
  const invited=s=>s.day>=3||ticketStub(s);
  const ripe=(s,p)=>!!p&&s.totalServed-p.planted>=(p.watered?1:2);
  const present=(s)=>s.alley?.visit&&(s.alley.visit.day===s.day||!s.alley.visit.choice)?s.alley.visit:null;
  const options=who=>who==='farmer'?herbs:who==='potter'?glazes:combos;
  function restore(s,raw){
    const a=s.alley=empty();if(!raw||typeof raw!=='object')return;
    for(const k of ['harvests','deliveries','riderToday','nights','nightCoins','lastNight'])if(nat(raw[k]))a[k]=raw[k];
    for(const id of Object.keys(herbs))if(nat(raw.stock?.[id]))a.stock[id]=raw.stock[id];
    for(let i=0;i<3;i++){const p=raw.pots?.[i];if(owns(herbs,p?.kind)&&nat(p.planted)&&p.planted<=s.totalServed)a.pots[i]={kind:p.kind,planted:p.planted,watered:p.watered===true}}
    if(Array.isArray(raw.glazes))a.glazes=[...new Set(raw.glazes.filter(k=>owns(glazes,k)))];
    if(a.glazes.includes(raw.glaze))a.glaze=raw.glaze;
    if(owns(combos,raw.job))a.job=raw.job;
    const v=raw.visit;
    if(owns(visitors,v?.who)&&nat(v.day)&&v.day>0&&v.day<=s.day)a.visit={who:v.who,day:v.day,choice:owns(options(v.who),v.choice)?v.choice:null};
    if(s.phase==='cooking'){
      for(const target of ['noodle','drink']){
        const kind=raw.garnish?.[target],reserved=target==='drink'&&a.garnish.noodle===kind?1:0;
        if(owns(herbs,kind)&&herbs[kind].for.includes(target)&&a.stock[kind]>reserved&&(target!=='drink'||s.menuTicket?.drink))a.garnish[target]=kind;
      }
    }
    const b=raw.market;if(!b||typeof b!=='object')return;
    const m=a.market;
    if(['west','east'].includes(b.wall))m.wall=b.wall;
    if(Array.isArray(b.seats))m.seats=[...new Set(b.seats.filter(seat))].slice(0,4);
    if(owns(films,b.film))m.film=b.film;
    if(owns(foods,b.food))m.food=b.food;
    if(owns(drinks,b.drink))m.drink=b.drink;
    if(nat(b.focus)&&b.focus<=100)m.focus=b.focus;
    if(['show','break','closed'].includes(b.stage)&&m.wall&&m.seats.length>=2){
      m.stage=b.stage;
      if(Array.isArray(b.served))m.served=[...new Set(b.served.filter(i=>m.seats.includes(i)))];
    }
  }
  function garden(s,cmd,arg){
    if(!s.upgrades.includes('balcony'))return no('先在二楼装好观街阳台，花盆就有地方了。');
    if(!slot(arg?.pot))return no('请选择一只花盆。');
    const a=s.alley,p=a.pots[arg.pot];
    if(cmd==='sow'){
      if(p||!owns(herbs,arg.kind))return no('把种子放进一只空花盆。');
      a.pots[arg.pot]={kind:arg.kind,planted:s.totalServed,watered:false};
      return ok(herbs[arg.kind].name+'种好了。浇水后再招待一桌就能采。');
    }
    if(!p)return no('这只盆还空着。');
    if(cmd==='move'){
      if(!slot(arg.to)||a.pots[arg.to])return no('把这盆移到一个空位。');
      a.pots[arg.to]=p;a.pots[arg.pot]=null;return ok('花盆已经挪到新位置。');
    }
    if(cmd==='water'){
      if(ripe(s,p)||p.watered)return no(ripe(s,p)?'已经长成，可以剪叶了。':'土还是湿的。再招待一桌就好。');
      p.watered=true;return ok(ripe(s,p)?'叶子舒展开了，现在可以剪。':'土浇透了，下一桌结账后就来剪叶。');
    }
    if(cmd!=='harvest'||!ripe(s,p))return no('叶子还小，再招待一桌或浇些水。');
    a.stock[p.kind]+=2;a.harvests++;a.pots[arg.pot]=null;
    return {...ok('剪下两份'+herbs[p.kind].name+'，已送到后厨。'),memory:a.harvests===1?{id:'alley-first-herb',title:'第一把自种香料',text:'阳台上的第一盆'+herbs[p.kind].name+'长成了。你剪下两份，拿到楼下的厨房。'}:null};
  }
  function parking(s,cmd,id){
    const a=s.alley;
    if(!s.upgrades.includes('parking'))return no('先在门前划出停车位。');
    if(cmd==='glaze'){
      if(!a.glazes.includes(id))return no('先找阿禾领到这种碗釉。');
      a.glaze=id;return ok('后厨换上了'+glazes[id].name+'面碗。');
    }
    if(cmd==='reserve'){
      if(!owns(visitors,id))return no('请选择想约的来客。');
      if(present(s))return no('车位已经留给这位街坊了。');
      if(id==='riders'&&a.job)return no('先把上次约好的路餐送出去。');
      a.visit={who:id,day:s.day,choice:null};
      return ok(visitors[id]+'到了，看看这次带来了什么。');
    }
    const v=present(s);
    if(cmd!=='receive'||!v||v.choice||!owns(options(v.who),id))return no('这份交接已经办好，或还没有预约。');
    v.choice=id;v.day=s.day;
    if(v.who==='farmer'){a.stock[id]+=3;return ok('芬姨递来三份'+herbs[id].name+'，可以配进下一单。')}
    if(v.who==='potter'){if(!a.glazes.includes(id))a.glazes.push(id);a.glaze=id;return ok('收下了'+glazes[id].name+'面碗，下一碗就用它。')}
    a.job=id;return ok('骑行队订下「'+combos[id].name+'」，下一张合适的普通点单会替他们捎走。');
  }
  function riderOrder(s,signature,errand){
    const combo=combos[s.alley.job];
    if(!combo||signature||errand?.topping&&errand.topping!==combo.topping||errand?.drink&&errand.drink!==combo.drink)return null;
    return {topping:combo.topping,drink:combo.drink,rider:true};
  }
  function garnish(s,arg){
    if(s.phase!=='cooking'||s.kitchen.stage!=='mix')return no('捞面后就能给这桌配香料。');
    const target=arg?.target,kind=arg?.kind,a=s.alley;
    if(!['noodle','drink'].includes(target)||target==='drink'&&!s.menuTicket?.drink)return no('这张点单没有这项菜品。');
    if(kind===null){a.garnish[target]=null;return ok('已收回这份配料。')}
    if(!owns(herbs,kind)||!herbs[kind].for.includes(target))return no('这味香料适合另一道菜。');
    const other=target==='noodle'?'drink':'noodle';
    if(a.stock[kind]<1+Number(a.garnish[other]===kind))return no('这一味用完了，或已经留给了另一道菜。');
    a.garnish[target]=kind;return ok(herbs[kind].name+'已配好，随这桌结账。');
  }
  function settle(s,r){
    const a=s.alley;
    if(a.glaze)r.recipe.glaze=a.glaze;
    for(const target of ['noodle','drink']){
      const kind=a.garnish[target],line=r.lines.find(l=>l.kind===target);
      if(!kind||!line||a.stock[kind]<1)continue;
      const h=herbs[kind];a.stock[kind]--;r.garnishes??={};r.garnishes[target]=kind;
      if(target==='noodle')r.recipe.herb=kind;else r.recipe.drink.herb=kind;
      line.base+=h.price;line.total+=h.price;r.base+=h.price;r.total+=h.price;
    }
    a.garnish={noodle:null,drink:null};
    if(s.menuTicket?.rider&&a.job){
      r.riderBonus=10;r.riderCombo=a.job;a.job=null;a.deliveries++;
      s.coins+=r.riderBonus;a.riderToday+=r.riderBonus;
    }
  }
  function requestAt(m,i){return (i+(m.film==='post'?1:0))%2?'drink':'food'}
  function favorite(i,target){return target==='food'?(i%3?'scallion':'broth'):(i%3?'plum':'citrus')}
  function night(s,cmd,arg){
    if(!invited(s))return no('开店第三天，老唐会来约放映。电影委托的票根也能提前换来邀请。');
    const a=s.alley,m=a.market;
    if(cmd==='start'){
      if(!closing(s))return no('今日三桌结账、打烊后就能开场。');
      if(!['plan','break'].includes(m.stage)||a.lastNight===s.day)return no('今晚的放映已经开始或结束了。');
      if(!m.wall||m.seats.length<2)return no('先挂好幕布，再摆至少两把凳子。');
      m.stage='show';return ok('灯暗下来了，给入座的街坊递一碗面或一杯饮料吧。');
    }
    if(cmd==='serve'){
      if(m.stage!=='show'||!m.seats.includes(arg?.seat)||m.served.includes(arg.seat))return no('请选择一位还在等餐的街坊。');
      const wants=requestAt(m,arg.seat);
      if(wants!==arg.tray)return no(guests[arg.seat]+'想要'+(wants==='food'?foods[m.food]:drinks[m.drink])+'，换一盘就好。');
      m.served.push(arg.seat);return ok(guests[arg.seat]+'接过'+(wants==='food'?'面碗':'饮料')+
        (m[wants]===favorite(arg.seat,wants)?'：“这口正合我意！”散场加赏 2 枚。':'，往旁边挪了挪，把银幕让出来。'));
    }
    if(cmd==='finish'){
      if(m.stage!=='show'||m.served.length!==m.seats.length||a.lastNight===s.day)return no('把每位街坊点的餐送齐，再一起拍照。');
      const fans=m.seats.filter(i=>{const target=requestAt(m,i);return m[target]===favorite(i,target)}).length;
      const focusBonus=m.focus>=40&&m.focus<=65?4:0,pay=10+4*m.seats.length+2*fans+focusBonus;
      m.stage='closed';a.lastNight=s.day;a.nights++;a.nightCoins+=pay;s.coins+=pay;
      const photo={...m,seats:[...m.seats],served:[...m.served],day:s.day,pay,fans,focusBonus};
      return {...ok('散场合影已收进手记，夜市收入 '+pay+' 枚。'),photo,
        memory:{id:'alley-film-'+s.day,title:'露天电影 · '+films[m.film],text:m.seats.length+' 位街坊坐在'+(m.wall==='west'?'花铺':'邮局')+'旁，一起看完了电影。夜市收入 '+pay+' 枚。'}};
    }
    if(cmd==='focus'){
      if(!['plan','show'].includes(m.stage)||!nat(arg)||arg>100)return no('镜头只能在筹备或放映时调整。');
      m.focus=arg;return ok(arg>=40&&arg<=65?'银幕上的轮廓清楚了。':'转动旋钮，看看银幕上的轮廓。');
    }
    if(m.stage!=='plan')return no('这一场已经排好，改布置可以等下一晚。');
    if(cmd==='wall'&&['west','east'].includes(arg)){m.wall=arg;return ok('幕布已经挂到'+(arg==='west'?'花铺':'邮局')+'旁。')}
    if(cmd==='seat'&&seat(arg)){
      if(m.seats.includes(arg))m.seats=m.seats.filter(i=>i!==arg);
      else{if(m.seats.length===4)return no('四把凳子已摆好，先收起一把就能换位置。');m.seats.push(arg)}
      return ok('座位已调整。');
    }
    if(cmd==='film'&&owns(films,arg)&&(arg!=='lantern'||ticketStub(s))){m.film=arg;return ok('片盒里装入了《'+films[arg]+'》。')}
    if(cmd==='food'&&owns(foods,arg)){m.food=arg;return ok('今晚卖'+foods[arg]+'。')}
    if(cmd==='drink'&&owns(drinks,arg)){m.drink=arg;return ok('今晚调'+drinks[arg]+'。')}
    return no('这项布置暂时不能使用。');
  }
  function newDay(s){
    const a=s.alley;a.riderToday=0;if(a.visit?.choice)a.visit=null;
    if(a.market.stage==='closed')a.market=blankShow();
    else if(a.market.stage==='show')a.market.stage='break';
  }
  function snapshot(s){
    const a=s.alley;
    return JSON.parse(JSON.stringify({pots:a.pots,visit:present(s),market:a.market}));
  }
  window.AlleyLife={empty,restore,garden,parking,garnish,settle,riderOrder,night,newDay,snapshot,ripe,present,invited,ticketStub,closing,
    herbs,glazes,visitors,combos,films,foods,drinks,guests,seatNames,requestAt,favorite};
})();
