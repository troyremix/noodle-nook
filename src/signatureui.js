(() => {
  'use strict';
  const safe = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const find = (s,id) => window.HouseSpecials.find(s.houseSpecials,id);
  const button = (label,action,id,primary=false) => '<button type="button" class="sig-btn'+(primary?' main':'')+'" data-sign="'+action+'" data-id="'+id+'">'+safe(label)+'</button>';
  const baseName = id => window.NoodleGame.data.dishes[id]?.name || '手切面';
  const topping = recipe => window.NoodleMenu.toppings.find(t=>t.id===recipe.topping?.id);
  const bowlType = (dishId,r) => baseName(dishId)+(topping(r)?' · '+topping(r).name:r.egg?'':' · 素面')+(r.egg?' · 煎蛋':'');
  const recordId = (s,r,index) => r.saleNumber || s.totalServed-index;
  function facts(r) {
    const fields=[['刀距',r.width+' 毫米'],['下锅',r.elapsed+' 秒'],['平均火力',r.heat+' 档'],
      ['原汤 / 清水',r.stock+' / '+(100-r.stock)],['盐',r.salt+' 克'],['葱油',r.oil+' 毫升']];
    const times=(r.heatSeconds||[]).map((seconds,i)=>seconds>0?(i+1)+' 档 '+Number(seconds.toFixed(1))+' 秒':'').filter(Boolean);
    const t=topping(r),w=r.topping;
    const ingredients=w&&t&&Array.isArray(w.ingredients)?w.ingredients.map(id=>t.ingredients.find(i=>i.id===id)?.name).filter(Boolean):[];
    return '<dl class="sig-facts">'+fields.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+safe(v)+'</dd></div>').join('')+'</dl>'+
      (times.length>1?'<p class="sig-detail">各档用火　'+safe(times.join('，'))+'</p>':'')+
      (r.herb&&window.AlleyLife.herbs[r.herb]?'<p class="sig-detail">这碗配过'+window.AlleyLife.herbs[r.herb].name+'，后厨有余量时可以再加。</p>':'')+
      (t?'<p class="sig-detail"><b>'+safe(t.name)+'</b>　'+safe(ingredients.join(' → '))+' · '+w.elapsed+' 秒 · '+w.heat+' 档 · 翻 '+w.tosses+' 铲</p>':'');
  }
  function bowl(canvas,dishId,r) {
    window.drawPlatedBowl(canvas,{dish:dishId,thickness:r.width,stock:r.stock,oil:r.oil,egg:!!r.egg,glaze:r.glaze,ceramic:r.ceramic,herb:r.herb,cuts:r.cuts||[],
      softness:/软|烂/.test(r.texture)?1.7:/硬|生/.test(r.texture)?.65:1,topping:r.topping?.id||null});
  }
  function board(s) {
    const active=find(s,s.houseSpecials.activeId);
    const choose=button('从出餐单挑一碗','choose','',!active);
    const archived=s.houseSpecials.cards.filter(c=>c!==active);
    return '<article class="sig-board"><div class="sig-board-body"><span class="sig-kicker">门前小黑板</span><h2>'+
      (active?safe(active.name):'我的招牌面')+'</h2><p>'+(active?safe(bowlType(active.dishId,active.recipe)):'亲手做完一碗面，就能在出餐单上给它起名。')+'</p>'+
      (active?'<p class="sig-chalk-count">已卖 '+active.sales+' 碗'+(active.sales<10?'　·　再卖 '+(10-active.sales)+' 碗得手写菜牌':'　·　周伯已题字')+'</p>':'')+
      '<div class="sig-actions">'+(active?button('翻看招牌配方','card',active.id,true):'')+(s.receipts.some(r=>!r.signature)?choose:'')+'</div></div>'+
      (active?'<canvas class="sig-board-bowl" aria-hidden="true"></canvas>':'<span class="sig-blank-mark" aria-hidden="true">面</span>')+'</article>'+
      (archived.length?'<details class="sig-shelf"><summary>收好的配方 · '+archived.length+' 张</summary>'+archived.map(c=>'<div><span>'+safe(c.name)+' <small>已卖 '+c.sales+' 碗</small></span>'+button('查看配方','card',c.id)+'</div>').join('')+'</details>':'');
  }
  function paintBoard(host,s) {
    const canvas=host.querySelector('.sig-board-bowl'),card=find(s,s.houseSpecials.activeId);
    if(canvas&&card)bowl(canvas,card.dishId,card.recipe);
  }
  function cardView(s,card) {
    const active=card.id===s.houseSpecials.activeId, hung=card.id===s.houseSpecials.plaqueId;
    return '<section class="sig-paper"><span class="sig-kicker">'+(active?'门前挂牌中':'收在手记里')+'</span><h3>'+safe(card.name)+'</h3><p>'+safe(bowlType(card.dishId,card.recipe))+
      '</p><canvas class="sig-paper-bowl" aria-hidden="true"></canvas></section>'+facts(card.recipe)+
      '<div class="sig-milestone"><b>已卖 '+card.sales+' 碗</b><span>'+(card.sales>=10?'周伯的手写菜牌'+(hung?'已挂在门楣':'可以挂到门口'):'卖满十碗，周伯会给这道面题字。')+'</span></div>'+
      (active?'<p class="sig-detail">'+(s.day===s.houseSpecials.postedDay?'明天开门，第一桌会照着黑板点这碗面。':'每天第一桌会来点招牌。')+'卖出三碗后，末桌也会有回头客。</p>':'')+
      '<div class="sig-actions">'+(!active?button('挂到门口黑板','post',card.id,true):'')+
      (card.firstReceipt?button('翻看开卖首票','first',card.id):'')+
      (card.sales>=10&&!hung?button('挂上手写菜牌','hang',card.id,true):'')+'</div>';
  }
  function choose(s) {
    const rows=s.receipts.map((r,i)=>{
      if(r.signature)return '';
      const card=find(s,recordId(s,r,i));
      return '<button class="sig-choice" data-sign="'+(card?'card':'write')+'" data-id="'+(card?card.id:i)+'"><span><b>'+
        safe(card?.name||bowlType(r.dishId,r.recipe))+'</b><small>第 '+r.day+' 天 · '+safe(r.guestName)+' · 面宽 '+r.recipe.width+' 毫米</small></span><em>'+
        (card?'已收录':'选这碗')+'</em></button>';
    }).join('');
    return '<div class="sig-choices">'+(rows||'<p>做完一碗面，这里就会留下一张出餐单。</p>')+'</div>';
  }
  function editor(s,index) {
    const r=s.receipts[index];
    return '<form id="signatureForm" data-index="'+index+'"><section class="sig-paper"><span class="sig-kicker">第 '+r.day+' 天 · '+safe(r.guestName)+'尝过</span>'+
      '<h3>'+safe(bowlType(r.dishId,r.recipe))+'</h3><canvas class="sig-paper-bowl" aria-hidden="true"></canvas></section>'+facts(r.recipe)+
      '<label class="sig-name" for="signatureName">给这碗面起个名字 <small>最多 12 个字</small></label>'+
      '<input id="signatureName" name="name" maxlength="24" required autocomplete="off" placeholder="比如，雨巷番茄面">'+
      '<p class="sig-detail">'+(s.houseSpecials.activeId?'原先的招牌会收回手记，销量和首票都会保留。':'挂好后，明天开门就有人专程来点。')+'</p>'+
      '<p class="sig-error" role="status"></p><button type="submit" class="sig-btn main">写上黑板</button></form>';
  }
  function receipt(s,r,index) {
    const sale=r.signature;
    if(sale){
      const card=find(s,sale.id);
      return '<div class="sig-sale"><span class="sig-seal">'+(sale.awarded?'十碗':sale.first?'首售':'招牌')+'</span><div><b>'+
        (sale.awarded?'周伯送来了手写菜牌':sale.first?'开卖首票已夹进手记':'黑板上又添了一笔')+'</b><p>'+safe(sale.name)+' · 第 '+sale.sales+' 碗</p></div>'+
        (card&&sale.awarded&&s.houseSpecials.plaqueId!==card.id?button('挂上菜牌','hang',card.id,true):'')+'</div>';
    }
    if(index<0)return '';
    const card=find(s,recordId(s,r,index));
    return '<div class="sig-receipt-action">'+(card?button('看这碗面的招牌手记','card',card.id):button('把这碗写成招牌','write',index,true))+'</div>';
  }
  function journal(s) {
    const cards=s.houseSpecials.cards;
    if(!cards.length)return '';
    return '<article class="journal-card sig-journal"><div class="book-heading"><h2>招牌手记</h2><small>'+cards.length+' 张配方</small></div>'+
      cards.map(c=>'<div class="sig-journal-row"><div><b>'+safe(c.name)+'</b><small>已卖 '+c.sales+' 碗'+(c.sales>=10?' · 周伯题字':'')+'</small></div><div>'+
        button('配方','card',c.id)+(c.firstReceipt?button('开卖首票','first',c.id):'')+'</div></div>').join('')+'</article>';
  }
  function kitchen(s) {
    const card=find(s,s.signatureOrderId);
    return card?'<details class="sig-reference"><summary>招牌手记 · 查看原碗做法</summary>'+facts(card.recipe)+'</details>':'';
  }
  window.SignatureUI={board,paintBoard,cardView,choose,editor,receipt,journal,kitchen,bowl,recordId};
})();
