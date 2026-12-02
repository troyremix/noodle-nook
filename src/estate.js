(() => {
  'use strict';

  // Slots are bottom-centre anchors in the 560 × 294 street picture or the upstairs room.
  // Reusing a slot ID reserves the same patch of floor for one piece of furniture.
  const slot = (id,name,x,y) => ({id,name,x,y});
  const windowSeat=slot('window-seat','窗台前',.234,.819);
  const porchSeat=slot('porch-seat','铺前石坪',.355,.897);
  const rightSeat=slot('right-seat','东侧树下',.723,.904);
  const leftRoom=slot('room-left','西侧墙边',.229,.824);
  const rightRoom=slot('room-right','东侧墙边',.755,.824);
  const middleRoom=slot('room-middle','屋子中央',.502,.832);
  function make(id,name,price,description,category,slots,variants,requires=[]) {
    return {id,name,price,description,category,view:category==='home'?'home':'street',slots,variants,requires};
  }
  const items=[
    make('bunting','开张布旗',0,'隔壁送来的三角布旗。挑一个位置，把小馆开张的颜色挂起来。','front',
      [slot('flag-window','窗边檐下',.303,.480),slot('flag-door','店门檐下',.615,.480)],['柿红米白','草绿鹅黄']),
    make('lamp','门前暖灯',15,'把灯挂在选好的檐角。拉亮以后，傍晚路过的人也能认出店门。','front',
      [slot('lamp-west','西侧檐角',.178,.580),slot('lamp-door','门旁廊柱',.696,.581)],['琥珀灯罩','朱砂灯罩']),
    make('plant','一盆绿意',28,'搬来一盆常绿植物。摆好后可以去花铺帮小林照料花苗。','front',
      [slot('pot-west','花铺这一侧',.147,.808),slot('pot-east','东边门柱',.737,.811),slot('pot-window','窗边石台',.285,.782)],['青釉盆','红陶盆']),
    make('table','窗边双人桌',72,'摆下两双筷子，苏姨和圆圆来时就能留下堂食。','front',
      [windowSeat,porchSeat,rightSeat],['原木桌面','靛蓝桌布']),
    make('bench','街边长椅',26,'在街边留个歇脚的位置，坐着能看见灶上的热气。','front',
      [rightSeat,porchSeat,windowSeat],['栗色木条','墨绿椅面']),
    make('sign','手写小招牌',85,'周伯题写的木牌，摆到常客最容易看见的位置。','front',
      [slot('sign-counter','柜台东头',.614,.815),slot('sign-path','巷道转角',.812,.809)],['松木黑板','朱红木牌']),
    make('flowerbox','长条花箱',32,'栽下一排当季花苗，花铺可从这里取送鲜花。','front',
      [slot('box-front','铺前矮墙',.418,.931),slot('box-side','花铺门口',.094,.873)],['橙黄金盏','粉白雏菊']),
    make('stove','柜台煎蛋小炉',65,'面锅和浇头炒锅开张就能用。再添这口专用小炉，每碗面多配一只煎蛋，加收 2 枚。','build',
      [slot('stove-west','西侧灶台',.398,.641),slot('stove-east','东侧灶台',.561,.641)],['铸铁黑灶','青瓷小灶']),
    make('awning','翻新遮雨篷',48,'换一面整幅遮雨篷，站在街口就能看见小馆的新颜色。','build',
      [slot('awning-wall','一楼檐面',.445,.466)],['靛青条纹','柿红条纹']),
    make('loft','加盖二楼住家',98,'在屋顶加盖能住人的二楼。打烊后可以回房歇一晚，再慢慢添家具。','build',
      [slot('loft-roof','面馆屋顶',.446,.294)],['蜜色木窗','藕青木窗']),
    make('parking','门前停车位',58,'划出空地，给菜农、陶匠或骑行队留车位。周伯也会来交接邮包。','build',
      [slot('parking-site','东侧临街空地',.873,.893)],['石灰白线','赭色铺砖']),
    make('balcony','二楼观街阳台',52,'挑一侧装上栏杆，摆下三个盆位，种香葱、薄荷和紫苏给后厨供料。','build',
      [slot('balcony-west','二楼西窗',.313,.286),slot('balcony-east','二楼东窗',.584,.286)],['木格栏杆','墨绿栏杆'],['loft']),
    make('bed','棉被木床',28,'用厚棉被换下简易铺盖，也为打烊后的房间多添一分舒适。','home',
      [leftRoom,rightRoom,middleRoom],['蓝染棉被','桂花黄被'],['loft']),
    make('desk','窗下书桌',24,'摆一张木书桌，打烊后能摊开账本，好好记一天的生意。','home',
      [rightRoom,middleRoom,leftRoom],['浅榉木','深胡桃'],['loft']),
    make('rug','编织地毯',18,'铺一块厚厚的编织毯，回家的第一步就能踩到软处。','home',
      [slot('rug-centre','屋中央',.51,.924),slot('rug-west','西侧床前',.272,.913)],['赭红织纹','湖蓝织纹'],['loft']),
    make('bookcase','靠墙小书架',35,'把菜谱、旧杂志和收下的信都摆上架。','home',
      [slot('books-west','西墙角',.121,.744),slot('books-east','东墙角',.882,.744)],['深栗木','松木'],['loft']),
    make('curtain','棉麻窗帘',19,'给窗户缝一幅厚帘，晨光落在屋内也柔和些。','home',
      [slot('curtain-west','西侧窗框',.309,.500),slot('curtain-east','东侧窗框',.664,.500)],['豆绿棉麻','蜜橘棉麻'],['loft'])
  ];
  items[0].starter=true;
  const index=new Map(items.map(item=>[item.id,item]));
  function empty(){
    return {placements:{},neighbors:{florist:{day:0,count:0},post:{day:0,count:0}},stayDay:0,stays:0,saving:0,redeemedDay:0};
  }
  const whole=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>0?Math.min(max,n):0;
  const occupied=(placements,id,slotId)=>Object.entries(placements).some(([other,p])=>other!==id&&p.slot===slotId);
  function reconcile(record){
    const fixed=empty(), supplied=record?.estate||{}, list=Array.isArray(record?.upgrades)?record.upgrades:[];
    const owned=new Set(list.filter(id=>index.has(id)));
    // Recover known prerequisites for an old or partial save with upstairs furniture.
    for(const id of owned)for(const dep of index.get(id).requires)owned.add(dep);
    // Restore already placed items first, then find sensible defaults for legacy purchases.
    for(const needsDefault of [false,true]){
      for(const id of owned){
        if(fixed.placements[id])continue;
        const item=index.get(id),raw=supplied.placements?.[id];
        const exact=item.slots.find(s=>s.id===raw?.slot&&!occupied(fixed.placements,id,s.id));
        const chosen=needsDefault?(exact||item.slots.find(s=>!occupied(fixed.placements,id,s.id))):exact;
        if(chosen)fixed.placements[id]={slot:chosen.id,variant:raw?.variant===1?1:0};
      }
    }
    const day=whole(record?.day)||1;
    for(const who of ['florist','post']){
      const saved=supplied.neighbors?.[who],count=whole(saved?.count);
      fixed.neighbors[who]={count,day:count?whole(saved?.day,day):0};
    }
    fixed.stays=whole(supplied.stays);
    fixed.stayDay=fixed.stays?whole(supplied.stayDay,day):0;
    fixed.redeemedDay=whole(supplied.redeemedDay,day);
    fixed.saving=fixed.stayDay?whole(supplied.saving,6):0;
    return fixed;
  }
  function migrate(loaded,raw=loaded){
    loaded.estate=reconcile(raw);loaded.upgrades=Object.keys(loaded.estate.placements);
    return loaded;
  }
  function get(state){return reconcile(state)}
  function layout(state){
    const placements=get(state).placements;
    return items.filter(item=>placements[item.id]).map(item=>{
      const p=placements[item.id],s=item.slots.find(slot=>slot.id===p.slot);
      return {id:item.id,slot:s.id,x:s.x,y:s.y,variant:p.variant,view:item.view};
    });
  }
  function selection(param){
    const item=index.get(param?.id);
    if(!item)return null;
    const slot=item.slots.find(s=>s.id===param.slot);
    if(!slot||![0,1].includes(param.variant))return null;
    return {item,slot,variant:param.variant};
  }
  const fail=(message,cost=0)=>({ok:false,message,cost});
  function quote(state,param){
    const choice=selection(param);if(!choice)return fail('先选好布置、摆位和样式。');
    const {item,slot,variant}=choice,estate=get(state),owned=estate.placements[item.id];
    const eligible=estate.stayDay+1===state.day&&estate.redeemedDay!==state.day;
    const saving=!owned&&eligible?Math.min(estate.saving,item.price):0;
    const cost=owned?0:item.price-saving;
    const missing=item.requires.find(id=>!estate.placements[id]);
    if(missing)return fail('需要先完成「'+index.get(missing).name+'」。',cost);
    const other=Object.entries(estate.placements).find(([id,p])=>id!==item.id&&p.slot===slot.id);
    if(other)return fail('这里已经放了「'+index.get(other[0]).name+'」，换个位置试试。',cost);
    if(cost>state.coins)return fail('再攒 '+(cost-state.coins)+' 枚就能添置。',cost);
    if(owned?.slot===slot.id&&owned.variant===variant)return fail('这件已经按这个样式摆在这里了。');
    const message=owned?'免费调整':saving?'住家节省 '+saving+' 枚，实付 '+cost+' 枚':cost?'实付 '+cost+' 枚':'免费添置';
    return {ok:true,message,cost,saving};
  }
  function preview(state,param){
    const next={...state,upgrades:[...(state.upgrades||[])],estate:get(state)};
    const choice=selection(param);if(!choice)return next;
    const {item,slot,variant}=choice;
    for(const id of [...item.requires,item.id]){
      if(!next.upgrades.includes(id))next.upgrades.push(id);
      if(!next.estate.placements[id])next.estate.placements[id]={slot:index.get(id).slots[0].id,variant:0};
    }
    // Temporarily lift a conflicting furnishing only in the imagined picture.
    // Confirmation still asks the player to choose an unoccupied spot.
    for(const [id,p] of Object.entries(next.estate.placements)){
      if(id!==item.id&&p.slot===slot.id){
        delete next.estate.placements[id];next.upgrades=next.upgrades.filter(v=>v!==id);
      }
    }
    next.estate.placements[item.id]={slot:slot.id,variant};
    return next;
  }
  function neighborStatus(state,id){
    const e=get(state),florist=id==='florist';
    if(!florist&&id!=='post')return {...fail('这间铺子还没开门。'),label:'街坊',description:''};
    const neighbor=e.neighbors[id];
    const label=florist?'帮小林照料花苗':'替周伯交接邮包';
    const description=florist?'小林会给 5 枚工钱，再送一束花给店门添色。':'周伯会把车停到小馆门前，交接邮件后留下 6 枚代收酬金。';
    const reward=florist?5:6;
    let message='';
    if(florist&&!e.placements.plant&&!e.placements.flowerbox)message='先在门前摆上绿植或花箱。';
    else if(!florist&&!e.placements.parking)message='先划出门前停车位。';
    else if(neighbor.day===state.day)message='今天已经帮过忙了，明天再来。';
    return {ok:!message,message:message||description,label,description,reward,count:neighbor.count,done:neighbor.day===state.day};
  }
  function stayStatus(state){
    const e=get(state),cozy=items.filter(item=>item.view==='home'&&e.placements[item.id]).length;
    const saving=Math.min(6,2+cozy),label='在二楼住一晚';
    const description='今晚在自己布置的屋里歇息。明天第一件付费布置省 '+saving+' 枚。';
    let message='';
    if(!e.placements.loft)message='先加盖二楼住家。';
    else if(e.stayDay===state.day)message='今晚已在家歇下，明天第一件付费布置省 '+e.saving+' 枚。';
    else if(!['summary','ending'].includes(state.phase))message='今日打烊后就能回二楼歇息。';
    return {ok:!message,message:message||description,label,description,saving,comfort:cozy,stays:e.stays,done:e.stayDay===state.day};
  }
  function apply(state,action,param){
    if(action==='place'){
      const q=quote(state,param);if(!q.ok)return q;
      const {item,slot,variant}=selection(param);
      const e=get(state),wasOwned=!!e.placements[item.id];
      e.placements[item.id]={slot:slot.id,variant};state.estate=e;
      if(!wasOwned)state.upgrades.push(item.id);
      if(q.saving)e.redeemedDay=state.day;
      state.coins-=q.cost;
      let text=item.name+'已摆在'+slot.name+'，选用'+item.variants[variant]+'。';
      if(item.id==='loft')text='二楼住家'+(wasOwned?'换好了新窗':'已经盖好')+'，从街口就能看见'+item.variants[variant]+'。';
      if(item.id==='parking')text='门前车位'+(wasOwned?'已翻新':'已划好')+'。'+item.variants[variant]+'旁留出了交接邮包的地方。';
      if(item.id==='balcony')text=slot.name+'装好了'+item.variants[variant]+'。推开窗就能望见巷子。';
      return {ok:true,message:text,cost:q.cost,memory:wasOwned?null:{id:'buy-'+item.id,title:item.name,text}};
    }
    if(action==='visit'){
      const status=neighborStatus(state,param);if(!status.ok)return status;
      const e=get(state),n=e.neighbors[param];n.day=state.day;n.count++;state.estate=e;
      state.coins+=status.reward;
      const text=param==='florist'?'你帮小林理好了花苗。她把鲜花送到店门，又付了 5 枚工钱。':(window.AlleyLife?.present(state)?'车位上有客，周伯步行到门边。':'周伯在新车位停好车。')+'你接过送到巷口的邮包，收下 6 枚代收酬金。';
      return {ok:true,message:text,memory:n.count===1?{id:'neighbor-'+param,title:param==='florist'?'邻家的花束':'门前的邮车',text}:null};
    }
    if(action==='stay'){
      const status=stayStatus(state);if(!status.ok)return status;
      const e=get(state);e.stays++;e.stayDay=state.day;e.saving=status.saving;state.estate=e;
      const text='你关了铺门，回二楼安睡。明天第一件付费布置省 '+status.saving+' 枚。';
      return {ok:true,message:text,memory:e.stays===1?{id:'first-stay',title:'第一次住在小馆楼上',text}:null};
    }
    return fail('没有这项布置操作。');
  }
  window.ShopEstate={items,get,migrate,preview,quote,layout,neighborStatus,stayStatus,apply};
})();
