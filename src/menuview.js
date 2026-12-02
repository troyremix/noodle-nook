(() => {
  'use strict';
  const ink={tomato:'#ae4737',mushroom:'#426c55',pork:'#844037',tofu:'#396a83',citrus:'#9b6027',plum:'#884562',highball:'#875430',spritz:'#467660'};
  let baseId='scallion';
  function noodleArt(canvas,topping,base){
    window.drawPlatedBowl(canvas,{topping,dish:base,thickness:base==='broth'?2:3.2,oil:base==='broth'?2:5,stock:base==='broth'?40:72});
  }
  function drinkPoster(canvas,id){
    canvas.width=270;canvas.height=118;
    const g=canvas.getContext('2d'),{rect,oval,line,poly}=window.NoodleArtBrushes(g);
    function citrus(x,y,r,cut){
      oval(x+2,y+r*.8,r,3,'#9a9664');oval(x,y,r,r*.87,'#bc7133');oval(x-1,y-2,r-1,r*.83,'#e8a039');
      if(cut){
        oval(x-1,y-2,r-3,r*.68,'#ffd469');
        for(let i=0;i<7;i++){const a=i*Math.PI*2/7;line(x-1,y-2,x-1+Math.cos(a)*(r-4),y-2+Math.sin(a)*(r-4)*.8,1,'#fff4bf')}
      }else{oval(x-r*.3,y-r*.38,r*.3,2,'#f9c059');poly([[x,y-r],[x+4,y-r-7],[x+13,y-r-8],[x+11,y-r-3],[x+4,y-r]],'#347257')}
    }
    function ume(x,y,r){
      oval(x+2,y+r*.75,r,3,'#78976f');oval(x,y,r,r*.83,'#6f914f');oval(x-2,y-2,r-2,r*.7,'#a4b958');
      oval(x-4,y-4,r*.32,2,'#c6cf73');line(x,y-r*.55,x+1,y-r-3,1,'#637346');
    }
    if(id==='citrus'){
      rect(0,0,270,118,'#89bcb0');for(let x=-45;x<300;x+=41)poly([[x,-1],[x+15,-1],[x-23,76],[x-41,76]],'#a8cabe');
      rect(0,78,270,40,'#e5cd90');rect(0,77,270,3,'#f3e1b3');
      for(let x=0;x<270;x+=17)rect(x,81,7,37,'#dfb77c');
      for(let y=83;y<118;y+=12){rect(0,y,270,4,'#d9af76');for(let x=0;x<270;x+=17)rect(x,y,7,4,'#c99a66')}
      citrus(48,84,13,false);citrus(67,94,12,true);citrus(204,98,9,false);
      line(214,16,258,-2,2,'#658961');for(const [x,y] of [[226,12],[240,7],[248,0]])poly([[x,y],[x-6,y+7],[x-12,y+8],[x-10,y+2]],'#568969');
    }else if(id==='plum'){
      rect(0,0,270,118,'#66576b');for(let y=0;y<70;y+=16){rect(0,y,270,1,'#746378');for(let x=(y%32?0:-15);x<270;x+=30)rect(x,y,1,16,'#726174')}
      rect(0,77,270,41,'#c39191');rect(0,77,270,2,'#e0b2a1');
      poly([[73,84],[160,68],[204,103],[110,117]],'#e8cfc0');
      const sprig=()=>{line(6,0,60,27,2,'#443f49');line(36,16,61,7,1,'#483a48');line(48,23,77,19,1,'#483a48');
        for(const [x,y] of [[23,8],[35,12],[48,12],[60,6],[57,24],[66,21],[74,18]]){for(let i=0;i<5;i++)oval(x+Math.cos(i*1.257)*3,y+Math.sin(i*1.257)*3,2,2,'#edaf9f');rect(x-1,y-1,2,2,'#efcd79')}
      };sprig();
      for(const [x,y,r] of [[42,90,8],[53,94,7],[201,99,6]]){oval(x+1,y+5,r,3,'#a47676');oval(x,y,r,r-1,'#69344e');oval(x-2,y-2,r*.65,r*.55,'#a75266');rect(x-4,y-4,2,1,'#db929b')}
      for(let i=0;i<11;i++){const x=183+i*7%37,y=89+i*13%16;rect(x,y,4,2,'#d49b40');rect(x+1,y-1,2,4,'#f3c960')}
    }else if(id==='highball'){
      rect(0,0,270,118,'#433944');for(let x=-8;x<270;x+=17){rect(x,0,3,77,'#51414a');rect(x+4,0,1,77,'#67505a')}
      for(let i=0;i<4;i++)poly([[24+i*20,0],[39+i*20,0],[100+i*20,76],[92+i*20,76]],'#584449');
      rect(0,77,270,41,'#986547');for(let y=80;y<118;y+=9)rect(0,y,270,1,'#81533e');
      for(let i=0;i<44;i++)rect((i*67)%270,80+i*19%36,3+i%12,1,'#ad7952');
      poly([[90,92],[124,83],[161,95],[124,106]],'#604d48');poly([[95,92],[124,85],[157,95],[124,103]],'#7a6155');
      // A brass jigger and a curl of citrus peel sit on the dark bar.
      poly([[175,70],[194,68],[191,77],[188,84],[196,93],[175,94],[182,84]],'#ac8760');
      poly([[177,70],[183,70],[185,82],[183,84],[178,92],[185,91],[185,74]],'#e5c58e');oval(184,69,10,2,'#e3bf89');oval(184,69,7,1,'#776247');
      line(52,91,63,86,4,'#e5a545');line(63,86,72,90,3,'#eeaf4d');line(72,90,68,96,3,'#bb7436');line(68,95,60,94,2,'#e7a446');
    }else{
      rect(0,0,270,118,'#beceac');for(let x=-110;x<270;x+=27){line(x,0,x+75,77,1,'#a0b89d');line(x,77,x+75,0,1,'#afc3a5')}
      rect(0,78,270,40,'#82a79a');rect(0,78,270,2,'#d4dcc0');
      poly([[45,96],[57,73],[79,64],[101,66],[118,80],[82,103]],'#e7d9a8');
      for(const [x,y] of [[47,95],[56,78],[68,72],[83,69],[98,70],[110,78]])line(82,102,x,y,1,'#b1ad81');
      ume(183,92,10);ume(198,95,9);poly([[192,83],[195,77],[207,74],[205,80],[199,83]],'#47795a');
      for(let i=0;i<4;i++){const x=23+i*8;rect(x,34-i%3*3,2,2,'#ecedd2')}
    }
    const glass=document.createElement('canvas');
    window.drawMixedDrink(glass,id);g.imageSmoothingEnabled=false;
    const rects={citrus:[78,-1,124,123],plum:[66,-17,148,140],highball:[68,-1,120,120],spritz:[76,-5,127,124]};
    g.drawImage(glass,...rects[id]);
  }
  function render({host,game,chime,toast}){
    const s=game.get(),menu=window.NoodleMenu;
    const bases=game.dishes;
    const base=bases.find(r=>r.id===baseId)||bases[0];
    const egg=s.upgrades.includes('stove')?2:0;
    const picks=s.recommendations;
    const mastered=new Set(s.album.filter(m=>m.id.startsWith('mastery-')).map(m=>m.id));
    const pickName=(items,id)=>items.find(r=>r.id===id)?.name||'尚未挂牌';
    const mark=(r,kind)=>{
      const selected=picks[kind]===r.id;
      return `<button class="menu-pick" data-pick="${r.id}" data-kind="${kind}" aria-label="${selected?'撤下':'推荐'}${r.name}" aria-pressed="${selected}">${selected?'✓ 已推荐':'挂上推荐牌'}</button>`;
    };
    const group=(title,items,kind)=>`<section class="menu-group"><div class="menu-group-head"><h2>${title}</h2><span>${kind==='topping'?'单份加价 · 整碗随面底计价':'单杯售价'}</span></div><div class="menu-cards">${items.map(r=>`<article class="menu-card" style="--dish-ink:${ink[r.id]}">
      <div class="menu-art"><canvas data-menu-art="${r.id}" data-kind="${kind}" aria-hidden="true"></canvas>${kind==='drink'?`<span class="beverage-type">${r.alcohol?'调酒':'无酒精'}</span>`:''}${mastered.has('mastery-'+kind+'-'+r.id)?'<span class="menu-mastered">✦ 拿手菜章</span>':''}</div>
      <div class="menu-card-text"><div class="menu-item-title"><h3>${r.name}</h3><strong>${kind==='topping'?'+':''}${r.price}<small> 枚</small></strong></div>
      <p>${r.description}</p><div class="menu-card-foot">${kind==='topping'?`<small>整碗 ${base.price+egg+r.price} 枚</small>`:'<small>吧台现调</small>'}${mark(r,kind)}</div></div></article>`).join('')}</div></section>`;
    host.innerHTML=`<header class="special-board"><div class="board-caption"><span class="board-leaf" aria-hidden="true">❧</span><div><h2>今日推荐</h2><p>把拿手菜挂出来，客人会照着牌子点单。</p></div></div><dl><div><dt>锅里炒</dt><dd>${pickName(menu.toppings,picks.topping)}</dd></div><div><dt>杯中调</dt><dd>${pickName(menu.drinks,picks.drink)}</dd></div></dl></header>
      <div class="menu-base"><div><h2>选面底看价格</h2><p>${egg?'每碗已加煎蛋 2 枚。':'两种面底都能搭配下方四款浇头。'}</p></div><div class="base-options">${bases.map(d=>`<button data-base="${d.id}" aria-pressed="${base.id===d.id}">${d.name} <b>${d.price+egg}</b> 枚</button>`).join('')}</div></div>
      ${group('炒锅浇头',menu.toppings,'topping')}${group('手调饮品',menu.drinks,'drink')}<p class="menu-collection"><b>拿手菜章 ${mastered.size} / ${menu.toppings.length+menu.drinks.length}</b> 每款浇头或饮品第一次获得打赏，就会盖上一枚章。</p>`;
    host.querySelectorAll('[data-menu-art]').forEach(c=>{
      if(c.dataset.kind==='topping')noodleArt(c,c.dataset.menuArt,base.id);
      else drinkPoster(c,c.dataset.menuArt);
    });
    host.onclick=e=>{
      const btn=e.target.closest('button');if(!btn||!host.contains(btn))return;
      if(btn.dataset.base){baseId=btn.dataset.base;render({host,game,chime,toast});host.querySelector(`[data-base="${baseId}"]`).focus({preventScroll:true});return}
      if(!btn.dataset.pick)return;
      const {kind,pick}=btn.dataset,id=picks[kind]===pick?null:pick;
      const result=game.act('recommend',{kind,id});
      if(!result.ok){toast(result.message);return}
      chime('tap');render({host,game,chime,toast});host.querySelector(`[data-pick="${pick}"]`).focus({preventScroll:true});
      toast(id?'已挂牌，接下来想吃这口的客人会点单。':'推荐牌已收起。');
    };
  }
  window.MenuBoard={render,drinkPoster};
})();
