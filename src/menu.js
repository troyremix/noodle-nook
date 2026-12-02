(() => {
  'use strict';
  const ingredient=(id,name,color)=>({id,name,color});
  const toppings=[
    {id:'tomato',name:'番茄炒蛋',price:8,description:'鸡蛋炒出金黄软边，再放番茄炒出红汁。',color:'#b85439',
      ingredients:[ingredient('egg','鸡蛋','#edc35a'),ingredient('tomato','番茄','#bd5741')],heat:3,targetDose:7,tosses:3,secondAt:.30,note:'先下鸡蛋，刚凝成块再下番茄。中火翻匀三次，留一点汤汁。'},
    {id:'mushroom',name:'香菇青菜',price:7,description:'先煸香菇，最后加入青菜，保留清脆菜梗。',color:'#71864e',
      ingredients:[ingredient('mushroom','香菇','#947355'),ingredient('greens','青菜','#80a35b')],heat:4,targetDose:6,tosses:3,secondAt:.5,note:'先煸香菇，到半熟再放青菜。旺火快翻三次，菜刚变亮就收锅。'},
    {id:'pork',name:'酱香肉丝',price:12,description:'肉丝炒散、酱汁挂匀，趁热盖在面上。',color:'#986346',
      ingredients:[ingredient('pork','肉丝','#c28c7b'),ingredient('sauce','甜面酱','#825b42')],heat:4,targetDose:10,tosses:4,secondAt:.55,note:'旺火把肉丝炒散，炒到一半再添酱。翻匀四次，让每一丝都挂汁。'},
    {id:'tofu',name:'青椒豆干',price:9,description:'豆干煎出焦边，拌入青椒丝提香。',color:'#839058',
      ingredients:[ingredient('tofu','豆干','#bf9058'),ingredient('pepper','青椒','#64865d')],heat:3,targetDose:8,tosses:3,secondAt:.45,note:'中火先煎豆干，边缘上色再下青椒。翻匀三次即可。'}
  ];
  const component=(id,name,color,ml)=>({id,name,color,ml});
  const drinks=[
    {id:'citrus',name:'金桔气泡水',price:7,description:'金桔的酸甜配苏打，轻搅留住气泡。',alcohol:false,color:'#d6a74b',
      components:[component('kumquat','金桔汁','#dd9e35',30),component('syrup','糖浆','#e4cc86',10),component('soda','苏打水','#a4c9c3',80)],ice:3,mix:3,method:'stir',note:'三块冰，轻搅三圈。'},
    {id:'plum',name:'桂花酸梅饮',price:8,description:'酸梅汁兑冷茶，摇开一勺桂花蜜。',alcohol:false,color:'#a36870',
      components:[component('plum','酸梅汁','#ab6669',45),component('honey','桂花蜜','#d9ae50',15),component('tea','冷泡茶','#b09b66',60)],ice:2,mix:5,method:'shake',note:'两块冰，上下摇五次。'},
    {id:'highball',name:'桂花乌龙嗨棒',price:14,description:'威士忌、桂花乌龙和苏打调成的清爽酒饮。',alcohol:true,color:'#b29061',
      components:[component('whisky','威士忌','#bf8b48',25),component('oolong','桂花乌龙','#ae9051',45),component('soda','苏打水','#a4c9c3',50)],ice:4,mix:2,method:'stir',note:'四块冰，轻搅两圈。'},
    {id:'spritz',name:'青梅米酒苏打',price:13,description:'青梅汁、米酒和苏打水，酸香微甜。',alcohol:true,color:'#a8b37b',
      components:[component('ume','青梅汁','#aeb46d',30),component('wine','米酒','#d4cda1',40),component('soda','苏打水','#a4c9c3',50)],ice:3,mix:3,method:'stir',note:'三块冰，轻搅三圈。'}
  ];
  const toppingIds=new Map(toppings.map(i=>[i.id,i]));
  const drinkIds=new Map(drinks.map(i=>[i.id,i]));
  const round=(n,p=2)=>Number(n.toFixed(p));
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const copy=o=>JSON.parse(JSON.stringify(o));
  const number=(n,min,max,fallback=0)=>Number.isFinite(n)?clamp(n,min,max):fallback;
  const wokRate=heat=>[0,.55,.78,1,1.3,1.6][clamp(Math.round(heat),1,5)];
  const freshWok=()=>({ingredients:[],addedAt:[],heat:3,elapsed:0,dose:0,heatTime:[0,0,0,0,0],tosses:0,tossAt:[],ready:false,result:null});
  const freshBar=()=>({volumes:{},ice:0,mix:0,ready:false,result:null});
  const fresh=()=>({recommendations:{topping:null,drink:null},menuTicket:null,wok:freshWok(),bar:freshBar()});
  function ticket(state,guest){
    const d=state.day-1;
    const sideCycle={post:['tomato','pork','tofu','mushroom'],carver:['mushroom','tofu','tomato','pork'],family:['tofu','tomato','mushroom','pork']};
    const drinkCycle={post:['citrus',null,'plum',null],carver:['highball','plum','spritz',null],family:['plum','citrus',null,'citrus']};
    const suggested=drinkIds.get(state.recommendations.drink);
    const eligible=suggested && (!suggested.alcohol || guest.id==='carver');
    return {topping:state.recommendations.topping||sideCycle[guest.id][d%4],drink:eligible?suggested.id:drinkCycle[guest.id][d%4]};
  }
  function toppingFor(id,saved){
    const base=toppingIds.get(id);
    if(!base || saved?.id!==id)return base;
    const ingredients=saved.ingredients.map(key=>base.ingredients.find(item=>item.id===key));
    return {...base,ingredients,signature:true,targetDose:saved.dose,heat:Math.round(saved.heat),
      averageHeat:saved.heat,tosses:saved.tosses,secondAt:saved.secondAt,
      note:'按招牌手记，先下'+ingredients[0].name+'，再放'+ingredients[1].name+'。原锅炒了 '+saved.elapsed+' 秒，翻了 '+saved.tosses+' 铲。'};
  }
  function describe(ids,basePrice,saved){
    const topping=toppingFor(ids?.topping,saved)||null,drink=drinkIds.get(ids?.drink)||null;
    return {topping:topping?copy(topping):null,drink:drink?copy(drink):null,total:basePrice+(topping?.price||0)+(drink?.price||0)};
  }
  function reward(recipe,kind,score,comment){
    score=Math.round(clamp(score,0,100));
    const grade=score>=82?'tip':score<50?'complaint':'normal';
    const tip=grade==='tip'?Math.max(1,Math.round(recipe.price*(score-60)/105)):0;
    const discount=grade==='complaint'?Math.max(2,Math.round(recipe.price*.35)):0;
    return {kind,id:recipe.id,name:recipe.name,score,grade,base:recipe.price,tip,discount,total:recipe.price+tip-discount,comment};
  }
  function rank(errors){
    return [...errors].sort((a,b)=>b.loss-a.loss)[0];
  }
  function wokResult(w,r){
    const spent=w.dose/r.targetDose;
    const averageHeat=w.heatTime.reduce((v,sec,i)=>v+sec*(i+1),0)/w.elapsed;
    const wrongHeat=r.signature?Math.abs(averageHeat-r.averageHeat):
      w.heatTime.reduce((v,sec,i)=>v+sec*Math.abs(i+1-r.heat),0)/w.elapsed;
    const second=w.addedAt[1]/r.targetDose;
    const windows=new Set(w.tossAt.map(t=>clamp(Math.floor(t/r.targetDose*r.tosses),0,r.tosses-1))).size;
    const mistimed=second<r.secondAt?'配菜下得偏早，等锅里第一样食材炒香再放。':'配菜入锅稍晚，下次给它多留一点时间。';
    const errors=[
      {loss:Math.min(47,Math.max(0,Math.abs(spent-1)-.14)*58),text:spent<1?'浇头出锅偏早，再多炒一会儿。':'浇头炒得偏干，下回早点出锅。'},
      {loss:w.ingredients[0]===r.ingredients[0].id?0:14,text:'先炒'+r.ingredients[0].name+'，再下'+r.ingredients[1].name+'，口感会更好。'},
      {loss:Math.min(11,Math.max(0,Math.abs(second-r.secondAt)-.18)*26),text:mistimed},
      {loss:Math.min(13,Math.max(0,wrongHeat-.45)*8),text:'用'+r.heat+'档火来炒，锅香会更合适。'},
      {loss:r.signature?Math.min(26,Math.max(0,Math.abs(w.tosses-r.tosses)-1)*4):
        Math.min(26,Math.max(0,r.tosses-windows)*4+Math.max(0,r.tosses-w.tosses)*4+Math.max(0,w.tosses-r.tosses-2)*2),
       text:w.tosses>r.tosses+2?'翻得太勤了，给食材留点贴锅上色的时间。':'把几次翻锅分散在炒制过程中，浇头受热会更匀。'}
    ];
    let score=100-errors.reduce((v,e)=>v+e.loss,0);
    if(spent<.45||spent>1.9)score=Math.min(45,score);
    score=Math.round(score);
    const comment=score>=82?r.name+'的锅气正好，口感也恰到好处。':rank(errors).text;
    return {...reward(r,'topping',score,comment),recipe:{ingredients:[...w.ingredients],elapsed:round(w.elapsed,1),dose:w.dose,
      secondAt:round(w.addedAt[1]/w.dose,3),tosses:w.tosses,heat:round(averageHeat,1)}};
  }
  function barResult(b,r){
    const errors=r.components.map(c=>({loss:Math.min(30,Math.max(0,Math.abs((b.volumes[c.id]||0)-c.ml)-5)*.8),
      text:c.name+((b.volumes[c.id]||0)>c.ml?'太多，盖过了别的味道。':'少了些，香气没出来。')}));
    errors.push({loss:Math.min(18,Math.abs(b.ice-r.ice)*5),text:b.ice>r.ice?'冰块放多了，下次少加一点。':'少了点冰，这杯还可以更清爽。'},
      {loss:Math.min(20,Math.abs(b.mix-r.mix)*4),text:b.mix<r.mix?'还没调匀，再多'+(r.method==='shake'?'摇':'搅')+'几下。':'混合过头了，下回可以早点停手。'});
    const score=100-errors.reduce((v,e)=>v+e.loss,0);
    return {...reward(r,'drink',score,score>=82?r.name+'的配比顺口，冰量也很合适。':rank(errors).text),recipe:{volumes:{...b.volumes},ice:b.ice,mix:b.mix,method:r.method}};
  }
  const ok=(message='')=>({ok:true,message});
  const no=message=>({ok:false,message});
  function act(state,action,param,saved){
    if(action==='recommend'){
      const key=param?.kind,ids=key==='drink'?drinkIds:key==='topping'?toppingIds:null;
      if(!ids||!param||param.id!==null&&!ids.has(param.id))return no('请选择菜单上的品项。');
      state.recommendations[key]=param.id;
      return ok(param.id?'今日推荐已写上黑板。':'已擦去这项推荐。');
    }
    if(state.phase!=='cooking')return no('先接下客人的点单。');
    if(action.startsWith('wok')){
      const w=state.wok,r=toppingFor(state.menuTicket?.topping,saved);
      if(!r)return no('这张小票没有点浇头。');
      if(w.ready)return no('这份浇头已经出锅。');
      switch(action){
        case 'wokAdd':
          if(!r.ingredients.some(c=>c.id===param)||w.ingredients.includes(param))return no('这份食材不能重复下锅。');
          w.ingredients.push(param);w.addedAt.push(w.dose);break;
        case 'wokHeat':
          if(!Number.isInteger(param)||param<1||param>5)return no('炉火可选一至五档。');
          w.heat=param;break;
        case 'wokTick':{
          if(!w.ingredients.length||!Number.isFinite(param)||param<0)return no('先把食材放进锅里。');
          const t=round(Math.min(5,param,Math.max(0,120-w.elapsed)),3);
          w.heatTime[w.heat-1]=round(w.heatTime[w.heat-1]+t,3);
          w.elapsed=round(w.heatTime.reduce((sum,v)=>sum+v,0),3);
          w.dose=round(w.heatTime.reduce((sum,v,i)=>sum+v*wokRate(i+1),0),3);break;
        }
        case 'wokToss':
          if(!w.ingredients.length)return no('先下料，再翻锅。');
          if(w.tosses>=40)return no('浇头已经翻匀，可以准备出锅。');
          w.tosses++;w.tossAt.push(w.dose);break;
        case 'wokFinish':
          if(w.ingredients.length<2||w.elapsed<1)return no('先下齐两样食材，在锅里炒一会儿。');
          w.result=wokResult(w,r);w.ready=true;return ok(w.result.comment);
        case 'wokReset':state.wok=freshWok();break;
        default:return no('没有这个炒锅操作。');
      }
      return ok();
    }
    const b=state.bar,r=drinkIds.get(state.menuTicket?.drink);
    if(!r)return no('这张小票没有点饮品。');
    if(b.ready)return no('这杯饮品已经调好。');
    switch(action){
      case 'barPour':{
        const c=r.components.find(c=>c.id===param?.id);
        if(!c||!Number.isFinite(param.ml)||param.ml===0)return no('请选择原料和倒入量。');
        const total=Object.values(b.volumes).reduce((sum,ml)=>sum+ml,0);
        const old=b.volumes[c.id]||0;
        const ml=clamp(Math.round(param.ml/5)*5,-old,200-total);
        if(!ml)return no(param.ml>0?'杯子已经满了。':'这份原料已经倒空。');
        b.volumes[c.id]=old+ml;break;
      }
      case 'barIce':
        if(!Number.isInteger(param)||param<0||param>5)return no('每杯可以放零至五块冰。');
        b.ice=param;break;
      case 'barMix':
        if(!Object.values(b.volumes).some(v=>v>0))return no('先倒入原料，再开始调制。');
        if(b.mix>=12)return no('已充分混合，可以装杯。');
        b.mix++;break;
      case 'barFinish':
        if(!Object.values(b.volumes).some(v=>v>0))return no('先倒入原料。');
        b.ready=true;b.result=barResult(b,r);return ok(b.result.comment);
      case 'barReset':state.bar=freshBar();break;
      default:return no('没有这个饮品操作。');
    }
    return ok();
  }
  function restore(record,state,guest,saved){
    state.recommendations={topping:toppingIds.has(record.recommendations?.topping)?record.recommendations.topping:null,
      drink:drinkIds.has(record.recommendations?.drink)?record.recommendations.drink:null};
    state.menuTicket=null;
    if(state.phase==='order')return;
    // Previously accepted plain-noodle orders keep the original ticket across an upgrade.
    const old=record.menuTicket||{};
    const t=toppingFor(old.topping,saved),d=drinkIds.get(old.drink);
    state.menuTicket={topping:t?.id||null,drink:d&&(!d.alcohol||guest==='carver')?d.id:null};
    if(t && record.wok){
      const w=freshWok(),past=record.wok;
      if(Array.isArray(past.heatTime)&&past.heatTime.length===5&&past.heatTime.every(v=>Number.isFinite(v)&&v>=0)&&past.heatTime.reduce((s,v)=>s+v,0)<=120.001){
        w.heatTime=past.heatTime.slice();w.elapsed=round(w.heatTime.reduce((s,v)=>s+v,0),3);w.dose=round(w.heatTime.reduce((s,v,i)=>s+v*wokRate(i+1),0),3);
      }
      w.heat=Math.round(number(past.heat,1,5,3));
      if(Array.isArray(past.ingredients)){
        past.ingredients.forEach((id,i)=>{if(t.ingredients.some(c=>c.id===id)&&!w.ingredients.includes(id)){w.ingredients.push(id);w.addedAt.push(number(past.addedAt?.[i],0,w.dose))}});
      }
      w.tossAt=Array.isArray(past.tossAt)?past.tossAt.filter(Number.isFinite).slice(0,40).map(v=>clamp(v,0,w.dose)):[];
      w.tosses=w.tossAt.length;w.ready=past.ready===true&&w.ingredients.length===2&&w.elapsed>=1;
      if(w.ready)w.result=wokResult(w,t);state.wok=w;
    }
    if(state.menuTicket.drink && record.bar){
      const b=freshBar(),past=record.bar;
      let space=200;
      for(const c of d.components){
        if(!Object.hasOwn(past.volumes||{},c.id))continue;
        const v=Math.round(number(past.volumes[c.id],0,space)/5)*5;b.volumes[c.id]=v;space-=v;
      }
      b.ice=Math.round(number(past.ice,0,5));b.mix=Math.round(number(past.mix,0,12));
      b.ready=past.ready===true&&space<200;if(b.ready)b.result=barResult(b,d);state.bar=b;
    }
  }
  function settle(receipt,state){
    const {kind,id,name,base,tip,discount,total,score,comment}=Object.assign({id:receipt.dishId,name:receipt.dishName},receipt);
    const lines=[{kind:'noodle',id,name,base,tip,discount,total,score,comment,grade:kind}];
    if(state.wok.ready) {
      const line=copy(state.wok.result);
      lines.push(line);
      receipt.recipe.topping={id:line.id,...copy(line.recipe)};
    }
    if(state.bar.ready) {
      const line=copy(state.bar.result);
      lines.push(line);
      receipt.recipe.drink={id:line.id,...copy(line.recipe)};
    }
    receipt.lines=lines;
    receipt.toppingId=state.menuTicket?.topping||null;receipt.drinkId=state.menuTicket?.drink||null;
    for(const key of ['base','tip','discount','total'])receipt[key]=lines.reduce((n,line)=>n+line[key],0);
    const complaint=lines.find(l=>l.grade==='complaint');
    const tipped=lines.filter(l=>l.tip>0);
    if(complaint){receipt.kind='complaint';receipt.comment=complaint.comment}
    else if(tipped.length){receipt.kind='tip';receipt.comment=tipped[0].comment}
    receipt.title={tip:'客人打赏',normal:'客人结账',complaint:'客人投诉'}[receipt.kind];
    receipt.score=Math.round(lines.reduce((n,l)=>n+l.base*l.score,0)/receipt.base);
    return receipt;
  }
  window.NoodleMenu={toppings,drinks,ticket,describe,fresh,freshWok,freshBar,wokRate,act,restore,settle};
})();
