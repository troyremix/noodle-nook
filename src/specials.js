(() => {
  'use strict';

  const plaqueSales = 10;
  const empty = () => ({cards:[], activeId:null, postedDay:0, plaqueId:null});
  const find = (board,id) => board.cards.find(card => card.id === id);
  const positive = n => Number.isSafeInteger(n) && n > 0;
  const inRange = (n,low,high) => Number.isFinite(n) && n >= low && n <= high;
  const nameOf = text => typeof text === 'string' ? text.trim().replace(/\s+/gu,' ') : '';
  const validName = name => name.length > 0 && Array.from(name).length <= 12 && !/[\u0000-\u001f\u007f]/u.test(name);
  const ok = message => ({ok:true,message});
  const fail = message => ({ok:false,message});

  // Keep culinary measurements only. The drink on the original ticket is a separate order.
  function recipeFrom(source) {
    if (!source || !inRange(source.width,.8,5) || !inRange(source.elapsed,1,120) ||
        !inRange(source.dose,.5,181) || !inRange(source.heat,1,5) ||
        !inRange(source.stock,0,100) || !inRange(source.salt,0,6) || !inRange(source.oil,0,10)) return null;
    const {width,elapsed,dose,heat,stock,salt,oil} = source;
    const cuts = Array.isArray(source.cuts) ? source.cuts.filter(v => inRange(v,.8,5)).slice(0,12) : [];
    const heatSeconds = Array.isArray(source.heatSeconds) && source.heatSeconds.length === 5 &&
      source.heatSeconds.every(v => inRange(v,0,120)) ? source.heatSeconds.slice() : null;
    const texture = ['夹生','偏硬','偏筋道','适中','偏软','软烂'].includes(source.texture) ? source.texture : '适中';
    const recipe = {width,elapsed,dose,heat,stock,salt,oil,texture,cuts,heatSeconds,egg:source.egg===true,topping:null};
    if(['scallion','shiso'].includes(source.herb))recipe.herb=source.herb;
    if(['jade','blue','amber'].includes(source.glaze))recipe.glaze=source.glaze;
    const custom=window.Pottery?.pieceFrom(source.ceramic);if(custom?.form==='bowl')recipe.ceramic=custom;
    const t = source.topping;
    if (t) {
      const base = window.NoodleMenu.toppings.find(item => item.id === t.id);
      if (!base || !inRange(t.elapsed,1,120) || !inRange(t.heat,1,5) || !inRange(t.dose,.5,193) ||
          !Number.isInteger(t.tosses) || !inRange(t.tosses,0,40)) return null;
      const order = Array.isArray(t.ingredients) ? t.ingredients : [];
      const ingredients = order.length === 2 && new Set(order).size === 2 &&
        order.every(id => base.ingredients.some(i => i.id === id)) ? order.slice() : base.ingredients.map(i => i.id);
      recipe.topping = {id:t.id,elapsed:t.elapsed,heat:t.heat,dose:t.dose,tosses:t.tosses,ingredients,
        secondAt:inRange(t.secondAt,0,1) ? t.secondAt : base.secondAt};
    }
    return recipe;
  }

  function restore(state,record,restoreReceipt) {
    const board = state.houseSpecials = empty(), saved = record.houseSpecials;
    state.signatureOrderId = null;
    if (!Array.isArray(saved?.cards)) return;
    for (const item of saved.cards) {
      if (!item || !positive(item.id) || find(board,item.id) ||
          !['scallion','broth'].includes(item.dishId) || !validName(nameOf(item.name))) continue;
      const recipe = recipeFrom(item.recipe);
      if (!recipe) continue;
      const sales = Number.isSafeInteger(item.sales) && item.sales >= 0 ? item.sales : 0;
      board.cards.push({id:item.id,name:nameOf(item.name),dishId:item.dishId,
        originGuest:['post','carver','family'].includes(item.originGuest) ? item.originGuest : null,
        recipe,sales,firstReceipt:sales ? restoreReceipt(item.firstReceipt) : null});
    }
    if (find(board,saved.activeId)) {
      board.activeId = saved.activeId;
      board.postedDay = inRange(saved.postedDay,1,state.day) && Number.isInteger(saved.postedDay) ? saved.postedDay : state.day;
    }
    if (find(board,saved.plaqueId)?.sales >= plaqueSales) board.plaqueId = saved.plaqueId;
    if (find(board,record.signatureOrderId)) state.signatureOrderId = record.signatureOrderId;
  }

  function post(state,card) {
    const board = state.houseSpecials;
    if (board.activeId !== card.id) { board.activeId = card.id; board.postedDay = state.day; }
    return ok('「'+card.name+'」已写上门口黑板。');
  }
  function write(state,input) {
    if (!input || !Number.isInteger(input.index) || input.index < 0) return fail('请先选一张出餐单。');
    const receipt = state.receipts[input.index], name = nameOf(input.name);
    if (!receipt || receipt.signature) return fail('请从最近出餐里挑一碗自己的做法。');
    if (!validName(name)) return fail('请给这碗面起一个 1 至 12 个字的名字。');
    const id = receipt.saleNumber || state.totalServed - input.index;
    const board = state.houseSpecials;
    let card = find(board,id);
    if (!card) {
      const recipe = recipeFrom(receipt.recipe);
      if (!positive(id) || !recipe) return fail('这张旧小票的配方不全，可以选另一碗。');
      card = {id,name,dishId:receipt.dishId,originGuest:receipt.guestId,recipe,sales:0,firstReceipt:null};
      board.cards.push(card);
    }
    return post(state,card);
  }
  function act(state,action,param) {
    if (action === 'writeSpecial') return write(state,param);
    const board = state.houseSpecials, card = find(board,param);
    if (!card) return fail('手记里还没有这张配方。');
    if (action === 'postSpecial') return post(state,card);
    if (card.sales < plaqueSales) return fail('卖出十碗后，周伯会送来手写菜牌。');
    board.plaqueId = card.id;
    return ok('周伯写的「'+card.name+'」挂上了门楣。');
  }
  function nextOrder(state) {
    const board = state.houseSpecials, card = find(board,board.activeId);
    // Reserve at arrival. Later board changes cannot rewrite a visitor's ticket.
    const returning = state.servedToday === 0 || (state.servedToday === 2 && card?.sales >= 3);
    state.signatureOrderId = card && state.day > board.postedDay && returning ? card.id : null;
  }
  function street(board) {
    const active = find(board,board.activeId), plaque = find(board,board.plaqueId);
    return active ? {name:active.name,sales:active.sales,plaque:plaque?.name || ''} : null;
  }
  function settle(card,receipt) {
    card.sales++;
    receipt.signature = {id:card.id,name:card.name,sales:card.sales,first:card.sales===1,awarded:card.sales===plaqueSales};
    if (card.sales === 1) card.firstReceipt = JSON.parse(JSON.stringify(receipt));
  }
  window.HouseSpecials = {empty,find,restore,act,nextOrder,street,settle,plaqueSales};
})();
