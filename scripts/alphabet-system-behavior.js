(() => {
  'use strict';
  const story=document.querySelector('#type-story');
  if(!story)return;
  const canvas=story.querySelector('#construction-canvas');
  const sticky=story.querySelector('.story-sticky');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-width: 700px)');
  const motionToggle=story.querySelector('.story-motion-toggle');
  let motionOptIn=false;
  const motionEnabled=()=>!reduced.matches||motionOptIn;
  const forms=new Map(BUKMI_SYSTEM.forms.map(f=>[f.id,f]));
  const metrics=BUKMI_SYSTEM.metrics;
  const focusLetters=['А','Б','В','Г','Д','Ё'];
  const demonstrations=['А','Б','В','Ё'];
  const starts=[.14,.32,.50,.68];
  const explanations=[
    'Два изгиба разворачиваем навстречу друг другу. Мягкий штрих округляет верх, ровный соединяет нижнюю часть.',
    'Повторяем изгиб и меняем его масштаб. Слева ставим ровный штрих, справа — мягкий.',
    'Изгибы разворачиваем в две стороны. Мягкий штрих формирует левую часть, ровный — середину.',
    'Изгибы соединяем в силуэт. Мягкий штрих связывает части, а точку повторяем дважды.'
  ];
  const NS='http://www.w3.org/2000/svg';
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const ramp=(p,a,b)=>smooth((p-a)/(b-a));
  const mix=(a,b,t)=>a+(b-a)*t;
  const create=(tag,attrs,parent)=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e;};
  const copies=[...story.querySelectorAll('.story-copy-item')];
  const chapters=[...story.querySelectorAll('.story-chapters li')];
  const boundaries=[0,.12,.845,.875,.94,1];
  let letters=[],originals=[],callouts=[],gridLabels=[];
  let previous=-1,lastStage=-1,layout,grid=[];

  function pose(cx,cy,sx,sy,angle=0,mirror=1){return {cx,cy,sx,sy,angle,mirror};}
  function transformed(form,from,to,t){
    const [x0,y0,x1,y1]=form.bounds;
    return `translate(${mix(from.cx,to.cx,t)} ${mix(from.cy,to.cy,t)}) scale(${mix(from.sx,to.sx,t)} ${mix(from.sy,to.sy,t)}) rotate(${mix(from.angle,to.angle,t)}) scale(${mix(from.mirror,to.mirror,t)} 1) translate(${-(x0+x1)/2} ${-(y0+y1)/2})`;
  }
  function sourcePose(form,home){
    const [a,b,c,d]=form.bounds,s=Math.min(home.w/(c-a),home.h/(d-b));
    return pose(home.x,home.y,s,s);
  }
  function motherPose(source,p){
    const t=ramp(p,.025,.12),i=source.index;
    const destination=layout.mobile?[[75,130],[225,130],[375,130],[525,130]][i]:[[125,170],[300,170],[125,375],[300,375]][i];
    const scale=source.pose.sx*mix(1,layout.mobile?.55:.65,t);
    return pose(mix(source.home.x,destination[0],t),mix(source.home.y,destination[1],t),scale,scale);
  }
  function contourPath(rings){
    return rings.map(ring=>'M'+ring.map(([x,y])=>x.toFixed(3)+' '+y.toFixed(3)).join('L')+'Z').join('');
  }
  function paintFlight(flight,p,handoff){
    const t=clamp((p-flight.start)/flight.duration);
    const visible=ramp(t,0,.065)*(1-handoff);
    flight.path.setAttribute('opacity',visible*mix(1,flight.opacity,ramp(t,.70,.94)));
    flight.path.dataset.flightProgress=t.toFixed(4);
    if(visible<.0001)return;
    // Keep the donor figures large and visible. A single enlarged letter
    // receives their copies, so the origin and transformation stay readable.
    const position=[mix(flight.from[0],flight.to[0],ramp(t,0,.90)),mix(flight.from[1],flight.to[1],smooth(t))-Math.sin(Math.PI*t)*(layout.mobile?18:32)];
    const morph=ramp(t,.30,.90),rotation=flight.motion.angle*ramp(t,.15,.88);
    const size=mix(flight.sourceSize,flight.targetSize,morph),c=Math.cos(rotation),s=Math.sin(rotation);
    const project=([x,y])=>[position[0]+(x*c-y*s)*size,position[1]+(x*s+y*c)*size];
    const points=flight.sourcePoints.map((point,i)=>project([mix(point[0],flight.motion.points[i][0],morph),mix(point[1],flight.motion.points[i][1],morph)]));
    const holes=(flight.motion.holes||[]).map(hole=>{
      const grow=ramp(t,.82,.92);
      return hole.points.map(point=>project([mix(hole.anchor[0],point[0],grow),mix(hole.anchor[1],point[1],grow)]));
    });
    flight.geometry.setAttribute('d',contourPath([points,...holes]));
    const sharpen=ramp(t,.82,.94);flight.raw.setAttribute('opacity',1-sharpen);flight.masked.setAttribute('opacity',sharpen);
    flight.path.setAttribute('stroke-opacity',ramp(t,.76,.98)*.5);
  }
  function arrangeGrid(){
    const mobile=layout.mobile,cols=mobile?7:13,width=mobile?570:890;
    const gap=mobile?20:14,left=mobile?15:55,cap=mobile?56:50;
    const groups=[BUKMI_SYSTEM.glyphs.slice(0,33),BUKMI_SYSTEM.glyphs.slice(33)];
    const rows=groups.flatMap(group=>Array.from({length:Math.ceil(group.length/cols)},(_,row)=>group.slice(row*cols,(row+1)*cols)));
    const scale=Math.min(cap/metrics.bodyHeight,...rows.map(row=>(width-gap*(row.length-1))/row.reduce((sum,g)=>sum+g.bounds[2]-g.bounds[0],0)));
    grid=[];
    groups.forEach((group,alphabet)=>{
      for(let offset=0;offset<group.length;offset+=cols){
        const row=group.slice(offset,offset+cols),sum=row.reduce((total,g)=>total+(g.bounds[2]-g.bounds[0])*scale,0);
        const spacing=row.length===cols?(width-sum)/(row.length-1):gap;
        let cursor=left;
        const top=(alphabet===0?48:(mobile?489:348))+Math.floor(offset/cols)*(mobile?78:85);
        row.forEach(g=>{
          grid.push({x:cursor-g.bounds[0]*scale,y:top-metrics.bodyTop*scale,s:scale});
          cursor+=(g.bounds[2]-g.bounds[0])*scale+spacing;
        });
      }
    });
  }
  function gridPose(index){return grid[index];}
  function focusPose(char){
    const i=focusLetters.indexOf(char),mobile=layout.mobile,s=mobile?1:1.15;
    const cx=(mobile?[190,410]:[230,500,770])[i%(mobile?2:3)];
    const top=(mobile?[75,330,585]:[60,315])[Math.floor(i/(mobile?2:3))];
    return {x:cx-metrics.canvasWidth*s/2,y:top-metrics.bodyTop*s,s};
  }
  function assemblyPose(){
    const s=layout.mobile?2.15:2.05,cx=layout.mobile?300:725,top=layout.mobile?325:105;
    return {x:cx-metrics.canvasWidth*s/2,y:top-metrics.bodyTop*s,s};
  }
  function build(){
    previous=-1;lastStage=-1;letters=[];originals=[];callouts=[];gridLabels=[];
    layout={mobile:narrow.matches};arrangeGrid();
    canvas.replaceChildren();canvas.setAttribute('viewBox',layout.mobile?'0 0 600 800':'0 0 1000 540');
    const defs=create('defs',{},canvas);
    const scene=create('g',{},canvas),sources=new Map();
    const homes=layout.mobile?[
      {x:185,y:180,w:152,h:174},{x:415,y:180,w:132,h:132},
      {x:185,y:565,w:85,h:182},{x:415,y:565,w:85,h:182}
    ]:[
      {x:180,y:245,w:160,h:185},{x:395,y:245,w:140,h:140},
      {x:605,y:245,w:85,h:185},{x:820,y:245,w:85,h:185}
    ];
    BUKMI_SYSTEM.forms.forEach((form,i)=>{
      const home=homes[i],from=sourcePose(form,home);
      const path=create('path',{d:form.path,fill:form.color,transform:transformed(form,from,from,0)},scene);
      const source={path,form,home,pose:from,index:i,lastLaunch:0};
      path.dataset.sourceMother=form.id;sources.set(form.id,source);originals.push(source);
    });
    const glyphLayer=create('g',{},canvas);
    const flightLayer=create('g',{'data-flight-layer':'true','pointer-events':'none'},canvas);
    BUKMI_SYSTEM.glyphs.forEach((glyph,index)=>{
      const isFocus=focusLetters.includes(glyph.char),isDemo=demonstrations.includes(glyph.char);
      const joined=isFocus?focusPose(glyph.char):gridPose(index),start=isDemo?assemblyPose():joined,end=gridPose(index);
      const id=`scroll-g-${glyph.code}`;
      const clip=create('clipPath',{id},defs);create('path',{d:glyph.path},clip);
      const globalInk=create('clipPath',{id:`${id}-flight-ink`},defs);
      create('path',{d:glyph.path,transform:`translate(${start.x} ${start.y}) scale(${start.s})`},globalInk);
      const group=create('g',{'data-story-glyph':glyph.char},glyphLayer);
      const guide=create('path',{d:glyph.path,fill:glyph.baseInk||'#8c9daa',stroke:glyph.baseInk?'none':'#e8d9c2','stroke-width':.65,opacity:0},group);
      const draft=create('path',{d:glyph.path,fill:'none',stroke:'#e8d9c2','stroke-width':.55,'stroke-dasharray':'2 4',opacity:0},group);
      const pieces=create('g',{'clip-path':`url(#${id})`,'data-exact-construction':glyph.char},group);
      const nodes=isDemo?glyph.regions.map((region,j)=>{
        const form=forms.get(region.kind),source=sources.get(region.kind);
        const localId=`${id}-part-${j}`;
        const partClip=create('clipPath',{id:localId},defs);
        create('path',{d:region.path,'fill-rule':'evenodd'},partClip);
        const wrapper=create('g',{'clip-path':`url(#${localId})`},pieces);
        const shape=create('path',{d:region.path,fill:form.color,'fill-rule':'evenodd',opacity:0,stroke:glyph.baseInk&&region.kind==='curve'?'none':'#34453f','stroke-width':.35,'stroke-opacity':.5,'data-piece':region.kind},wrapper);
        const launch=starts[demonstrations.indexOf(glyph.char)]+j*.008,duration=.10;
        const landingClip=create('clipPath',{id:`${localId}-flight`},defs);
        create('path',{d:region.path,transform:`translate(${start.x} ${start.y}) scale(${start.s})`},landingClip);
        const flights=(region.motion||[]).map((motion,unit)=>{
          const first=launch+unit*.003,to=[start.x+motion.center[0]*start.s,start.y+motion.center[1]*start.s];
          const sourceAtLaunch=motherPose(source,first);
          const from=[sourceAtLaunch.cx,sourceAtLaunch.cy];
          const movingId=`${id}-flying-${j}-${unit}`,geometry=create('path',{id:movingId},defs);
          const path=create('g',{fill:form.color,'fill-rule':'evenodd',opacity:0,stroke:glyph.baseInk&&region.kind==='curve'?'none':'#34453f','stroke-width':.35*start.s,'stroke-opacity':0,'data-flight-source':form.id,'data-flight-letter':glyph.char},flightLayer);
          const raw=create('use',{href:`#${movingId}`},path);
          const clipped=create('g',{'clip-path':`url(#${id}-flight-ink)`},path);
          const masked=create('use',{href:`#${movingId}`,'clip-path':`url(#${localId}-flight)`,opacity:0},clipped);
          source.lastLaunch=Math.max(source.lastLaunch,first);
          return {path,geometry,raw,masked,motion,from,to,start:first,duration,opacity:region.opacity,
                  sourcePoints:form.motionPoints,sourceSize:form.motionSize*sourceAtLaunch.sx,targetSize:motion.size*start.s};
        });
        const landing=Math.max(launch+duration,...flights.map(f=>f.start+f.duration));
        return {shape,region,flights,launch,landing};
      }):[];
      const firstLaunch=isDemo?Math.min(...nodes.map(n=>n.launch)):0,lastLanding=isDemo?Math.max(...nodes.map(n=>n.landing)):0;
      const stock=create('g',{},group);
      glyph.regions.forEach(region=>create('path',{d:region.path,fill:forms.get(region.kind).color,opacity:region.opacity,stroke:glyph.baseInk&&region.kind==='curve'?'none':'#34453f','stroke-width':.35,'stroke-opacity':.5,'fill-rule':'evenodd'},stock));
      const outlines=create('g',{'clip-path':`url(#${id})`},group);
      glyph.regions.forEach(region=>create('path',{d:region.outlinePath||region.path,fill:'none',stroke:'#34453f','stroke-width':.4,'stroke-linejoin':'round'},outlines));
      const cut=create('path',{d:glyph.cuts,fill:'#f49bc4'},group);
      const edge=create('g',{'clip-path':`url(#${id})`},group);
      create('path',{d:glyph.cutEdge,fill:'#f4b4d2'},edge);
      const final=create('path',{d:glyph.path,fill:'#efb0ce',opacity:0},group);
      letters.push({glyph,index,isFocus,isDemo,start,joined,end,group,guide,draft,pieces,nodes,firstLaunch,lastLanding,stock,outlines,cut,edge,final,id});
    });
    const annotations=create('g',{},canvas);
    const words=layout.mobile?[
      ['ИЗГИБЫ',90,52],['СОЕДИНЕНИЯ',385,52],['ОПОРЫ',80,562]
    ]:[
      ['ИЗГИБЫ',127,44],['СОЕДИНЕНИЯ',665,44],['ОПОРЫ',135,294]
    ];
    words.forEach(([word,x,y])=>{const text=create('text',{x,y,class:'construction-callout'},annotations);text.textContent=word;callouts.push(text);});
    const cyr=create('text',{x:layout.mobile?19:62,y:layout.mobile?14:18},annotations);cyr.textContent='КИРИЛЛИЦА / 33';
    const lat=create('text',{x:layout.mobile?19:62,y:layout.mobile?459:324},annotations);lat.textContent='ЛАТИНИЦА / 26';
    gridLabels=[cyr,lat];
    render(true);
  }
  function render(force=false){
    if(!motionEnabled())return;
    const rect=story.getBoundingClientRect();
    const range=Math.max(1,story.offsetHeight-sticky.offsetHeight);
    const p=clamp(-rect.top/range);
    if(!force&&Math.abs(p-previous)<.00001)return;
    previous=p;story.dataset.progress=p.toFixed(5);
    const travel=ramp(p,.90,.96),finish=ramp(p,.993,1);
    originals.forEach(source=>{
      source.path.setAttribute('opacity',1-ramp(p,.82,.855));
      source.path.setAttribute('transform',transformed(source.form,motherPose(source,p),motherPose(source,p),0));
    });
    const details=ramp(p,.855,.87)*(1-ramp(p,.89,.92));
    callouts.forEach(node=>node.setAttribute('opacity',details));
    gridLabels.forEach(node=>node.setAttribute('opacity',ramp(p,.96,.985)));
    for(const letter of letters){
      const {isFocus,isDemo,start,joined,end,glyph,index}=letter;
      const current=isFocus&&p>=.845?joined:start;
      const x=mix(current.x,end.x,travel),y=mix(current.y,end.y,travel),s=mix(current.s,end.s,travel);
      letter.group.setAttribute('transform',`translate(${x} ${y}) scale(${s})`);
      if(isFocus){
        const settled=ramp(p,letter.lastLanding-.015,letter.lastLanding+.020);
        const overview=ramp(p,.845,.875);
        const demonstrate=isDemo?ramp(p,letter.firstLaunch-.015,letter.firstLaunch)*(1-ramp(p,Math.min(.825,letter.lastLanding+.020),Math.min(.845,letter.lastLanding+.045))):0;
        letter.group.setAttribute('opacity',p<.845?demonstrate:overview);
        letter.guide.setAttribute('opacity',settled*(1-finish)*(glyph.baseInk?1:.12));
        letter.draft.setAttribute('opacity',ramp(p,letter.firstLaunch+.012,letter.firstLaunch+.028)*(1-ramp(p,letter.lastLanding,letter.lastLanding+.05))*.12);
        letter.pieces.setAttribute('opacity',1-finish);
        let docked=0;
        for(const node of letter.nodes){
          const handoff=ramp(p,node.landing-.015,node.landing+.006);docked+=handoff;
          node.shape.setAttribute('opacity',node.region.opacity*handoff);
          node.shape.dataset.docked=handoff.toFixed(4);
          for(const flight of node.flights)paintFlight(flight,p,handoff);
        }
        letter.stock.setAttribute('opacity',isDemo?0:1-finish);
        letter.stock.setAttribute('clip-path',`url(#${letter.id})`);
        letter.outlines.setAttribute('opacity',(isDemo?docked/letter.nodes.length:1)*(1-finish)*.45);
        // The pink operands show material removed at the cut stage, then disappear.
        // Their geometry stays within the convex envelope of the original glyph.
        letter.cut.setAttribute('opacity',ramp(p,.875,.89)*(1-ramp(p,.90,.93)));
        letter.edge.setAttribute('opacity',ramp(p,.89,.93)*(1-finish)*.9);
        letter.final.setAttribute('opacity',finish);
      }else{
        // The rest of the system builds in place, row by row. Keeping these
        // smaller copies local leaves the six large examples readable.
        const delay=(index%13)*.0015+Math.floor(index/13)*.004;
        const appear=ramp(p,.96+delay*.35,.98+delay*.35);
        letter.group.setAttribute('opacity',appear);
        letter.guide.setAttribute('opacity',(1-finish)*(glyph.baseInk?1:.12));
        letter.draft.setAttribute('opacity',0);
        letter.pieces.setAttribute('opacity',0);
        letter.stock.setAttribute('clip-path',`url(#${letter.id})`);
        letter.stock.setAttribute('opacity',1-finish);
        letter.outlines.setAttribute('opacity',(1-finish)*.35);
        letter.stock.setAttribute('transform',`translate(0 ${12*(1-appear)})`);
        letter.cut.setAttribute('opacity',0);
        letter.edge.setAttribute('opacity',appear*(1-finish)*.8);
        letter.final.setAttribute('opacity',finish);
      }
    }
    let active=0;for(let i=1;i<starts.length;i++)if(p>=starts[i]-.015)active=i;
    story.dataset.demonstration=demonstrations[active];
    copies[1].querySelector('h3').textContent='Из фигур — буква '+demonstrations[active];
    copies[1].querySelector('p').textContent=explanations[active];
    let stage=0;for(let i=1;i<5;i++)if(p>=boundaries[i])stage=i;
    copies.forEach((copy,i)=>{
      const incoming=i===0?1:ramp(p,boundaries[i],boundaries[i]+.012);
      const outgoing=i===4?0:ramp(p,boundaries[i+1]-.012,boundaries[i+1]);
      const opacity=incoming*(1-outgoing);
      copy.style.opacity=opacity;copy.style.transform=`translateY(${(1-incoming)*12-outgoing*12}px)`;
      copy.setAttribute('aria-hidden',String(i!==stage));
    });
    story.querySelector('.story-meter-fill').style.transform=`scaleX(${p})`;
    if(stage!==lastStage){
      lastStage=stage;story.dataset.stage=String(stage);
      story.querySelector('#story-counter').textContent=`0${stage+1} / 05`;
      chapters.forEach((chapter,i)=>{chapter.classList.toggle('is-current',i===stage);if(i===stage)chapter.setAttribute('aria-current','step');else chapter.removeAttribute('aria-current');});
    }
    story.querySelector('#story-scroll-label').textContent=p>.99?'ДАЛЬШЕ — РАЗРАБОТКА':p>=.12&&p<.845?'СОБИРАЕМ '+demonstrations[active]+' — ЛИСТАЙ НИЖЕ':'ЛИСТАЙ НИЖЕ';
  }
  // Scroll events are already coalesced by the browser. Render immediately so
  // embedded WebKit views cannot leave the scene waiting for a suspended RAF.
  function schedule(){render();}
  function mode(){
    story.classList.toggle('is-static',!motionEnabled());
    story.classList.toggle('story-ready',motionEnabled());
    story.classList.toggle('motion-enabled',motionOptIn);
    motionToggle.hidden=motionEnabled();
    if(motionEnabled())build();
    else{copies.forEach((copy,i)=>{copy.style.opacity=i===0?1:0;copy.style.transform='none';copy.setAttribute('aria-hidden',String(i!==0));});}
  }
  // Native sticky positioning and passive scroll listeners keep touch, mouse,
  // keyboard and backwards scrolling on the same continuous timeline.
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',()=>{if(motionEnabled()){if(layout.mobile!==narrow.matches)build();else render(true);}},{passive:true});
  addEventListener('pageshow',schedule);
  motionToggle.addEventListener('click',()=>{motionOptIn=true;mode();story.scrollIntoView({behavior:'instant',block:'start'});});
  reduced.addEventListener('change',mode);
  mode();
  if(document.fonts)document.fonts.ready.then(schedule);
})();
