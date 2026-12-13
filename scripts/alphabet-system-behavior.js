(() => {
  'use strict';
  const story=document.querySelector('#type-story');
  if(!story)return;
  const canvas=story.querySelector('#construction-canvas');
  const sticky=story.querySelector('.story-sticky');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-width: 700px)');
  const forms=new Map(BUKMI_SYSTEM.forms.map(f=>[f.id,f]));
  const focusLetters=['А','Б','В','Г','Д','Ё'];
  const NS='http://www.w3.org/2000/svg';
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const ramp=(p,a,b)=>smooth((p-a)/(b-a));
  const mix=(a,b,t)=>a+(b-a)*t;
  const create=(tag,attrs,parent)=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e;};
  const copies=[...story.querySelectorAll('.story-copy-item')];
  const chapters=[...story.querySelectorAll('.story-chapters li')];
  const boundaries=[0,.12,.40,.56,.74,1];
  let letters=[],originals=[],labels=[],callouts=[],gridLabels=[];
  let pending=0,previous=-1,lastStage=-1,layout;

  function pose(cx,cy,sx,sy,angle=0,mirror=1){return {cx,cy,sx,sy,angle,mirror};}
  function transformed(form,from,to,t){
    const [x0,y0,x1,y1]=form.bounds;
    return `translate(${mix(from.cx,to.cx,t)} ${mix(from.cy,to.cy,t)}) scale(${mix(from.sx,to.sx,t)} ${mix(from.sy,to.sy,t)}) rotate(${mix(from.angle,to.angle,t)}) scale(${mix(from.mirror,to.mirror,t)} 1) translate(${-(x0+x1)/2} ${-(y0+y1)/2})`;
  }
  function sourcePose(form,home){
    const [a,b,c,d]=form.bounds,s=Math.min(home.w/(c-a),home.h/(d-b));
    return pose(home.x,home.y,s,s);
  }
  function destination(form,region){
    const [a,b,c,d]=form.bounds,[x0,y0,x1,y1]=region.bounds;
    const supplied=region.angle||0;
    const angle=!supplied&&['straight','organic'].includes(form.id)&&(x1-x0)>(y1-y0)*1.3?90:supplied,rad=angle*Math.PI/180;
    const w=Math.abs((c-a)*Math.cos(rad))+Math.abs((d-b)*Math.sin(rad));
    const h=Math.abs((c-a)*Math.sin(rad))+Math.abs((d-b)*Math.cos(rad));
    return pose((x0+x1)/2,(y0+y1)/2,(x1-x0)/w,(y1-y0)/h,angle,region.mirror?-1:1);
  }
  function gridPose(index){
    const mobile=layout.mobile,isCyr=index<33,i=isCyr?index:index-33;
    const cols=mobile?7:13,cell=mobile?570/7:890/13,s=mobile?.34:.315;
    const x=(mobile?15:55)+(i%cols)*cell+(cell-200*s)/2;
    const y=(isCyr?(mobile?25:32):(mobile?380:338))+Math.floor(i/cols)*(mobile?64:85);
    return {x,y,s};
  }
  function focusPose(char){
    const i=focusLetters.indexOf(char),mobile=layout.mobile;
    if(mobile)return {x:[190,410][i%2]-91,y:[106,326,546][Math.floor(i/2)]-100,s:.91};
    return {x:[230,500,770][i%3]-102,y:[142,398][Math.floor(i/3)]-112,s:1.02};
  }
  function build(){
    previous=-1;lastStage=-1;letters=[];originals=[];labels=[];callouts=[];gridLabels=[];
    layout={mobile:narrow.matches};
    canvas.replaceChildren();canvas.setAttribute('viewBox',layout.mobile?'0 0 600 660':'0 0 1000 540');
    const defs=create('defs',{},canvas);
    const scene=create('g',{},canvas);
    const homes=layout.mobile?[
      {x:185,y:160,w:152,h:174},{x:415,y:160,w:132,h:132},
      {x:185,y:465,w:85,h:182},{x:415,y:465,w:85,h:182}
    ]:[
      {x:180,y:245,w:160,h:185},{x:395,y:245,w:140,h:140},
      {x:605,y:245,w:85,h:185},{x:820,y:245,w:85,h:185}
    ];
    BUKMI_SYSTEM.forms.forEach((form,i)=>{
      const home=homes[i],from=sourcePose(form,home);
      const path=create('path',{d:form.path,fill:form.color,transform:transformed(form,from,from,0)},scene);
      originals.push(path);
      const label=create('text',{x:home.x,y:home.y+(layout.mobile?124:135),'text-anchor':'middle',class:'source-name'},scene);label.textContent=form.name;
      labels.push(label);
    });
    const glyphLayer=create('g',{},canvas);
    BUKMI_SYSTEM.glyphs.forEach((glyph,index)=>{
      const isFocus=focusLetters.includes(glyph.char),start=isFocus?focusPose(glyph.char):gridPose(index),end=gridPose(index);
      const id=`scroll-g-${glyph.code}`;
      const clip=create('clipPath',{id},defs);create('path',{d:glyph.path},clip);
      const group=create('g',{'data-story-glyph':glyph.char},glyphLayer);
      const guide=create('path',{d:glyph.path,fill:'none',stroke:'#e8d9c2','stroke-width':.8,'stroke-dasharray':'2 4',opacity:0},group);
      const pieces=create('g',{},group);
      const nodes=isFocus?glyph.regions.map((region,j)=>{
        const form=forms.get(region.kind),home=homes[BUKMI_SYSTEM.forms.findIndex(f=>f.id===region.kind)];
        const globalFrom=sourcePose(form,home);
        const from=pose((globalFrom.cx-start.x)/start.s,(globalFrom.cy-start.y)/start.s,globalFrom.sx/start.s,globalFrom.sy/start.s);
        const to=destination(form,region);
        const shape=create('path',{d:form.path,fill:form.color,opacity:0,'data-piece':region.kind},pieces);
        return {shape,form,from,to,delay:isFocus?(focusLetters.indexOf(glyph.char)*.008+j*.007):0};
      }):[];
      const stock=create('g',{},group);
      glyph.regions.forEach(region=>create('path',{d:region.path,fill:forms.get(region.kind).color,'fill-rule':'evenodd'},stock));
      const cut=create('path',{d:glyph.cuts,fill:'#f49bc4'},group);
      const edge=create('g',{'clip-path':`url(#${id})`},group);
      create('path',{d:glyph.cutEdge,fill:'#f4b4d2'},edge);
      const final=create('path',{d:glyph.path,fill:'#efb0ce',opacity:0},group);
      letters.push({glyph,index,isFocus,start,end,group,guide,pieces,nodes,stock,cut,edge,final,id});
    });
    const annotations=create('g',{},canvas);
    const words=layout.mobile?[
      ['ОТРАЖАЕМ',90,72],['ПОВОРАЧИВАЕМ',385,73],['РАСТЯГИВАЕМ',80,428]
    ]:[
      ['ОТРАЖАЕМ',127,44],['ПОВОРАЧИВАЕМ',665,44],['РАСТЯГИВАЕМ',135,294]
    ];
    words.forEach(([word,x,y])=>{const text=create('text',{x,y,class:'construction-callout'},annotations);text.textContent=word;callouts.push(text);});
    const cyr=create('text',{x:layout.mobile?19:62,y:layout.mobile?14:18},annotations);cyr.textContent='КИРИЛЛИЦА / 33';
    const lat=create('text',{x:layout.mobile?19:62,y:layout.mobile?369:324},annotations);lat.textContent='ЛАТИНИЦА / 26';
    gridLabels=[cyr,lat];
    render(true);
  }
  function render(force=false){
    if(reduced.matches)return;
    const rect=story.getBoundingClientRect();
    const range=Math.max(1,story.offsetHeight-sticky.offsetHeight);
    const p=clamp(-rect.top/range);
    if(!force&&Math.abs(p-previous)<.00001)return;
    previous=p;story.dataset.progress=p.toFixed(5);
    const travel=ramp(p,.72,.88),finish=ramp(p,.965,.999);
    const originalsOpacity=1-ramp(p,.115,.22);
    originals.forEach(node=>node.setAttribute('opacity',originalsOpacity));
    labels.forEach(node=>node.setAttribute('opacity',1-ramp(p,.08,.17)));
    const details=ramp(p,.22,.33)*(1-ramp(p,.45,.54));
    callouts.forEach(node=>node.setAttribute('opacity',details));
    gridLabels.forEach(node=>node.setAttribute('opacity',ramp(p,.79,.9)));
    for(const letter of letters){
      const {isFocus,start,end,glyph,index}=letter;
      const x=mix(start.x,end.x,travel),y=mix(start.y,end.y,travel),s=mix(start.s,end.s,travel);
      letter.group.setAttribute('transform',`translate(${x} ${y}) scale(${s})`);
      if(isFocus){
        const refinement=ramp(p,.43,.53),subtract=ramp(p,.57,.70);
        letter.group.setAttribute('opacity',1);
        letter.guide.setAttribute('opacity',ramp(p,.20,.31)*(1-ramp(p,.54,.64))*.28);
        letter.pieces.setAttribute('opacity',ramp(p,.075,.12)*(1-refinement));
        if(p>=.46)letter.pieces.setAttribute('clip-path',`url(#${letter.id})`);else letter.pieces.removeAttribute('clip-path');
        for(const node of letter.nodes){
          const t=ramp(p,.105+node.delay,.375+node.delay);
          node.shape.setAttribute('transform',transformed(node.form,node.from,node.to,t));
          node.shape.setAttribute('opacity',1);
        }
        letter.stock.setAttribute('opacity',refinement*(1-finish));
        if(subtract>=.999)letter.stock.setAttribute('clip-path',`url(#${letter.id})`);else letter.stock.removeAttribute('clip-path');
        letter.cut.setAttribute('opacity',refinement*(1-subtract));
        letter.edge.setAttribute('opacity',subtract*(1-finish)*.8);
        letter.final.setAttribute('opacity',finish);
      }else{
        // The rest of the system builds in place, row by row. Keeping these
        // smaller copies local leaves the six large examples readable.
        const delay=(index%13)*.0015+Math.floor(index/13)*.004;
        const appear=ramp(p,.74+delay,.83+delay);
        letter.group.setAttribute('opacity',appear);
        letter.guide.setAttribute('opacity',0);
        letter.pieces.setAttribute('opacity',0);
        letter.stock.setAttribute('clip-path',`url(#${letter.id})`);
        letter.stock.setAttribute('opacity',1-finish);
        letter.stock.setAttribute('transform',`translate(0 ${12*(1-appear)})`);
        letter.cut.setAttribute('opacity',0);
        letter.edge.setAttribute('opacity',appear*(1-finish)*.8);
        letter.final.setAttribute('opacity',finish);
      }
    }
    let stage=0;for(let i=1;i<5;i++)if(p>=boundaries[i])stage=i;
    copies.forEach((copy,i)=>{
      const incoming=i===0?1:ramp(p,boundaries[i]-.012,boundaries[i]+.012);
      const outgoing=i===4?0:ramp(p,boundaries[i+1]-.012,boundaries[i+1]+.012);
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
    story.querySelector('#story-scroll-label').textContent=p>.985?'ДАЛЬШЕ — РАЗРАБОТКА':'ЛИСТАЙ НИЖЕ';
  }
  function schedule(){if(!pending)pending=requestAnimationFrame(()=>{pending=0;render();});}
  function mode(){
    story.classList.toggle('is-static',reduced.matches);
    story.classList.toggle('story-ready',!reduced.matches);
    if(!reduced.matches)build();
    else{copies.forEach((copy,i)=>{copy.style.opacity=i===0?1:0;copy.style.transform='none';copy.setAttribute('aria-hidden',String(i!==0));});}
  }
  // Native sticky positioning and passive scroll listeners keep touch, mouse,
  // keyboard and backwards scrolling on the same continuous timeline.
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',()=>{if(!reduced.matches){if(layout.mobile!==narrow.matches)build();else render(true);}},{passive:true});
  addEventListener('pageshow',schedule);
  reduced.addEventListener('change',mode);
  mode();
  if(document.fonts)document.fonts.ready.then(schedule);
})();
