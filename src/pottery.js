(() => {
  'use strict';
  const forms={
    bowl:{name:'面碗',home:'面馆餐桌',price:20,blank:[19,30,45,54,60],guide:[20,41,63,77,86],height:29},
    cup:{name:'茶杯',home:'柳岸间茶盘',price:16,blank:[18,23,31,34,39],guide:[19,32,38,40,43],height:47},
    vase:{name:'花瓶',home:'柳岸间窗台',price:24,blank:[20,39,49,36,26],guide:[19,57,66,23,29],height:76},
    planter:{name:'花盆',home:'香草园西盆',price:19,blank:[25,31,41,45,54],guide:[30,43,56,65,72],height:40}
  };
  const clays={buff:{name:'河泥',offset:0},red:{name:'朱泥',offset:-5},white:{name:'白瓷土',offset:5}};
  const glazes={jade:'柳青釉',indigo:'靛蓝釉',honey:'蜜黄釉',plum:'梅紫釉',ash:'月白釉'};
  const inks={cream:'米白',cobalt:'青花',iron:'铁褐'},tools={dot:'点彩',line:'线笔',leaf:'叶印'};
  const bands=['足圈','下腹','腹心','肩部','口沿'],zones=['口沿下','器腹','近底足'];
  const clients={
    post:{who:'周伯',title:'邮路上的汤碗',form:'bowl',glaze:'jade',tool:'dot',zone:0,quote:'想要一只敞口的青碗。沿口点几颗雨珠，早班回来好喝汤。',reply:'今天送完最后一封信，我把热汤倒进新碗，坐下来慢慢喝完了。'},
    ferrier:{who:'桂姨',title:'渡船上的茶杯',form:'cup',glaze:'honey',tool:'line',zone:1,quote:'在蜜黄杯肚上留一道水纹吧，捧在手里就想起渡口。',reply:'船歇在老柳树下，我用新杯沏了第一泡春茶。下回过河来尝。'},
    florist:{who:'小林',title:'花铺的一枝春',form:'vase',glaze:'indigo',tool:'line',zone:2,quote:'细口插一枝就好。靛蓝瓶脚边，画一笔浅浅的山。',reply:'早上折下来的小苍兰，总算有了单独的位置。路过花铺可以从窗外看见。'},
    painter:{who:'沈青禾',title:'窗台种薄荷',form:'planter',glaze:'plum',tool:'dot',zone:1,quote:'想在窗边种薄荷。紫釉盆的肚子上，点几粒像种子的斑。',reply:'薄荷已经分株了。等它冒第三对叶子，我剪一枝送你养。'},
    child:{who:'圆圆',title:'给妈妈的蓝碗',form:'bowl',glaze:'indigo',tool:'line',zone:0,quote:'妈妈喜欢蓝色。我想要一只小一点的碗，口边有条小河。',reply:'妈妈说今天的面特别香。我答应从今天起，这只碗都归我来洗！'},
    musician:{who:'南音',title:'演出后的月白杯',form:'cup',glaze:'ash',tool:'dot',zone:2,quote:'杯底附近的一点颜色像休止符，排练回来喝茶刚好。',reply:'新杯放在琴谱旁。练到该歇一拍时，刚好端起来喝口水。'}
  };
  const upgrades={
    stamp:{name:'刻叶木印',cost:30,need:1,description:'在施釉台加一枚叶印。叶脉会留在成品上。'},
    vent:{name:'可调窑风门',cost:44,need:1,description:'三段窑火的合适区间向两边各放宽 5 格。'},
    shelf:{name:'沿窗长展架',cost:62,need:2,description:'作坊内的展位由两个扩成五个。'}
  };
  const phases=['温坯','融釉','收火'];
  const has=(m,k)=>typeof k==='string'&&Object.hasOwn(m,k);
  const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
  const nat=v=>Number.isSafeInteger(v)&&v>=0;
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const clone=v=>JSON.parse(JSON.stringify(v));
  const ok=(message,memory)=>({ok:true,message,memory}),no=message=>({ok:false,message});
  const cleanName=n=>typeof n==='string'?n.trim().replace(/\s+/gu,' '):'';
  const validName=n=>!!n&&Array.from(n).length<=16&&!/[\u0000-\u001f\u007f]/u.test(n);
  const defaultName=p=>glazes[p.glaze]+forms[p.form].name;
  const empty=()=>({open:false,serial:0,fired:0,income:0,sales:0,upgrades:[],draft:null,owned:[],rack:[],mounted:{bowl:null,cup:null,vase:null,planter:null},seals:{},receipts:[]});
  const capacity=a=>a.upgrades.includes('shelf')?5:2;
  const offers=a=>{const ids=Object.keys(clients),i=(a.fired*2)%ids.length;return ids.slice(i).concat(ids.slice(0,i)).slice(0,3)};
  const pieceById=(a,id)=>a?.owned.find(p=>p.id===id);
  const mounted=(a,form)=>a?pieceById(a,a.mounted[form])||null:null;
  const inStorage=(a,p)=>!!p&&!a.rack.includes(p.id)&&a.mounted[p.form]!==p.id;
  function guide(form,client){
    const f=forms[form],profile=f.guide.slice();let height=f.height;
    if(client==='child'){for(let i=1;i<profile.length;i++)profile[i]-=9;height-=4}
    if(client==='musician'){profile[2]+=6;profile[4]-=4;height+=8}
    return {profile,height};
  }
  function target(clay,phase,vent){
    const base=[[30,45],[69,83],[41,55]][phase],offset=clays[clay].offset,pad=vent?5:0;
    return [base[0]+offset-pad,base[1]+offset+pad];
  }
  function refined(profile,band,value,speed){
    const result=profile.slice(),change=value-profile[band];
    result[band]=value;
    for(const i of [band-1,band+1])if(i>=0&&i<5)result[i]=clamp(Math.round(result[i]+change*[0,0,.19,.38][speed]),0,100);
    return result;
  }
  const blankKiln=()=>({heat:12,air:50,readings:[],adjusted:false});
  function pieceFrom(raw){
    if(!raw||!int(raw.id,1,Number.MAX_SAFE_INTEGER)||!has(forms,raw.form)||!has(clays,raw.clay)||!has(glazes,raw.glaze)||
       !Array.isArray(raw.profile)||raw.profile.length!==5||!raw.profile.every(v=>int(v,0,100))||!int(raw.height,0,100))return null;
    const marks=Array.isArray(raw.marks)?raw.marks.filter(m=>m&&int(m.x,0,100)&&int(m.y,0,100)&&has(inks,m.ink)&&has(tools,m.tool)&&int(m.stroke,1,Number.MAX_SAFE_INTEGER))
      .slice(0,96).map(({x,y,ink,tool,stroke})=>({x,y,ink,tool,stroke})):[];
    const p={id:raw.id,form:raw.form,clay:raw.clay,glaze:raw.glaze,profile:raw.profile.slice(),height:raw.height,marks,firing:int(raw.firing,0,100)?raw.firing:0,name:''};
    const name=cleanName(raw.name);p.name=validName(name)?name:'';return p;
  }
  function restore(raw){
    const a=empty();if(raw?.open!==true)return a;a.open=true;
    for(const k of ['serial','fired','income','sales'])if(nat(raw[k]))a[k]=raw[k];
    if(Array.isArray(raw.upgrades))a.upgrades=[...new Set(raw.upgrades.filter(k=>has(upgrades,k)))];
    const seen=new Set();if(Array.isArray(raw.owned))for(const old of raw.owned){const p=pieceFrom(old);if(p&&!seen.has(p.id)){a.owned.push(p);seen.add(p.id);a.serial=Math.max(a.serial,p.id)}}
    for(const kind of Object.keys(forms)){
      const id=raw.mounted?.[kind];if(pieceById(a,id)?.form===kind)a.mounted[kind]=id;
    }
    if(Array.isArray(raw.rack))a.rack=[...new Set(raw.rack)].filter(id=>seen.has(id)&&!Object.values(a.mounted).includes(id)).slice(0,capacity(a));
    for(const id of Object.keys(clients)){
      const s=raw.seals?.[id],p=pieceFrom(s?.first);
      if(p&&p.form===clients[id].form&&nat(s.times)&&s.times>0)a.seals[id]={times:s.times,first:p};
    }
    if(Array.isArray(raw.receipts))a.receipts=raw.receipts.filter(r=>r&&int(r.id,1,a.serial)&&has(forms,r.form)&&validName(cleanName(r.name))&&
      nat(r.base)&&nat(r.bonus)&&(r.client===null||has(clients,r.client))).slice(0,12).map(r=>({id:r.id,form:r.form,name:cleanName(r.name),base:r.base,bonus:r.bonus,client:r.client}));
    const d=raw.draft,p=pieceFrom(d?.piece);
    if(!p||p.id!==a.serial||seen.has(p.id)||!['shape','glaze','kiln','ready'].includes(d.stage))return a;
    const client=has(clients,d.client)&&clients[d.client].form===p.form?d.client:null;
    const k=blankKiln(),old=d.kiln||{};
    if(int(old.heat,0,100))k.heat=old.heat;
    if(int(old.air,0,100))k.air=old.air;
    if(Array.isArray(old.readings))k.readings=old.readings.filter(r=>r&&int(r.heat,0,100)&&int(r.score,0,100)).slice(0,3).map(r=>({heat:r.heat,score:r.score}));
    k.adjusted=old.adjusted===true;
    const stage=d.stage==='kiln'&&k.readings.length===3?'ready':d.stage;
    a.draft={piece:p,client,stage,rev:nat(d.rev)?d.rev:0,speed:int(d.speed,1,3)?d.speed:2,worked:d.worked===true,kiln:k};return a;
  }
  function report(d){
    const p=d.piece,c=clients[d.client],t=guide(p.form,d.client);
    const gap=(p.profile.reduce((n,v,i)=>n+Math.abs(v-t.profile[i]),0)+Math.abs(p.height-t.height))/6;
    const fit=clamp(Math.round(100-gap*2.5),0,100);
    const pattern=!!c&&p.marks.some(m=>(m.tool===c.tool||m.tool==='leaf')&&Math.min(2,Math.floor(m.y*3/101))===c.zone);
    const base=market(p);
    const checks=c?[
      {label:'器形贴合',value:fit+'%',pay:Math.round(fit*.08)},
      {label:'订制釉色',value:p.glaze===c.glaze?'合意':'另一种釉',pay:p.glaze===c.glaze?6:0},
      {label:'纹样位置',value:pattern?'合意':'自由落笔',pay:pattern?5:0},
      {label:'窑火成色',value:p.firing+' 分',pay:Math.round(p.firing*.05)}
    ]:[];
    return {fit,pattern,base,checks,bonus:c?4+checks.reduce((n,q)=>n+q.pay,0):0};
  }
  const firingName=v=>v>=85?'润釉':v>=62?'柔光釉':'哑光釉';
  function releaseLocation(a,id){
    a.rack=a.rack.filter(n=>n!==id);
    for(const kind of Object.keys(forms))if(a.mounted[kind]===id)a.mounted[kind]=null;
  }
  function takePayment(s,p,base,bonus,client){
    const a=s.pottery;
    s.coins+=base+bonus;a.income+=base+bonus;a.sales++;
    a.receipts.unshift({id:p.id,form:p.form,name:p.name,base,bonus,client});a.receipts=a.receipts.slice(0,12);
  }
  function sellStored(s,p,bonus=0){
    const a=s.pottery,base=market(p);
    takePayment(s,p,base,bonus,null);a.owned=a.owned.filter(x=>x.id!==p.id);
    return base+bonus;
  }
  function act(s,q){
    const a=s.pottery,cmd=q?.cmd;
    if(cmd==='open'){
      if(a.open)return no('工坊已经开门了。');a.open=true;return ok('阿禾把陶轮让给你。挑张订货笺，或先做一件自己的器物。');
    }
    if(!a.open)return no('先到陶坊推开窑院的门。');
    if(cmd==='start'){
      if(a.draft||q.serial!==a.serial)return no('轮上已有作品，先看看眼前这一件。');
      if(q.client!==null&&!offers(a).includes(q.client))return no('请挑当前的一张订货笺。');
      const form=q.client?clients[q.client].form:q.form;
      if(!has(forms,form)||!has(clays,q.clay))return no('先挑器类和泥料。');
      const f=forms[form],piece={id:++a.serial,form,clay:q.clay,glaze:'jade',profile:f.blank.slice(),height:Math.max(12,f.height-9),marks:[],firing:0,name:''};
      a.draft={piece,client:q.client,stage:'shape',rev:0,speed:2,worked:false,kiln:blankKiln()};return ok('泥坯居中了。按住边缘拉宽收窄，也可以向上提口沿。');
    }
    if(cmd==='upgrade'){
      if(!has(upgrades,q.id)||a.upgrades.includes(q.id))return no('这件设备已经置办，或还没列进木作单。');
      const u=upgrades[q.id];if(s.coins<u.cost||a.fired<u.need)return no('需要 '+u.cost+' 枚并烧好 '+u.need+' 件作品。');
      s.coins-=u.cost;a.upgrades.push(q.id);return ok(u.name+'已经装好。');
    }
    if(['mount','rack','store','sellStored'].includes(cmd)){
      const p=pieceById(a,q.id);if(!p)return no('这件作品已经交付，或还没有收入库房。');
      if(s.ferry?.voyage?.pieceId===p.id)return no('这件作品正在船上，靠岸后由买家签收。');
      if(cmd==='rack'&&!a.rack.includes(p.id)&&a.rack.length>=capacity(a))return no('展位已满，先收回一件或加装长展架。');
      if(cmd==='sellStored'){
        if(!inStorage(a,p))return no('先把使用中的作品收回库房，再交给赶集人。');
        const base=sellStored(s,p);return ok('「'+p.name+'」在集市售出，入账 '+base+' 枚。');
      }
      releaseLocation(a,p.id);
      if(cmd==='mount')a.mounted[p.form]=p.id;
      if(cmd==='rack')a.rack.push(p.id);
      return ok('「'+p.name+'」已经'+(cmd==='mount'?'送到'+forms[p.form].home:cmd==='rack'?'摆上展架':'收回库房')+'。');
    }
    const d=a.draft;
    if(!d||q.id!==d.piece.id||q.rev!==d.rev)return no('作品已经有了新进度，请照现在的状态继续。');
    const p=d.piece;let message,memory;
    switch(cmd){
      case 'speed':
        if(d.stage!=='shape'||!int(q.value,1,3))return no('先回到陶轮。');
        d.speed=q.value;message='已换转速。';break;
      case 'shape':{
        if(d.stage!=='shape'||!int(q.band,0,4)||!int(q.value,0,100)||!int(q.height,0,100))return no('请在泥坯的五个部位内拉动。');
        const changed=p.profile[q.band]!==q.value||p.height!==q.height;
        p.profile=refined(p.profile,q.band,q.value,d.speed);p.height=q.height;d.worked=d.worked||changed;message=bands[q.band]+'已修好。';break;
      }
      case 'clay':
        if(d.stage!=='shape'||!has(clays,q.value))return no('定形前可以换泥。');
        p.clay=q.value;message='换成了'+clays[q.value].name+'。';break;
      case 'glazing':
        if(d.stage!=='shape'||!d.worked)return no('先提一次坯或修一处轮廓，再施釉。');
        d.stage='glaze';message='泥坯定形了。挑釉色，把纹样画到器身上。';break;
      case 'back':
        if(d.stage!=='glaze')return no('入窑前可以回陶轮再修一修。');
        d.stage='shape';message='回到陶轮，釉色与纹样都留着。';break;
      case 'color':
        if(d.stage!=='glaze'||!has(glazes,q.value))return no('请挑釉盘里的一种釉色。');
        p.glaze=q.value;message='已施'+glazes[q.value]+'。';break;
      case 'paint':{
        if(d.stage!=='glaze'||!has(inks,q.ink)||!has(tools,q.tool)||q.tool==='leaf'&&!a.upgrades.includes('stamp'))return no('先在施釉台挑能使用的笔和釉料。');
        if(!Array.isArray(q.points)||!q.points.length||q.points.length>96||q.points.some(m=>!m||!int(m.x,0,100)||!int(m.y,0,100)))return no('请把笔落在器身以内。');
        const room=96-p.marks.length;if(room<=0)return no('器身画满了，撤一笔还能再画。');
        const stroke=(p.marks.at(-1)?.stroke||0)+1;
        p.marks.push(...q.points.slice(0,room).map(m=>({x:m.x,y:m.y,ink:q.ink,tool:q.tool,stroke})));message='这一笔落好了。';break;
      }
      case 'undo':{
        if(d.stage!=='glaze'||!p.marks.length)return no('器身还没有纹样。');
        const last=p.marks.at(-1).stroke;p.marks=p.marks.filter(m=>m.stroke!==last);message='上一笔已洗去。';break;
      }
      case 'load':
        if(d.stage!=='glaze')return no('先把泥坯定形施釉。');
        d.stage='kiln';d.kiln=blankKiln();message='器物已经进窑，先把温坯段烧稳。';break;
      case 'air':
        if(d.stage!=='kiln'||!int(q.value,0,100))return no('烧窑时可以调进气口。');
        d.kiln.air=q.value;message='风口已调好。';break;
      case 'pump':case 'cool':{
        if(d.stage!=='kiln'||!int(q.value,1,100))return no('先把器物送入窑内。');
        const k=d.kiln,change=cmd==='pump'?Math.round((9+k.air*.23)*q.value/100):-Math.round((8+k.air*.17)*q.value/100);
        const next=clamp(k.heat+(change|| (cmd==='pump'?1:-1)),0,100);
        k.adjusted=k.adjusted||next!==k.heat;k.heat=next;message=cmd==='pump'?'风箱送进一口火。':'窑温落下来一些。';break;
      }
      case 'hold':{
        if(d.stage!=='kiln'||!d.kiln.adjusted)return no('先调一次窑温，再记下这一段火候。');
        const k=d.kiln,phase=k.readings.length,[low,high]=target(p.clay,phase,a.upgrades.includes('vent'));
        const score=clamp(100-3*Math.max(low-k.heat,k.heat-high,0),20,100);
        k.readings.push({heat:k.heat,score});k.adjusted=false;
        if(k.readings.length===3){
          p.firing=Math.round(k.readings.reduce((n,r)=>n+r.score,0)/3);p.name=defaultName(p);d.stage='ready';a.fired++;
          message=firingName(p.firing)+'出窑了，可以为它落款。';
          if(a.fired===1)memory={id:'pottery-first',title:'自己的第一窑',text:'推开窑门，你取出了第一件亲手拉坯、施釉和烧成的'+forms[p.form].name+'。'};
        }else message=phases[phase]+'火候记下了，现在到'+phases[phase+1]+'。';break;
      }
      case 'sign':{
        if(d.stage!=='ready')return no('出窑后可以落款。');
        const name=cleanName(q.name)||defaultName(p);if(!validName(name))return no('落款可写 1 至 16 个字。');
        p.name=name;message='落款已记好。';break;
      }
      case 'finish':{
        if(d.stage!=='ready'||!['keep','sell','deliver'].includes(q.route)||q.route==='deliver'&&!d.client)return no('先把这一窑烧好，再决定作品的去处。');
        const name=cleanName(q.name)||defaultName(p);if(!validName(name))return no('落款可写 1 至 16 个字。');
        p.name=name;
        if(q.route==='keep'){a.owned.push(clone(p));message='「'+name+'」已收入作品柜。'}
        else{
          const r=report(d),client=q.route==='deliver'?d.client:null,bonus=client?r.bonus+(a.seals[client]?3:0):0;
          takePayment(s,p,r.base,bonus,client);
          if(client){if(a.seals[client])a.seals[client].times++;else a.seals[client]={times:1,first:clone(p)}}
          message=(client?clients[client].who+'收下了':'集市售出')+'「'+name+'」，入账 '+(r.base+bonus)+' 枚。';
          if(client&&Object.keys(a.seals).length===6)memory={id:'pottery-six',title:'街坊的六张回笺',text:'六位订陶人都寄回了手写的收件笺，第一件订制器的模样也被留下了。'};
        }
        a.draft=null;return ok(message,memory);
      }
      default:return no('这项操作暂时用不了。');
    }
    d.rev++;return ok(message,memory);
  }
  function market(p){return forms[p.form].price+Math.round(p.firing/18)+(p.marks.length?2:0)}
  window.Pottery={forms,clays,glazes,inks,tools,bands,zones,clients,upgrades,phases,empty,restore,act,pieceFrom,capacity,offers,mounted,pieceById,inStorage,sellStored,guide,target,report,refined,defaultName,market,firingName};
})();
