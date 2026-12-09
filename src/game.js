(() => {
  'use strict';

  const storageKey = 'xiangkou.noodle-house.v1';
  const clone = value => JSON.parse(JSON.stringify(value));
  const estate = window.ShopEstate;
  const menu = window.NoodleMenu;
  const events = window.StreetEvents;
  const specials = window.HouseSpecials;
  const alley = window.AlleyLife;
  const inn = window.RiverInn;
  const pottery = window.Pottery;
  const ferry = window.RiverFerry;
  const upgrades = estate.items;
  const dishes = {
    scallion: {
      id: 'scallion', name: '葱油拌面', price: 16,
      steps: [
        { label: '下面入锅', detail: '抓一把细面，抖松后送进沸水里。' },
        { label: '淋上葱油', detail: '把热葱油沿碗边淋下，拌开酱色。' },
        { label: '端面上桌', detail: '放上最后一撮葱花，把碗稳稳端出去。' }
      ]
    },
    broth: {
      id: 'broth', name: '阳春汤面', price: 18,
      steps: [
        { label: '下面入锅', detail: '把细面拨散，拿长筷轻轻搅一圈。' },
        { label: '浇上清汤', detail: '舀起热汤，让面条在碗里舒展开。' },
        { label: '端面上桌', detail: '撒一点小葱，托住碗底端给客人。' }
      ]
    }
  };
  const guests = {
    post: { id: 'post', name: '周伯', shortName: '周伯', role: '巷里的邮递员' },
    carver: { id: 'carver', name: '小林', shortName: '小林', role: '隔壁花店的店主', adult: true },
    family: { id: 'family', name: '苏姨和圆圆', shortName: '苏姨和圆圆', role: '住在巷尾的母女' }
  };
  const weatherByDay = ['clear', 'cloud', 'rain', 'clear', 'cloud', 'rain', 'clear'];
  const weatherNames = { clear: '晴天', cloud: '多云', rain: '小雨' };
  const guestsByDay = [
    ['post', 'carver', 'family'],
    ['carver', 'family', 'post'],
    ['post', 'family', 'carver'],
    ['family', 'post', 'carver'],
    ['carver', 'post', 'family'],
    ['family', 'carver', 'post'],
    ['post', 'carver', 'family']
  ];
  const dayTitles = ['开门的第一天', '熟悉的脚步声', '巷子里下起雨', '一碗面的老交情', '小店慢慢成形', '檐下听雨', '我们还坐窗边'];
  const journal = [
    '第一张小票收进抽屉，锅底还留着热气。',
    '门外有人把“这家新店”叫成了“巷口那家”。',
    '雨珠沿瓦片滴下，店里的白雾一直没有散。',
    '有客人进门时，把“老板好”换成了“我来啦”。',
    '擦桌子的时候，已经能猜出下一位客人是谁。',
    '今天的伞挨着伞，碗挨着碗。',
    '整整一周，巷口的灯火有了自己的位置。'
  ];
  const palates = {
    post: { width:3.2, texture:'偏筋道', heat:4, salt:3.5, oil:6, stock:70,
      note:'面切宽些，我喜欢有嚼头。火可以旺一点，葱油和底味都给足。' },
    carver: { width:1.7, texture:'适中', heat:3, salt:1.5, oil:2, stock:40,
      note:'面细一点，刚熟就好。少油少盐，我想尝出清汤的甜味。' },
    family: { width:2.2, texture:'偏软', heat:2, salt:2, oil:3, stock:55,
      note:'圆圆喜欢略细、煮软的面。小火慢一些，汤要鲜，盐油都别重。' }
  };
  const heatRates = [0, 0.55, 0.78, 1, 1.24, 1.5];
  const heatRate = level => heatRates[Math.max(1,Math.min(5,Math.round(Number(level)) || 3))];
  const round = (value, places=1) => Number(value.toFixed(places));
  const clamp = (number, low, high) => Math.max(low,Math.min(high,number));
  const quantize = (n, low, high, step) => round(clamp(Math.round(n/step)*step,low,high),2);
  function freshDough() {
    return {stage:'cut', cuts:[], width:2.5, heat:3, elapsed:0, dose:0,
      heatSeconds:[0,0,0,0,0], salt:2, oil:3, stock:50};
  }
  function meanCut(cuts) { return cuts.length ? round(cuts.reduce((a,b)=>a+b,0)/cuts.length,2) : 2.5; }
  function preference(guest, width) {
    if(guest.signatureId){
      const card=specials.find(state.houseSpecials,guest.signatureId),r=card.recipe;
      return {width:r.width,texture:r.texture,heat:r.heat,salt:r.salt,oil:r.oil,stock:r.stock,idealDose:r.dose,
        note:'照黑板上的做法来。面宽 '+r.width+' 毫米，平均 '+r.heat+' 档火，煮约 '+r.elapsed+' 秒。'};
    }
    const p = {...palates[guest.id]};
    if (guest.dishId === 'broth' && guest.id === 'post') p.oil=4;
    if (guest.dishId === 'scallion' && guest.id === 'carver') p.oil=3;
    // Wider strips take longer to cook through. Adjust the target as the cook cuts the dough.
    const bite = p.texture==='偏软' ? 1.18 : p.texture==='偏筋道' ? 0.9 : 1;
    p.idealDose = round((4.5 + 2.65 * width) * bite,2);
    return p;
  }
  function restoreKitchen(record) {
    const result=freshDough(), saved=record.kitchen;
    if (!saved || !['cut','boil','mix'].includes(saved.stage)) {
      // A prior version used three confirmation buttons. Keep its completed steps and order.
      if (record.phase==='cooking' && record.step>=1) {
        result.cuts=[2.5,2.5,2.5]; result.stage='boil';
        if(record.step===2) {result.stage='mix'; result.elapsed=11; result.dose=11; result.heatSeconds[2]=11}
      }
      return result;
    }
    result.cuts=(Array.isArray(saved.cuts)?saved.cuts:[]).filter(Number.isFinite).slice(0,12).map(v=>quantize(v,.8,5,.1));
    result.width=meanCut(result.cuts);
    result.stage=result.cuts.length>=3 ? saved.stage : 'cut';
    if(Array.isArray(saved.heatSeconds)&&saved.heatSeconds.length===5&&saved.heatSeconds.every(n=>Number.isFinite(n)&&n>=0&&n<=120)) {
      result.heatSeconds=saved.heatSeconds.slice();
      result.elapsed=round(result.heatSeconds.reduce((a,b)=>a+b,0),3);
      result.dose=round(result.heatSeconds.reduce((sum,t,i)=>sum+t*heatRate(i+1),0),3);
    }
    if(result.stage==='mix'&&result.elapsed<1)result.stage='boil';
    for(const [key,lo,hi,unit] of [['heat',1,5,1],['salt',0,6,.5],['oil',0,10,1],['stock',0,100,5]]) {
      if(Number.isFinite(saved[key]))result[key]=quantize(saved[key],lo,hi,unit);
    }
    return result;
  }
  function validReceipt(r) {
    return r && ['tip','normal','complaint'].includes(r.kind) &&
      ['comment','title','guestName','dishName','dishId','guestId'].every(k=>typeof r[k]==='string') &&
      ['day','base','tip','discount','total','score'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0) &&
      r.recipe && ['width','elapsed','dose','heat','salt','oil','stock','cutCount'].every(k=>Number.isFinite(r.recipe[k])) &&
      typeof r.recipe.texture==='string';
  }
  function restoreReceipt(record) {
    if(!validReceipt(record))return null;
    if(record.recipe.ceramic){
      const piece=pottery.pieceFrom(record.recipe.ceramic);
      if(piece?.form==='bowl')record.recipe.ceramic=piece;else delete record.recipe.ceramic;
    }
    const special=record.signature;
    if(special&&(!Number.isSafeInteger(special.id)||special.id<1||typeof special.name!=='string'||
      !Number.isSafeInteger(special.sales)||special.sales<1))delete record.signature;
    if(record.lines===undefined) {
      delete record.recipe.topping;delete record.recipe.drink;
      return record;
    }
    const validLine=line=>line && ['noodle','topping','drink'].includes(line.kind) &&
      ['id','name','comment'].every(k=>typeof line[k]==='string') &&
      ['base','tip','discount','total','score'].every(k=>Number.isSafeInteger(line[k])&&line[k]>=0) &&
      ['tip','complaint','normal'].includes(line.grade);
    if(!Array.isArray(record.lines)||!record.lines.length||record.lines.length>3||!record.lines.every(validLine)) {
      delete record.lines;
      delete record.recipe.topping;delete record.recipe.drink;
      return record;
    }
    const t=record.recipe.topping,d=record.recipe.drink;
    if(t&&!['elapsed','heat','tosses','dose'].every(k=>Number.isFinite(t[k])))delete record.recipe.topping;
    if(d&&(!d.volumes||typeof d.volumes!=='object'||!Object.values(d.volumes).every(Number.isFinite)||
      !Number.isInteger(d.ice)||!Number.isInteger(d.mix)))delete record.recipe.drink;
    return record;
  }
  function judgeBowl(guest,dish,k) {
    const target=preference(guest,k.width), ratio=k.dose/target.idealDose;
    const flame=k.heatSeconds.reduce((sum,t,i)=>sum+t*(i+1),0)/k.elapsed;
    const flameError=guest.signatureId?Math.abs(flame-target.heat):k.heatSeconds.reduce((sum,t,i)=>sum+t*Math.abs(i+1-target.heat),0)/k.elapsed;
    const widths=k.cuts;
    const spread=Math.sqrt(widths.reduce((sum,w)=>sum+(w-k.width)**2,0)/widths.length);
    const original=guest.signatureId?specials.find(state.houseSpecials,guest.signatureId).recipe:null;
    const targetSpread=original?.cuts.length?Math.sqrt(original.cuts.reduce((sum,w)=>sum+(w-original.width)**2,0)/original.cuts.length):0;
    const stockName=dish.id==='scallion'?'拌汁':'汤底';
    const taste=[
      {weight:17,gap:Math.abs(k.width-target.width),margin:.4,range:1.35,
        advice:k.width<target.width?'面切细了，下回请把刀距留宽点。':'面条太宽了，下回请把刀距收窄些。',
        praise:'这个刀距正合我的口，我喜欢这样的面宽。'},
      {weight:29,gap:Math.abs(ratio-1),margin:.13,range:.38,
        advice:ratio<.47?'面心还生，下回让它多煮一会儿。':ratio<1?'面比我喜欢的硬，下回晚一点捞面。':'面煮得太软了，下回早一点捞面。',
        praise:'捞得正是时候，面条的软硬刚好。'},
      {weight:15,gap:Math.abs(k.salt-target.salt),margin:.5,range:1.8,
        advice:k.salt<target.salt?'底味有点淡，下回多半勺盐就好。':'盐味偏重，下回少放些盐。',
        praise:'这个咸淡正好，一口面吃下去很舒服。'},
      {weight:12,gap:Math.abs(k.oil-target.oil),margin:1,range:3.5,
        advice:k.oil<target.oil?'葱油香气不够，下回再添一点。':'葱油多了些，下回少舀一点就好。',
        praise:'葱油的分量刚好，香气贴在每根面条上。'},
      {weight:12,gap:Math.abs(k.stock-target.stock),margin:10,range:27,
        advice:k.stock<target.stock?stockName+'偏淡，下回多兑些原汤。':stockName+'有点浓，下回多兑些清水。',
        praise:stockName+'调得正好，喝得出鲜味。'},
      {weight:10,gap:flameError,margin:.65,range:1.8,
        advice:Math.abs(flame-target.heat)<.6?'灶火一下旺、一下弱，下回试着稳在 '+target.heat+' 档。':
          flame<target.heat?'灶火太温了些，下回把火开旺一点。':'灶上滚得太急了，下回收一点火。',
        praise:'这锅火候很稳，吃得出你一直在看着。'},
      {weight:5,gap:Math.abs(spread-targetSpread),margin:.45,range:.85,
        advice:'有几根面软硬不一，下刀时把间隔留得匀一些。',praise:'这把面切得匀，根根都入味。'}
    ];
    for(const t of taste)t.miss=clamp((t.gap-t.margin)/t.range,0,1.35);
    const score=Math.round(clamp(100-taste.reduce((n,t)=>n+t.miss*t.weight,0),0,100));
    const raw=ratio<.47, mushy=ratio>1.82, salty=k.salt-target.salt>=3;
    const kind=score<58||raw||mushy||salty?'complaint':score>=86?'tip':'normal';
    const strongest=[...taste].sort((a,b)=>b.weight*b.miss-a.weight*a.miss)[0];
    // Choose a distinct compliment for each regular when several dimensions are equally good.
    const priority=guest.id==='post'?[1,3,0,4,2,5]:guest.id==='carver'?[4,2,0,3,1,5]:[1,0,2,4,3,5];
    const best=priority.map(i=>taste[i]).sort((a,b)=>a.miss-b.miss||a.gap/(a.range+a.margin)-b.gap/(b.range+b.margin))[0];
    let comment=kind==='complaint'?(raw||mushy?taste[1]:salty?taste[2]:strongest).advice :
      kind==='tip'?best.praise : best.praise+' '+strongest.advice;
    if(guest.signatureId&&kind==='tip')comment='就是黑板上「'+dish.name+'」的味道。'+best.praise;
    if(kind==='tip'&&state.extraSoup)comment+=' 谢谢你多添的热汤。';
    const tip=kind==='tip'?Math.max(2,Math.round(dish.price*(score-72)/80)):0;
    const discount=kind==='complaint'?Math.max(2,Math.min(5,Math.round(dish.price*.22))):0;
    const absoluteCook=k.dose/(4.5+2.65*k.width);
    const texture=absoluteCook<.5?'夹生':absoluteCook<.75?'偏硬':absoluteCook<.95?'偏筋道':
      absoluteCook<1.1?'适中':absoluteCook<1.65?'偏软':'软烂';
    return {kind,title:{tip:'客人打赏',normal:'客人结账',complaint:'客人投诉'}[kind],comment,
      score,base:dish.price,tip,discount,total:dish.price+tip-discount,
      day:state.day,guestId:guest.id,guestName:guest.name,dishId:dish.id,dishName:dish.name,
      recipe:{width:k.width,elapsed:round(k.elapsed),dose:round(k.dose,2),heat:round(flame),
        salt:k.salt,oil:k.oil,stock:k.stock,texture,cuts:[...k.cuts],cutCount:k.cuts.length,heatSeconds:[...k.heatSeconds],
        egg:state.eggOrder,extraSoup:state.extraSoup}};
  }

  function fresh() {
    const initial = {
      version: 1, day: 1, phase: 'order', step: 0, servedToday: 0,
      coins: 0, earnedToday: 0, totalServed: 0, lastReward: 0,
      upgrades: [], lampLit: false, extraSoup: false, completed: false,
      kitchen:freshDough(), receipt:null, receipts:[], ...menu.fresh(),eventLedger:events.empty(),houseSpecials:specials.empty(),signatureOrderId:null,alley:alley.empty(),
      inn:inn.empty(), pottery:pottery.empty(), ferry:ferry.empty(), seatedOrder: false, eggOrder: false, album: [{
        id: 'open', day: 1, title: '第一次开门', text: '卷起门帘，擦亮第一只碗。巷口小馆今天开张。', upgrades: [], lampLit: false
      }]
    };
    estate.migrate(initial,initial);
    events.arrive(initial);
    return initial;
  }
  let storageOK = true, savedText;
  function load() {
    let raw;
    try { raw = window.localStorage.getItem(storageKey); savedText=raw; }
    catch { storageOK = false; return fresh(); }
    if (!raw) return fresh();
    try {
      const record = JSON.parse(raw);
      const phases = ['order', 'cooking', 'served', 'summary', 'ending'];
      if (!record || record.version !== 1 || !phases.includes(record.phase)) return fresh();
      const quantities = ['day', 'servedToday', 'coins', 'earnedToday', 'totalServed', 'step', 'lastReward'];
      if (!quantities.every(k => Number.isSafeInteger(record[k]) && record[k] >= 0)) return fresh();
      if (record.day < 1 || record.step > 2 || record.servedToday > 3) return fresh();
      if (['order', 'cooking'].includes(record.phase) && record.servedToday >= 3) return fresh();
      if (record.phase === 'served' && record.servedToday === 0) return fresh();
      if (['summary', 'ending'].includes(record.phase) && record.servedToday !== 3) return fresh();
      if (record.phase === 'ending' && record.day !== 7) return fresh();
      const loaded = fresh();
      for (const key of quantities) loaded[key] = record[key];
      loaded.phase = record.phase;
      loaded.kitchen=restoreKitchen(record);
      if(loaded.phase==='cooking')loaded.step=['cut','boil','mix'].indexOf(loaded.kitchen.stage);
      loaded.receipt=restoreReceipt(record.receipt);
      loaded.receipts=Array.isArray(record.receipts)?record.receipts.map(restoreReceipt).filter(Boolean).slice(0,6):[];
      if(loaded.phase==='served'&&loaded.receipt&&!loaded.receipts.length)loaded.receipts.push(loaded.receipt);
      const validUpgrades = new Set(upgrades.map(item => item.id));
      loaded.upgrades = Array.isArray(record.upgrades)
        ? [...new Set(record.upgrades.filter(id => validUpgrades.has(id)))] : [];
      loaded.lampLit = loaded.upgrades.includes('lamp') && record.lampLit === true;
      for (const key of ['extraSoup', 'seatedOrder', 'eggOrder']) loaded[key] = record[key] === true;
      loaded.completed = record.day > 7 || record.phase === 'ending';
      if (Array.isArray(record.album)) loaded.album = record.album.filter(item =>
        item && typeof item.id === 'string' && Number.isSafeInteger(item.day) && item.day > 0 &&
        typeof item.title === 'string' && typeof item.text === 'string' && Array.isArray(item.upgrades)
      );
      estate.migrate(loaded,record);
      const index = ['order','cooking'].includes(loaded.phase) ? loaded.servedToday : loaded.servedToday - 1;
      specials.restore(loaded,record,restoreReceipt);
      menu.restore(record,loaded,guestsByDay[(loaded.day-1)%7][index],specials.find(loaded.houseSpecials,loaded.signatureOrderId)?.recipe.topping);
      events.restore(loaded,record);
      alley.restore(loaded,record.alley);
      loaded.inn=inn.restore(record.inn);
      loaded.ferry=ferry.restore(record.ferry);ferry.syncInn(loaded);
      loaded.pottery=pottery.restore(record.pottery);
      const cycle=alley.combos[loaded.alley.job];
      if(loaded.phase==='cooking'&&record.menuTicket?.rider===true&&cycle&&loaded.menuTicket?.topping===cycle.topping&&loaded.menuTicket?.drink===cycle.drink)loaded.menuTicket.rider=true;
      if(['served','summary','ending'].includes(loaded.phase)&&loaded.receipt?.riderBonus&&loaded.menuTicket)loaded.menuTicket.rider=true;
      return loaded;
    } catch { return fresh(); }
  }
  let state = load();
  function syncSave(){
    try{if(window.localStorage.getItem(storageKey)!==savedText)state=load()}catch{}
  }

  function save() {
    try {const raw=JSON.stringify(state);window.localStorage.setItem(storageKey,raw);savedText=raw;storageOK=true}
    catch { storageOK = false; }
  }
  function has(id) { return state.upgrades.includes(id); }
  function weekIndex() { return (state.day - 1) % 7; }
  function currentWeather() {
    const id = weatherByDay[weekIndex()];
    return { id, label: weatherNames[id] };
  }
  function remember(id, title, text) {
    if (state.album.some(memory => memory.id === id)) return;
    const memory={ id, day: state.day, title, text, upgrades: [...state.upgrades], lampLit: state.lampLit };
    if(id.startsWith('close-')){
      memory.estate=estate.get(state);memory.streetBoard=specials.street(state.houseSpecials);
      memory.alley=alley.snapshot(state);memory.totalServed=state.totalServed;
      const planter=pottery.mounted(state.pottery,'planter');if(planter)memory.planter=clone(planter);
    }
    state.album.push(memory);
    // Keep the opening week and personal milestones when a long-running shop fills its journal.
    const extraDays = state.album.filter(m => m.day > 7 && m.id.startsWith('close-'));
    if (extraDays.length > 28) state.album = state.album.filter(m => m.id !== extraDays[0].id);
  }
  function guestIndex() {
    return ['order', 'cooking'].includes(state.phase) ? state.servedToday : Math.max(0, state.servedToday - 1);
  }
  function currentGuest() {
    const id = guestsByDay[weekIndex()][guestIndex()];
    const day = state.day;
    const rain = currentWeather().id === 'rain';
    const table = state.phase === 'order' ? has('table') : state.seatedOrder;
    const tableSpot=familyTableSpot();
    const dishId = id === 'family' || (id === 'carver' && day % 2) || (id === 'post' && rain) ? 'broth' : 'scallion';
    let quote;
    let reply;
    if (id === 'post') {
      if (rain) quote = '雨披挂门边啦。下雨天，就想多喝两口热汤。';
      else if (day === 1) quote = '刚送完这一巷的信。老板，来一碗葱油拌面吧！';
      else if (has('sign')) quote = '远远看见新招牌，就知道该把自行车停哪儿了。老样子！';
      else if (has('lamp') && state.lampLit) quote = '昨天回邮局，拐弯就看见你家的灯。今天还吃葱油面。';
      else quote = '车靠好了。今天也从你这儿歇歇脚，再去送下一袋信。';
      reply = rain && state.extraSoup ? '周伯把汤喝到碗底：“你还记着呀。身上暖多了！”' :
        day === 1 ? '周伯把碗里的最后一根面挑起来：“这条送信路上，有盼头啦。”' :
        '周伯擦擦嘴角，把邮包重新背好：“明天经过，我再来。”';
    } else if (id === 'carver') {
      quote = day === 1 ? '新开张？我在隔壁开花店。给我来碗清汤的，好养养胃。' :
        has('plant') ? '门口那盆又抽了片新叶！我坐这儿看看，给我来碗面。' :
        day === 2 ? '一早理了十几束花，胳膊有点酸。今儿想换个葱油味。' :
        '剪完最后一束雏菊就赶过来了。老板，还是靠门的老位置。';
      reply = rain && state.extraSoup ? '小林喝了口另添的热汤：“手指头这下暖回来了。”' :
        has('plant') ? '小林端详了一会儿叶芽，笑着比画：“明天肯定能再长这么高。”' :
        '小林用筷尖挑起最后一根细面：“一早理花的力气，又回来了。”';
    } else {
      quote = table ? (day >= 7 ? '“我们还坐'+tableSpot+'。”圆圆先把小手搭在了椅背上。' :
        '“妈妈，是两个人的位置！”我们今天在这里吃，一碗汤面两双筷。') :
        day === 1 ? '一碗汤面，帮我们带走吧。圆圆，别把小脸贴在窗户上呀。' :
        '还是打包一碗汤面。圆圆说，要是能坐在窗边看雨就好了。';
      reply = table ? '圆圆捧着碗，踢了踢悬空的小脚。苏姨慢慢吃完了自己的那一半。' :
        '圆圆踮脚接过面：“下次我长高一点，就能看见你煮面啦。”';
      if (rain && state.extraSoup) reply += ' 苏姨笑着谢过你添的热汤。';
    }
    if(id==='post' && state.estate.neighbors.post.day===day){
      quote=(alley.present(state)?'刚在邮站把邮包交给你，这回我也能坐下来吃口热的。':'车停在你新划的车位上，邮包交到你手里就放心了。')+(rain?'雨还没停，给我来一碗热汤面。':'老样子，来碗葱油拌面！');
    }else if(id==='carver' && state.estate.neighbors.florist.day===day){
      quote='刚才多亏你帮我理花苗。给你的那束花放在门前真好看！今天想吃'+dishes[dishId].name+'。';
    }
    const special=specials.find(state.houseSpecials,state.signatureOrderId);
    if(special){
      const referrer=guests[special.originGuest];
      if(special.sales===0&&referrer&&referrer.id!==id)quote=referrer.shortName+'说你把那碗面写上黑板了。老板，我想尝尝「'+special.name+'」！';
      else quote={post:'从邮局就惦记着呢，给我来碗「',carver:'花剪搁好了，午饭我选黑板上的「',family:'圆圆指着小黑板说：“今天想吃「'}[id]+special.name+(id==='family'?'」！”':'」。');
      reply=special.sales===0?'客人抬头又看了一眼黑板，把这个菜名记住了。':'客人从碗边抬起头，朝黑板上的菜名笑了笑。';
      return {...guests[id],quote,reply,dishId:special.dishId,signatureId:special.id};
    }
    return { ...guests[id], quote, reply, dishId };
  }
  function familyTableSpot(){
    const slot=state.estate.placements.table?.slot;
    return slot==='right-seat'?'树下':slot==='porch-seat'?'门前':'窗边';
  }
  function currentTicket(guest){
    const errand=events.request(state.eventLedger.current);
    const ticket={...menu.ticket(state,guest),...errand,...alley.riderOrder(state,guest.signatureId,errand)};
    if(guest.signatureId)ticket.topping=specials.find(state.houseSpecials,guest.signatureId).recipe.topping?.id||null;
    return ticket;
  }
  function get() {
    syncSave();
    const guest = currentGuest();
    if(state.phase==='served'&&state.receipt){
      guest.storyReply=state.receipt.kind==='complaint'?'':guest.reply;
      guest.reply=state.receipt.comment;
    }
    const dish = clone(dishes[guest.dishId]);
    const special=specials.find(state.houseSpecials,state.signatureOrderId);
    if(special)dish.name=special.name;
    const egg = state.phase === 'order' ? (special?special.recipe.egg:has('stove')) : state.eggOrder;
    if (egg) {
      dish.steps[1].detail += ' 另一只灶上的煎蛋正好熟了，卧在面上。';
      dish.price += 2;
    }
    const ticket=state.phase==='order'?currentTicket(guest):state.menuTicket;
    const order = menu.describe(ticket,dish.price,special?.recipe.topping);
    if (state.phase==='order' && order.drink?.alcohol && !special) {
      guest.quote = '花店打烊啦，今天慢慢吃。老板，来碗'+dish.name+'，再给我调一杯'+order.drink.name+'吧。';
    }
    if(state.phase==='order'){
      if(ticket?.rider)guest.quote+=' 骑行队托我捎一份「'+alley.combos[state.alley.job].name+'」，装好我给他们带到集合点。';
      const remark=events.conflicts(state.eventLedger.current,special?.recipe)?'街坊委托留给下一桌，这一桌照招牌做。':events.orderRemark(state.eventLedger.current);
      if(remark)guest.quote+=' '+remark;
    }
    return {
      ...clone(state), storageOK, guest, dish, order, events:events.view(state),weather: currentWeather(),
      preference:preference(guest,state.kitchen.width),streetBoard:specials.street(state.houseSpecials),
      dayTitle: state.day === 7 ? (has('table')?'我们还坐'+familyTableSpot():'小馆满一周') :
        state.day <= 7 ? dayTitles[weekIndex()] : '巷口又一天',
      dayNote: journal[weekIndex()], guestsPerDay: 3
    };
  }
  function nextOrder() {
    state.phase = 'order'; state.step = 0; state.extraSoup = false;
    state.seatedOrder = false; state.eggOrder = false; state.lastReward = 0;
    state.kitchen=freshDough(); state.receipt=null;
    state.menuTicket=null; state.wok=menu.freshWok(); state.bar=menu.freshBar();
    specials.nextOrder(state);
    events.arrive(state);
  }
  function openDay() {
    state.day += 1; state.servedToday = 0; state.earnedToday = 0;state.eventLedger.bonusToday=0;
    alley.newDay(state);
    if(state.day===3)remember('alley-film-invite','老唐捎来的片盒','老唐把片盒搁在窗边：“今晚打烊，把凳子搬到街上，咱们放场电影！”');
    nextOrder();
  }
  function action(actionName, param) {
    syncSave();
    const fail = message => ({ ok: false, message, state: get() });
    const k=state.kitchen;
    const at=stage=>state.phase==='cooking'&&k.stage===stage;
    let message = '';
    switch (actionName) {
      case 'ferry': {
        const result=ferry.act(state,param);
        if(!result.ok)return fail(result.message);
        if(result.memory)remember(result.memory.id,result.memory.title,result.memory.text);
        message=result.message;break;
      }
      case 'pottery': {
        const result=pottery.act(state,param);
        if(!result.ok)return fail(result.message);
        if(result.memory)remember(result.memory.id,result.memory.title,result.memory.text);
        message=result.message;break;
      }
      case 'inn': {
        const result=inn.act(state,param);
        if(!result.ok)return fail(result.message);
        if(result.memory)remember(result.memory.id,result.memory.title,result.memory.text);
        message=result.message;break;
      }
      case 'garden':case 'parking':case 'garnish':case 'night': {
        const result=actionName==='garnish'?alley.garnish(state,param):
          alley[actionName](state,param?.cmd,param?.value);
        if(!result.ok)return fail(result.message);
        if(actionName==='parking'&&(param?.cmd==='glaze'||(param?.cmd==='receive'&&alley.present(state)?.who==='potter')))state.pottery.mounted.bowl=null;
        if(result.memory){
          remember(result.memory.id,result.memory.title,result.memory.text);
          if(result.photo){
            state.album.find(m=>m.id===result.memory.id).screening=result.photo;
            const closing=state.album.find(m=>m.id==='close-'+state.day);
            if(closing)closing.alley=alley.snapshot(state);
          }
        }
        message=result.message;break;
      }
      case 'writeSpecial':case 'postSpecial':case 'hangPlaque': {
        const result=specials.act(state,actionName,param);
        if(!result.ok)return fail(result.message);
        message=result.message;break;
      }
      case 'eventAccept':
      case 'eventDecline': {
        const result=events.respond(state,actionName==='eventAccept');
        if(!result.ok)return fail(result.message);
        message=result.message;break;
      }
      case 'recommend':
      case 'wokAdd': case 'wokHeat': case 'wokTick': case 'wokToss': case 'wokReset': case 'wokFinish':
      case 'barPour': case 'barIce': case 'barMix': case 'barReset': case 'barFinish': {
        const result = menu.act(state,actionName,param,specials.find(state.houseSpecials,state.signatureOrderId)?.recipe.topping);
        if (!result.ok) return fail(result.message);
        message=result.message;
        break;
      }
      case 'accept':
        if (state.phase !== 'order') return fail('这位客人的面已经在准备了。');
        state.menuTicket=currentTicket(currentGuest());
        state.seatedOrder = has('table'); state.eggOrder = specials.find(state.houseSpecials,state.signatureOrderId)?.recipe.egg ?? has('stove');
        state.phase = 'cooking'; state.kitchen=freshDough(); state.step=0;
        message = '记下点单，可以切面了。';
        break;
      case 'soup':
        if (state.phase !== 'cooking' || currentWeather().id !== 'rain') return fail('下雨天做面时，可以为客人多添一碗汤。');
        state.extraSoup = !state.extraSoup;
        message = state.extraSoup ? '给客人另添一碗热汤。' : '按平常的分量出餐。';
        break;
      case 'cut':
        if(!at('cut')||!Number.isFinite(param))return fail('先在案板上选好刀距。');
        if(k.cuts.length>=12)return fail('面条已切够，可以下锅了。');
        k.cuts.push(quantize(param,.8,5,.1)); k.width=meanCut(k.cuts);
        message='面条切好了。';
        break;
      case 'uncut':
        if(!at('cut')||!k.cuts.length)return fail('还没有切好的面。');
        k.cuts.pop(); k.width=meanCut(k.cuts);
        break;
      case 'drop':
        if(!at('cut')||k.cuts.length<3)return fail('先切出至少三根面条。');
        k.stage='boil'; state.step=1; message='下锅了，留意面心的软硬。';
        break;
      case 'heat':
        if(!at('boil')||!Number.isFinite(param))return fail('面下锅后可以调火。');
        k.heat=quantize(param,1,5,1); break;
      case 'boil': {
        if(!at('boil')||!Number.isFinite(param)||param<0)return fail('锅里还没有面。');
        const span=round(clamp(param,0,Math.min(5,Math.max(0,120-k.elapsed))),3);
        if(span===0)return {ok:true,message:'',state:get()};
        k.heatSeconds[k.heat-1]=round(k.heatSeconds[k.heat-1]+span,3);
        k.elapsed=round(k.heatSeconds.reduce((total,t)=>total+t,0),3);
        k.dose=round(k.heatSeconds.reduce((total,t,i)=>total+t*heatRate(i+1),0),3);
        break;
      }
      case 'lift':
        if(!at('boil')||k.elapsed<1)return fail('让面在沸水里舒展一下，再捞起来。');
        k.stage='mix'; state.step=2; message='面已捞出，可以调味了。';
        break;
      case 'season': {
        if(!at('mix')||!param||typeof param!=='object')return fail('面捞出后可以调味。');
        const ingredients=[['salt',0,6,.5],['oil',0,10,1],['stock',0,100,5]];
        const edit=ingredients.filter(([key])=>Object.prototype.hasOwnProperty.call(param,key));
        if(!edit.length||!edit.every(([key])=>Number.isFinite(param[key])))return fail('调料的分量无效。');
        for(const [key,min,max,step] of edit)k[key]=quantize(param[key],min,max,step);
        break;
      }
      case 'serve': {
        if(!at('mix'))return fail('切面、煮面并捞出后，再端给客人。');
        if(state.menuTicket?.topping&&!state.wok.ready)return fail('这碗面还差浇头。去炒锅把浇头炒好，再一起上桌。');
        if(state.menuTicket?.drink&&!state.bar.ready)return fail('客人还点了饮品，去饮品台调好再上桌。');
        const { guest, dish } = get();
        const receipt=menu.settle(judgeBowl(guest,dish,k),state);
        alley.settle(state,receipt);
        const customBowl=pottery.mounted(state.pottery,'bowl');
        if(customBowl){delete receipt.recipe.glaze;receipt.recipe.ceramic=clone(customBowl)}
        receipt.saleNumber=state.totalServed+1;
        state.receipt=receipt; state.receipts=[receipt,...state.receipts].slice(0,6);
        state.lastReward = receipt.total;
        state.servedToday += 1; state.totalServed += 1;
        state.coins += state.lastReward; state.earnedToday += state.lastReward;
        state.phase = 'served';
        const special=specials.find(state.houseSpecials,state.signatureOrderId);
        events.settle(state,receipt,special?.recipe);
        for(const line of receipt.lines) {
          if(line.kind==='noodle'||line.grade!=='tip')continue;
          const mark='mastery-'+line.kind+'-'+line.id;
          if(state.album.some(entry=>entry.id===mark))continue;
          line.firstMastery=true;
          remember(mark,'拿手'+(line.kind==='topping'?'浇头':'饮品')+' · '+line.name,
            guest.name+'第一次为这份'+line.name+'留下打赏。你把做法收进了自己的拿手食谱。');
        }
        if(special){
          specials.settle(special,receipt);
          if(receipt.signature.first)remember('signature-first-'+special.id,'「'+special.name+'」的第一张小票',guest.name+'点了这道招牌，你把开卖的第一张小票夹进了手记。');
          if(receipt.signature.awarded)remember('signature-plaque-'+special.id,'周伯的手写菜牌','第十碗「'+special.name+'」端上桌，周伯带来一块写好菜名的木牌。');
        }
        if (state.totalServed === 1) remember('first-bowl', '第一碗手切面', '第一碗亲手切的面端上桌，第一张小票也落进了抽屉。');
        if(receipt.tip>0)remember('first-tip','第一笔打赏',guest.name+'结账时，为合口味的菜品多留了 '+receipt.tip+' 枚。');
        if(receipt.kind==='complaint')remember('first-feedback','记下客人的口味',guest.name+'说：“'+receipt.comment+'”你把这句话记在了灶台边。');
        if (state.extraSoup) remember('rain-soup', '雨里的一碗汤', '你在面碗旁多放了一碗热汤。门外的雨还在下，客人却暖和起来了。');
        if (guest.id === 'family' && state.seatedOrder) remember('window-seat', familyTableSpot()+'有人坐了', '圆圆第一次坐上'+familyTableSpot()+'的小椅子。苏姨把两双筷子轻轻摆好。');
        message = receipt.comment;
        break;
      }
      case 'next':
        if (state.phase !== 'served') return fail('先把这碗面端给客人。');
        if (state.servedToday === 3) {
          state.phase = 'summary';
          remember('close-' + state.day, '第 ' + state.day + ' 天打烊', journal[weekIndex()]);
          message = '收好碗筷，今天辛苦了。';
        } else {
          nextOrder();
          message = '又有客人推门进来了。';
        }
        break;
      case 'nextDay':
        if (state.phase !== 'summary') return fail('今天还有客人等着吃面。');
        if (state.day === 7 && !state.completed) {
          state.completed = true; state.phase = 'ending';
          message = '巷口小馆，开满一个星期了。';
          const familySat = state.album.some(item => item.id === 'window-seat');
          remember('first-week', '小馆的第一个星期', familySat ? '一张桌、两把椅子，巷口有了一个会被人惦记的位置。' : '二十一碗热面，几张熟面孔。这条巷子已经记住了小馆。');
        } else { openDay(); message = '新的一天，掀起门帘。'; }
        break;
      case 'continue':
        if (state.phase !== 'ending') return fail('小馆已经在营业了。');
        openDay();
        message = '七天的回忆收好了，小馆继续营业。';
        break;
      case 'buy': {
        const item = upgrades.find(entry => entry.id === param);
        if (!item) return fail('店里还没有这件布置。');
        if (has(item.id)) return fail('这件布置已经在店里了。');
        return action('place',{id:item.id,slot:item.slots[0].id,variant:0});
      }
      case 'place':
      case 'stay':
      case 'visit': {
        const result=estate.apply(state,actionName,param);
        if(!result.ok)return fail(result.message);
        if(result.memory)remember(result.memory.id,result.memory.title,result.memory.text);
        message=result.message;
        break;
      }
      case 'light':
        if (!has('lamp')) return fail('先给门前添一盏暖灯。');
        state.lampLit = !state.lampLit;
        if (state.lampLit) remember('first-light', '第一盏灯', '手指轻轻一拉，暖光落在门槛上。远处经过的人也看见了它。');
        message = state.lampLit ? '暖灯亮了。' : '你轻轻拉灭了门前的灯。';
        break;
      default: return fail('这个操作暂时用不了。');
    }
    save();
    return { ok: true, message, state: get() };
  }
  window.NoodleGame = {
    get, act: action, heatRate, data: clone({ upgrades, guests, dishes }),
    dishes: Object.values(dishes).map(({id,name,price})=>({id,name,price})),
    reset() { state = fresh(); save(); return get(); }
  };
})();

