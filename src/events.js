(() => {
  'use strict';
  const stories=[
    {id:'postcard',title:'盖上开张邮戳',person:'周伯',story:'周伯从邮包里摸出一张空白明信片。邮局正在收集巷口的味道，他想在第一张上画一碗红亮的番茄炒蛋面。',goal:'端出 1 份番茄炒蛋浇头。',outro:'周伯把刚画好的明信片递进窗来，右上角盖着今天的邮戳。',reward:12,souvenir:'巷口开张邮票',target:1,limit:2},
    {id:'flowers',title:'花车误了点',person:'花店小林',story:'送花车坏在半路，街坊排成一列帮小林把花筐传回店里。她写了两张饮品券，请来吃面的帮手捎走冰饮。',goal:'给两桌各调 1 杯金桔气泡水，每杯恰好放 3 块冰。',outro:'最后一筐花进了冷柜。小林把一枝小雏菊夹进你挂饮品券的木夹里。',reward:20,souvenir:'雏菊木夹',target:2,limit:3},
    {id:'lantern',title:'灯影戏开锣',person:'皮影班阿梁',story:'巷里的灯影戏临时加场，戏班子托食客捎一份下饭的肉丝。阿梁一手试锣，一手比画起翻锅的动作。',goal:'炒 1 份酱香肉丝，至少翻 4 铲，让这份浇头得到正常结账或打赏。',outro:'戏开场了，幕布上的小厨子连翻四铲，台下孩子跟着拍起手来。',reward:21,souvenir:null,target:1,limit:3},
    {id:'raincoat',title:'屋檐下的借伞摊',person:'修伞的顾师傅',story:'雨把街角的伞摊挤满了。顾师傅忙得顾不上吃面，托经过的客人捎一碗鲜口少盐的，说吃完还要接着补伞。',goal:'做 1 碗面，原汤占比至少 60%，盐不超过 2.5 克。',outro:'顾师傅喝完汤，把借出去的伞一把把晾在檐下，说下回也给你留一把。',reward:16,souvenir:null,target:1,limit:3},
    {id:'radio',title:'收音机里的切面声',person:'广播站的阿芹',story:'街坊电台来录一段切面的声音。阿芹把麦克风架在案板旁，想听四声干净的落刀，再拍一张切口整齐的面条。',goal:'一碗面至少切 4 刀，最宽与最细刀距相差不超过 0.3 毫米。',outro:'收音机响了四下，你听见主持人报幕：“今天的巷子，从小馆切面的声音开始。”',reward:17,souvenir:'街声录音带',target:1,limit:2},
    {id:'cinema',title:'白墙上的露天电影',person:'放映员老唐',story:'放映机借到了！老唐在白墙前支起银幕，约好分两趟来取吃的。架幕的先捎豆干面，拉片子的再捎一杯酸梅饮。',goal:'分两桌出餐，先交 1 份青椒豆干，再调 1 杯摇过至少 4 次的桂花酸梅饮。',outro:'菜碟送回来了，碟底压着一张盖了蓝印的票。白墙上，电影刚放到片头。',reward:27,souvenir:'露天电影票根',target:2,limit:4}
  ];
  const byId=new Map(stories.map(s=>[s.id,s]));
  const terminal=new Set(['completed','expired','declined']);
  const daysOfRain=[2,5];
  const offerTables=2;
  const natural=value=>Number.isSafeInteger(value)&&value>=0;
  function empty(){
    return {current:null,history:[],souvenirs:[],sequence:0,seen:{},nextAt:0,bonusToday:0,bonusTotal:0};
  }
  function choose(state){
    const ledger=state.eventLedger;
    if(!ledger.sequence)return stories[0];
    const wet=daysOfRain.includes((state.day-1)%7);
    if(wet&&(!ledger.seen.raincoat||ledger.sequence-ledger.seen.raincoat>=5))return byId.get('raincoat');
    const candidates=stories.filter(s=>s.id!=='raincoat'||wet);
    return candidates.reduce((oldest,s)=>(ledger.seen[s.id]||0)<(ledger.seen[oldest.id]||0)?s:oldest);
  }
  function arrive(state){
    const ledger=state.eventLedger;
    if(state.phase!=='order'||state.totalServed<ledger.nextAt||ledger.current&&!terminal.has(ledger.current.status))return;
    const story=choose(state);
    ledger.seen[story.id]=++ledger.sequence;
    ledger.current={id:story.id,status:'offered',day:state.day,progress:0,deadline:state.totalServed+offerTables,
      deadlineSlot:(state.day-1)*3+state.servedToday+offerTables};
  }
  function stepText(story,progress){
    if(story.id==='cinema')return progress===0?'第一趟，端一碗青椒豆干面。':'第二趟，给桂花酸梅饮摇至少 4 次。';
    return story.goal;
  }
  function describe(state,entry) {
    const story=byId.get(entry.id),deadlineDay=Math.ceil(entry.deadlineSlot/3),deadlineTable=(entry.deadlineSlot-1)%3+1;
    const resolved=terminal.has(entry.status);
    return {...story,...entry,remaining:resolved?entry.left:Math.max(0,entry.deadline-state.totalServed),
      deadlineDay,deadlineTable,stepText:stepText(story,entry.progress)};
  }
  function view(state){
    const l=state.eventLedger;
    return {current:l.current?describe(state,l.current):null,history:l.history.map(e=>describe(state,e)),souvenirs:l.souvenirs.map(e=>({...e,name:byId.get(e.id).souvenir})),bonusToday:l.bonusToday,bonusTotal:l.bonusTotal};
  }
  function clean(entry){
    if(!entry||!byId.has(entry.id)||!['offered','active','completed','expired','declined'].includes(entry.status))return null;
    if(!Number.isSafeInteger(entry.day)||entry.day<1||!natural(entry.deadline)||!natural(entry.deadlineSlot)||!entry.deadlineSlot||!natural(entry.progress)||entry.progress>byId.get(entry.id).target)return null;
    const result={id:entry.id,status:entry.status,day:entry.day,progress:entry.progress,deadline:entry.deadline,deadlineSlot:entry.deadlineSlot};
    if(terminal.has(entry.status)){
      if(!natural(entry.left)||!natural(entry.endDay)||entry.endDay<1)return null;
      Object.assign(result,{left:entry.left,endDay:entry.endDay});
    }
    return result;
  }
  function restore(state,record){
    const saved=record.eventLedger,l=state.eventLedger=empty();
    if(saved&&typeof saved==='object'){
      for(const k of ['sequence','nextAt','bonusTotal','bonusToday'])if(natural(saved[k]))l[k]=saved[k];
      for(const story of stories)if(natural(saved.seen?.[story.id]))l.seen[story.id]=saved.seen[story.id];
      if(Array.isArray(saved.souvenirs))for(const item of saved.souvenirs){
        if(byId.get(item?.id)?.souvenir&&natural(item.day)&&item.day>0&&!l.souvenirs.some(s=>s.id===item.id))l.souvenirs.push({id:item.id,day:item.day});
      }
      if(Array.isArray(saved.history))l.history=saved.history.map(clean).filter(e=>e&&terminal.has(e.status)).slice(0,24);
      l.current=clean(saved.current);
    }
    arrive(state);
  }
  function end(state,status){
    const l=state.eventLedger,q=l.current;
    q.status=status;q.left=Math.max(0,q.deadline-state.totalServed);q.endDay=state.day;
    l.history=[{...q},...l.history].slice(0,24);
    l.nextAt=state.totalServed+2+l.sequence%3;
  }
  function respond(state,accept){
    const q=state.eventLedger.current;
    if(q?.status!=='offered')return {ok:false,message:'眼下没有等你答复的委托。'};
    if(!['order','cooking'].includes(state.phase))return {ok:false,message:'下一桌开单时可以答复。'};
    if(!accept){end(state,'declined');return {ok:true,message:'你向街坊摆了摆手，照常开门营业。'}}
    const story=byId.get(q.id);
    q.status='active';q.deadline=state.totalServed+story.limit;q.deadlineSlot=(state.day-1)*3+state.servedToday+story.limit;
    return {ok:true,message:'已接下「'+story.title+'」，接下来 '+story.limit+' 桌内完成。'};
  }
  function request(q){
    if(q?.status!=='active')return null;
    switch(q.id){
      case 'postcard':return {topping:'tomato'};
      case 'flowers':return {drink:'citrus'};
      case 'lantern':return {topping:'pork'};
      case 'cinema':return q.progress?{drink:'plum'}:{topping:'tofu'};
      default:return null;
    }
  }
  function orderRemark(q){
    if(q?.status!=='active')return '';
    switch(q.id){
      case 'postcard':return '这碗要番茄炒蛋浇头，端上来先别动筷子，得给明信片留个样！';
      case 'flowers':return '我领了张花店的饮品券，再带杯金桔气泡水，要三块冰。';
      case 'lantern':return '戏班正在试锣，酱香肉丝我帮他们捎过去。';
      case 'raincoat':return '顾师傅那碗我给他带回伞摊，汤鲜一点，盐放轻些。';
      case 'radio':return '听说今天要录切面的声音？你慢慢切，我等得及。';
      case 'cinema':return q.progress?'放映员托我来捎杯酸梅饮，说摇匀了才好喝。':'白墙那边刚支起银幕，我先去送一碗青椒豆干面。';
    }
    return '';
  }
  function conflicts(q,recipe){
    if(q?.status!=='active'||!recipe)return false;
    const topping=request(q)?.topping;
    if(topping&&topping!==(recipe.topping?.id||null))return true;
    if(q.id==='radio'&&recipe.cuts.length)return recipe.cuts.length<4||Math.max(...recipe.cuts)-Math.min(...recipe.cuts)>.30001;
    return q.id==='raincoat'&&(recipe.stock<60||recipe.salt>2.5);
  }
  function riderConflict(q,ticket){
    if(!ticket?.rider)return false;
    const asked=request(q);
    return !!asked&&(!!asked.topping&&asked.topping!==ticket.topping||!!asked.drink&&asked.drink!==ticket.drink);
  }
  function counts(q,r){
    const t=r.recipe.topping,d=r.recipe.drink;
    switch(q.id){
      case 'postcard':return t?.id==='tomato';
      case 'flowers':return d?.id==='citrus'&&d.ice===3;
      case 'lantern':return t?.id==='pork'&&t.tosses>=4&&r.lines.some(l=>l.kind==='topping'&&l.grade!=='complaint');
      case 'raincoat':return r.recipe.stock>=60&&r.recipe.salt<=2.5;
      case 'radio':return r.recipe.cuts.length>=4&&Math.max(...r.recipe.cuts)-Math.min(...r.recipe.cuts)<=.30001;
      case 'cinema':return q.progress?d?.id==='plum'&&d.mix>=4:t?.id==='tofu';
    }
    return false;
  }
  // The kitchen advances a commission once, after the entire table has been booked.
  function settle(state,receipt,specialRecipe){
    const l=state.eventLedger,q=l.current;
    if(!q||terminal.has(q.status))return;
    if(q.status==='offered'){if(q.deadline<=state.totalServed)end(state,'expired');return}
    const story=byId.get(q.id);
    const advanced=Boolean(counts(q,receipt));
    const deferred=!advanced&&(conflicts(q,specialRecipe)||riderConflict(q,state.menuTicket));
    if(deferred){q.deadline++;q.deadlineSlot++}
    if(advanced)q.progress++;
    let reward=0,souvenir=null;
    if(q.progress>=story.target){
      reward=story.reward;state.coins+=reward;l.bonusToday+=reward;l.bonusTotal+=reward;
      if(story.souvenir&&!l.souvenirs.some(e=>e.id===q.id)){
        souvenir=story.souvenir;l.souvenirs.push({id:q.id,day:state.day});
      }
      end(state,'completed');
    }else if(q.deadline<=state.totalServed){end(state,'expired')}
    receipt.event={id:q.id,title:story.title,status:q.status,progress:q.progress,target:story.target,
      reward,souvenir,remaining:Math.max(0,q.deadline-state.totalServed),day:state.day,advanced,deferred};
  }
  window.StreetEvents={empty,arrive,view,restore,respond,request,orderRemark,conflicts,riderConflict,settle};
})();
