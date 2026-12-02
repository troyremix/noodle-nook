'use strict';

function prepareWok(act,recipe) {
  act('wokHeat',recipe.heat);
  act('wokAdd',recipe.ingredients[0].id);
  const rate=[0,.55,.78,1,1.3,1.6][recipe.heat];
  const duration=recipe.targetDose/rate;
  const steps=[{at:duration*recipe.secondAt,action:'wokAdd',value:recipe.ingredients[1].id}];
  for(let i=0;i<recipe.tosses;i++) {
    steps.push({at:duration*(i+.5)/recipe.tosses,action:'wokToss'});
  }
  steps.push({at:duration,action:'wokFinish'});
  steps.sort((a,b)=>a.at-b.at);
  let clock=0;
  for(const step of steps) {
    for(let delta=step.at-clock;delta>.00001;delta-=Math.min(5,delta))act('wokTick',Math.min(5,delta));
    act(step.action,step.value);
    clock=step.at;
  }
}
function prepareBar(act,recipe) {
  for(const c of recipe.components)act('barPour',{id:c.id,ml:c.ml});
  act('barIce',recipe.ice);
  for(let i=0;i<recipe.mix;i++)act('barMix');
  act('barFinish');
}
function prepareSides(act,state) {
  if(state.order.topping&&!state.wok.ready)prepareWok(act,state.order.topping);
  if(state.order.drink&&!state.bar.ready)prepareBar(act,state.order.drink);
}
module.exports={prepareWok,prepareBar,prepareSides};
