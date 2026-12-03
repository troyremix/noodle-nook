(() => {
  'use strict';

  const samples={
    bowl:{profile:[19,43,63,81,89],height:29,tilt:.23},
    cup:{profile:[18,30,37,41,43],height:53,tilt:.215},
    vase:{profile:[17,58,67,22,26],height:86,tilt:.19},
    planter:{profile:[28,43,55,65,69],height:44,tilt:.19}
  };
  // Each ramp goes from the dark silhouette to the reflected window light.
  const clays={
    buff:['#584037','#795242','#93654f','#a87959','#be8d68','#d3a67e','#e5be94','#efd1a6'],
    red:['#513831','#713f37','#915544','#a56550','#b87758','#d18f6c','#e8ae80','#edc294'],
    white:['#59564e','#747266','#898879','#9f9d8b','#b9b59f','#cfccb4','#e0dbc4','#ece6ce']
  };
  const glazes={
    jade:['#234546','#385e59','#4f7e72','#6b9a87','#8ab59b','#accdb0','#ccdfbd','#edf1cc'],
    indigo:['#293748','#354d68','#41678a','#527fa1','#739ab4','#98b5c3','#bdcfd1','#e4e9dc'],
    honey:['#633d32','#82503d','#a66b43','#bf8449','#d8a458','#e7bf75','#f0d89a','#fff0bd'],
    plum:['#47313e','#643e50','#81465c','#9a586b','#b2747d','#c99694','#deb5a6','#f6d8bb'],
    ash:['#4c534d','#666e62','#7b897a','#99a28a','#bcbea1','#d6cfae','#e6dfbe','#faf0cd']
  };
  const pigments={
    cream:{line:'#fff0bf',shade:'#bcab80',light:'#fff6d8'},
    cobalt:{line:'#315782',shade:'#28435e',light:'#6383a0'},
    iron:{line:'#a4563e',shade:'#774339',light:'#c57e56'}
  };
  const clamp=(n,low,high)=>Math.max(low,Math.min(high,n));
  const number=(value,fallback)=>Number.isFinite(value)?value:fallback;
  const pick=(map,key,fallback)=>Object.hasOwn(map,key)?map[key]:map[fallback];

  function blend(a,b,fraction){
    let color='#';
    for(const i of [1,3,5]){
      const x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);
      color+=Math.round(x+(y-x)*fraction).toString(16).padStart(2,'0');
    }
    return color;
  }
  function glazeColors(id){
    const a=pick(glazes,id,'jade');
    return {body:a[4],shade:a[3],low:a[2],edge:a[0],rim:a[2],well:a[6]};
  }

  function geometry(piece={},opts={}){
    const sample=pick(samples,piece.form,'bowl');
    const cx=number(opts.x,252),base=number(opts.base,193),scale=Math.max(.01,number(opts.scale,1));
    const height=(51+.92*clamp(number(piece.height,sample.height),0,100))*scale,top=base-height;
    const radii=sample.profile.map((v,i)=>(17+.87*clamp(number(piece.profile?.[i],v),0,100))*scale);
    const ys=radii.map((_,i)=>base-height*i/4),changes=radii.slice(1).map((r,i)=>r-radii[i]);
    // Monotone tangents pass through every handle without bulging outside its neighbours.
    const tangents=radii.map((_,i)=>{
      if(i===0)return changes[0];
      if(i===4)return changes[3];
      const a=changes[i-1],b=changes[i];
      return a*b<=0?0:2*a*b/(a+b);
    });
    const widest=Math.max(...radii),lipRX=radii[4];
    const lipRY=Math.max(3.2*scale,lipRX*clamp(number(opts.lipRatio,sample.tilt),.10,.47));
    const lipWidth=Math.min(lipRX*.16,scale*(piece.form==='planter'?5.2:piece.form==='vase'?3.4:3));
    const footRY=Math.min(4.2*scale,Math.max(1.4*scale,radii[0]*.088));
    return {cx,base,top,scale,height,ys,radii,tangents,left:cx-widest,right:cx+widest,
      lipY:top,lipRX,lipRY,wellY:top-.25*scale,wellRX:lipRX-lipWidth,wellRY:Math.max(.85*scale,lipRY-lipWidth*.74),footRY};
  }
  function radiusAt(shape,y){
    const z=clamp((shape.base-y)*4/shape.height,0,4),i=Math.min(3,Math.floor(z));
    const t=z-i,t2=t*t,t3=t2*t;
    return (2*t3-3*t2+1)*shape.radii[i]+(t3-2*t2+t)*shape.tangents[i]+
      (-2*t3+3*t2)*shape.radii[i+1]+(t3-t2)*shape.tangents[i+1];
  }
  function surfacePoint(s,u,v){
    const y=s.top+v*s.height;
    return [s.cx+radiusAt(s,y)*u,y];
  }

  // All strokes are integer scanlines. A clipped brush keeps stamps on the clay at
  // extreme neck widths and avoids antialias seams when the wheel is enlarged.
  function brushes(g,shape=null){
    const bounds=[];
    const first=shape?Math.round(shape.top):0;
    const last=shape?Math.round(shape.base):0;
    if(shape)for(let y=first;y<=last;y++){
      const radius=radiusAt(shape,y);
      bounds.push([Math.round(shape.cx-radius),Math.round(shape.cx+radius)]);
    }
    function span(left,right,y,color){
      y=Math.round(y);left=Math.round(left);right=Math.round(right);
      if(shape){
        if(y<first||y>last)return;
        const limits=bounds[y-first];
        left=Math.max(left,limits[0]);right=Math.min(right,limits[1]);
      }
      if(left>right)return;
      g.fillStyle=color;g.fillRect(left,y,right-left+1,1);
    }
    function line(x,y,X,Y,size,color){
      const steps=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
      const width=Math.max(1,Math.round(size)),offset=Math.floor(width/2);
      for(let i=0;i<=steps;i++){
        const left=Math.round(x+(X-x)*i/steps)-offset,top=Math.round(y+(Y-y)*i/steps)-offset;
        for(let j=0;j<width;j++)span(left,left+width-1,top+j,color);
      }
    }
    function oval(x,y,rx,ry,color){
      if(rx<=0||ry<=0)return;
      if(ry<.7){span(x-rx,x+rx,y,color);return}
      for(let row=Math.ceil(y-ry);row<=Math.floor(y+ry);row++){
        const v=(row-y)/ry,w=rx*Math.sqrt(Math.max(0,1-v*v));
        span(x-w,x+w,row,color);
      }
    }
    function polygon(points,color){
      const low=Math.min(...points.map(p=>p[1])),high=Math.max(...points.map(p=>p[1]));
      if(high-low<1){span(Math.min(...points.map(p=>p[0])),Math.max(...points.map(p=>p[0])),low,color);return}
      for(let y=Math.ceil(low);y<high;y++){
        const intersections=[];
        for(let i=0;i<points.length;i++){
          const [x1,y1]=points[i],[x2,y2]=points[(i+1)%points.length];
          if((y1>y+.5)!==(y2>y+.5))intersections.push(x1+(x2-x1)*(y+.5-y1)/(y2-y1));
        }
        intersections.sort((a,b)=>a-b);
        for(let i=0;i+1<intersections.length;i+=2)span(intersections[i],intersections[i+1],y,color);
      }
    }
    return {span,line,oval,polygon};
  }
  function arc(b,x,y,rx,ry,start,end,size,color){
    let X=x+rx*Math.cos(start),Y=y+ry*Math.sin(start);
    const steps=Math.max(3,Math.ceil(Math.abs(end-start)*Math.max(rx,ry)/3));
    for(let i=1;i<=steps;i++){
      const angle=start+(end-start)*i/steps,nx=x+rx*Math.cos(angle),ny=y+ry*Math.sin(angle);
      b.line(X,Y,nx,ny,size,color);X=nx;Y=ny;
    }
  }
  function stroke(b,s,points,width,color){
    let prior;
    for(const [u,v] of points){
      const p=surfacePoint(s,u,v);
      if(prior)b.line(prior[0],prior[1],p[0],p[1],width*s.scale,color);
      prior=p;
    }
  }
  function turningRing(b,s,v,from,to,sag,size,color){
    const points=[];
    const steps=Math.max(4,Math.ceil(Math.abs(to-from)*8));
    for(let i=0;i<=steps;i++){
      const u=from+(to-from)*i/steps;
      points.push([u,v+sag*(1-u*u)]);
    }
    stroke(b,s,points,size,color);
  }

  function material(piece,opts){
    const clay=pick(clays,piece.clay,'buff'),glaze=pick(glazes,piece.glaze,'jade');
    const fired=opts.fired===true||opts.stage==='ready',coated=fired||opts.stage==='glaze'||opts.stage==='kiln';
    const quality=clamp(number(piece.firing,80),0,100);
    let ramp=clay;
    if(coated){
      if(fired){
        const smoke=(100-quality)/500;
        ramp=smoke?glaze.map((c,i)=>blend(c,clay[Math.max(0,i-2)],smoke)):glaze;
      }else ramp=glaze.map((c,i)=>blend(c,clay[Math.min(7,i+1)],.40));
    }
    return {clay,ramp,coated,fired,quality};
  }
  const highlights=[
    [-.96,3],[-.90,4],[-.82,5],[-.75,6],[-.67,7],[-.59,8],[-.53,9],[-.47,10],[-.39,11],
    [-.29,12],[-.18,11],[-.06,10],[.12,9],[.42,8],[.54,7],[.66,6],[.76,5],[.86,4],[.93,3],[.978,2]
  ];
  function surfaceTones(ramp){
    const half=[];
    for(let i=0;i<ramp.length;i++){
      half.push(ramp[i]);
      if(i+1<ramp.length)half.push(blend(ramp[i],ramp[i+1],.5));
    }
    return [0,.13,.28,.47].map(strength=>strength?half.map((c,i)=>blend(c,half[Math.max(0,i-3)],strength)):half);
  }

  function body(g,s,mat,turn){
    const a=mat.ramp,b=brushes(g),wobble=Math.sin(turn*Math.PI*2)*.033;
    const tones=surfaceTones(a),footTones=mat.coated?surfaceTones(mat.clay):tones;
    b.oval(s.cx,s.base-.1*s.scale,s.radii[0],s.footRY,mat.clay[1]);
    b.oval(s.cx-.45*s.scale,s.base-.65*s.scale,s.radii[0]-.85*s.scale,s.footRY*.82,mat.clay[3]);
    const first=Math.round(s.top),last=Math.round(s.base);
    for(let row=first;row<=last;row++){
      const v=clamp((row-s.top)/s.height,0,1),r=radiusAt(s,row);
      const slope=(radiusAt(s,row+1)-radiusAt(s,row-1))*.5;
      const variation=clamp(slope*.11,-.16,.16)+Math.sin(v*6.1)*.066+wobble;
      const foot=v>1-Math.min(.052,3*s.scale/s.height);
      const shadow=clamp(Math.floor(v*v*3.9-clamp(slope,-1,1)*.42),0,3);
      const color=(foot?footTones:tones)[shadow];
      const dark=Math.round(s.cx-r),end=Math.round(s.cx+r),outline=Math.max(1,Math.round(1.25*s.scale));
      let left=dark;
      const to=(right,ink)=>{
        right=Math.min(end+1,Math.max(left,Math.round(right)));
        if(right>left){g.fillStyle=ink;g.fillRect(left,row,right-left,1);left=right}
      };
      to(dark+outline,a[0]);
      for(const [u,index] of highlights)to(s.cx+(u+variation*(1-Math.abs(u)))*r,color[index]);
      to(end+1-outline,color[4]);to(end+1,a[0]);
    }
  }
  function skin(b,s,piece,mat,turn){
    const a=mat.ramp,scale=s.scale;
    if(!mat.coated){
      // Thrown ridges cross the front in shallow arcs, with the strongest ridges on damp clay.
      const levels=[.12,.21,.31,.43,.49,.62,.74,.85];
      levels.forEach((v,i)=>{
        const drift=Math.sin(turn*2*Math.PI+i)*.09;
        const lo=i%3===0?-.96:i%3===1?-.68:-.26,hi=i%2?.77:.91;
        turningRing(b,s,v,lo+drift,hi,.051,1,a[2]+'70');
        turningRing(b,s,v+.011,lo+drift,Math.min(hi,.42),.049,1,a[7]+'68');
      });
      stroke(b,s,[[-.64,.24],[-.59,.28],[-.51,.30]],1.3,a[7]+'b0');
    }else{
      // The glaze gathers in the lower wall; the foot remains exposed clay.
      turningRing(b,s,.910,-.94,.95,.034,1.5,a[1]+'90');
      turningRing(b,s,.933,-.80,.64,.030,1,a[6]+'8a');
      if(mat.fired){
        const du=Math.sin(turn*Math.PI*2)*.028;
        const strip=(u,v)=>[u+du,v];
        const shine=mat.quality<45?a[6]:a[7];
        stroke(b,s,[strip(-.49,.20),strip(-.51,.26),strip(-.54,.34)],2.4,shine);
        stroke(b,s,[strip(-.55,.37),strip(-.56,.43),strip(-.55,.48)],2.1,shine+'eb');
        stroke(b,s,[strip(-.39,.23),strip(-.41,.27),strip(-.42,.32)],1.1,a[7]+'e0');
        stroke(b,s,[strip(-.43,.37),strip(-.46,.44)],1,a[7]+'ca');
        stroke(b,s,[[.83,.38],[.84,.45],[.83,.55],[.81,.60]],1.4,a[5]+'aa');
        if(mat.quality>=70){
          const [X,Y]=surfacePoint(s,-.49+du,.18);b.oval(X,Y,1.6*scale,1.1*scale,a[7]);
          stroke(b,s,[[-.60+du,.61],[-.55+du,.66],[-.51+du,.68]],1.1,a[7]+'bd');
        }
      }else{
        turningRing(b,s,.47,-.82,.06,.047,1,a[6]+'79');
        turningRing(b,s,.65,-.18,.82,.041,1,a[2]+'5e');
      }
    }
    const grain=piece.glaze==='ash'&&mat.fired?38:mat.coated?16:26;
    for(let i=0;i<grain;i++){
      const u=-.85+((i*47+17)%89)/89*1.7,v=.15+((i*67+11)%83)/83*.72;
      const [x,y]=surfacePoint(s,u,v),wide=i%6===0?1.2*scale:.46*scale;
      b.span(x-wide,x+wide,y,a[i%4?2:7]+(mat.coated?'70':'83'));
    }
    if(mat.fired&&piece.glaze==='jade'){
      // Fine, quiet celadon crazing gathers near the rounded shoulder.
      stroke(b,s,[[.28,.33],[.31,.37],[.28,.42],[.30,.47]],.7,a[2]+'59');
      stroke(b,s,[[.31,.37],[.39,.36],[.44,.33]],.7,a[3]+'76');
      stroke(b,s,[[-.11,.73],[-.07,.76],[-.09,.79]],.7,a[2]+'58');
      stroke(b,s,[[.53,.69],[.58,.66],[.64,.67],[.68,.63]],.7,a[2]+'66');
      stroke(b,s,[[.58,.66],[.58,.61],[.63,.57]],.7,a[3]+'72');
    }
    if(mat.fired&&piece.glaze==='indigo'){
      turningRing(b,s,.72,-.89,-.37,.043,1.5,a[5]+'79');
      turningRing(b,s,.737,-.75,-.48,.040,1,a[6]+'79');
      stroke(b,s,[[.46,.17],[.55,.20],[.63,.20],[.70,.24]],1.3,a[5]+'61');
    }
    if(mat.fired&&(piece.glaze==='honey'||piece.glaze==='plum')){
      for(const [u,v,width] of [[.56,.36,1.7],[-.78,.29,1],[-.10,.52,1.4]]){
        stroke(b,s,[[u-.02,v-.13],[u,v-.06],[u,v]],width,a[2]+'7d');
        const [x,y]=surfacePoint(s,u,v);b.oval(x,y,width*scale,1.6*scale,a[2]+'7d');
      }
    }
    if(piece.form==='planter'){
      turningRing(b,s,.065,-.97,.97,.075,2,a[1]+'a0');
      turningRing(b,s,.060,-.88,.75,.072,1,a[6]+'bc');
    }
  }
  function mouth(g,s,piece,mat){
    const b=brushes(g),a=mat.ramp,{cx:x,lipY:y,lipRX:rx,lipRY:ry,scale}=s;
    const clipped=brushes(g,s);
    clipped.oval(x,y+1.65*scale,rx,ry+scale,mat.coated?a[1]:a[2]);
    b.oval(x,y,rx,ry,a[0]);
    b.oval(x,y-.25*scale,rx-scale,Math.max(.7*scale,ry-.9*scale),a[5]);
    const iy=s.wellY,iw=s.wellRX,ih=s.wellRY,deep=piece.form==='vase';
    b.oval(x,iy,iw,ih,a[1]);
    b.oval(x+.30*scale,iy+.68*scale,iw-1.2*scale,Math.max(.6*scale,ih-1.15*scale),a[2]);
    b.oval(x+scale,iy+ih*.16,iw*.89,ih*.72,deep?a[1]:a[3]);
    b.oval(x+iw*.055,iy+ih*.24,iw*.69,ih*.48,deep?a[0]:a[4]);
    if(!deep){
      arc(b,x+iw*.025,iy+ih*.18,iw*.70,ih*.56,.28,2.57,scale,a[5]);
      arc(b,x,iy,iw*.90,ih*.81,-1.00,.27,scale,a[5]+'aa');
      arc(b,x-iw*.018,iy+ih*.02,iw*.92,ih*.83,-2.95,-2.53,scale,a[1]+'91');
      if(!mat.coated){
        let last=[x+iw*.07,iy+ih*.24];
        for(let i=1;i<=36;i++){
          const t=i/36,angle=t*Math.PI*2.7;
          const pt=[x+Math.cos(angle)*iw*(.07+t*.55),iy+ih*.24+Math.sin(angle)*ih*(.02+t*.39)];
          b.line(last[0],last[1],pt[0],pt[1],scale*.8,a[2]+'6e');last=pt;
        }
      }
      if(piece.form==='planter'){b.oval(x+iw*.10,iy+ih*.28,2.5*scale,1.1*scale,a[1])}
    }
    arc(b,x,y,rx-1.7*scale,Math.max(scale,ry-1.25*scale),3.27,5.02,1.15*scale,a[7]);
    arc(b,x,y,rx-2*scale,Math.max(scale,ry-1.1*scale),.57,2.37,scale,a[6]);
    if(mat.fired)arc(b,x,y,rx-2.4*scale,Math.max(scale,ry-1.6*scale),4.14,4.72,1.1*scale,a[7]);
  }

  function marks(b,s,list){
    if(!Array.isArray(list))return;
    let previous=null;
    for(const mark of list){
      if(!mark||!Number.isFinite(mark.x)||!Number.isFinite(mark.y)){previous=null;continue}
      const u=clamp(mark.x,0,100)/50-1,v=clamp(mark.y,0,100)/100;
      const [x,y]=surfacePoint(s,u,v),vertical=s.scale,horizontal=vertical*(1-.30*Math.abs(u));
      const ink=pick(pigments,mark.ink,'cobalt'),tool=mark.tool;
      if(tool==='leaf'){
        const pts=coords=>coords.map(([dx,dy])=>[x+dx*horizontal,y+dy*vertical]);
        b.polygon(pts([[-1.7,1.2],[-4.4,-1.3],[-6.2,-6.0],[-3.0,-4.8],[-1.0,-2.0]]),ink.shade);
        b.polygon(pts([[-.8,.2],[.8,-3.5],[4.0,-5.7],[8.0,-6.9],[6.0,-3.1],[2.7,-.6]]),ink.line);
        b.polygon(pts([[-2.4,3.4],[.8,1.4],[3.7,1.8],[1.8,3.5],[-1.2,4.3]]),ink.line);
        b.line(x-3.8*horizontal,y+6.2*vertical,x+4.8*horizontal,y-4.3*vertical,vertical,ink.line);
        b.line(x+.7*horizontal,y-.8*vertical,x+5.8*horizontal,y-5.1*vertical,vertical*.66,ink.light);
      }else if(tool==='line'){
        const same=previous&&mark.stroke!=null&&mark.stroke===previous.stroke&&mark.ink===previous.ink;
        if(same){
          const steps=Math.max(1,Math.ceil(Math.abs(v-previous.v)*18));
          let last=surfacePoint(s,previous.u,previous.v);
          for(let i=1;i<=steps;i++){
            const p=surfacePoint(s,previous.u+(u-previous.u)*i/steps,previous.v+(v-previous.v)*i/steps);
            b.line(last[0],last[1],p[0],p[1],2*vertical,ink.line);last=p;
          }
        }else if(mark.stroke!=null)b.oval(x,y,1.1*horizontal,1.1*vertical,ink.line);
        else b.line(x-3.5*horizontal,y+vertical,x+3.5*horizontal,y-vertical,1.8*vertical,ink.line);
      }else{
        b.oval(x,y,3*horizontal,2.7*vertical,ink.shade);
        b.oval(x-.35*horizontal,y-.38*vertical,2.35*horizontal,2.05*vertical,ink.line);
        b.span(x-.95*horizontal,x-.3*horizontal,y-.8*vertical,ink.light);
      }
      previous=tool==='line'?{u,v,stroke:mark.stroke,ink:mark.ink}:null;
    }
  }

  function draw(ctx,piece={},opts={}){
    if(!ctx||!piece)return;
    const s=geometry(piece,opts),mat=material(piece,opts),turn=number(opts.turn,0);
    ctx.save();ctx.imageSmoothingEnabled=false;
    body(ctx,s,mat,turn);
    const face=brushes(ctx,s);
    skin(face,s,piece,mat,turn);
    mouth(ctx,s,piece,mat);
    if(mat.coated)marks(face,s,piece.marks);
    ctx.restore();
  }
  function thumb(canvas,piece={},opts={}){
    if(!canvas||!piece)return;
    const width=176,height=128;
    if(canvas.width!==width)canvas.width=width;
    if(canvas.height!==height)canvas.height=height;
    const g=canvas.getContext('2d');
    if(!g)return;
    const ref=geometry(piece,{lipRatio:opts.lipRatio});
    const scale=Math.min(1.40,(width-18)/(ref.right-ref.left),(height-15)/(ref.height+ref.lipRY+ref.footRY));
    const base=height/2+(ref.height+ref.lipRY-ref.footRY)*scale/2;
    g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,width,height);
    const fired=opts.fired??(opts.stage===undefined||opts.stage==='ready');
    brushes(g).oval(width/2+2,base+ref.footRY*scale,Math.max(8,ref.radii[0]*scale*1.14),Math.max(2,ref.footRY*scale),'#644a3652');
    draw(g,piece,{...opts,x:width/2,base,scale,fired});
    g.restore();
  }
  window.ClayArt={geometry,radiusAt,draw,thumb,glazeColors};
})();
