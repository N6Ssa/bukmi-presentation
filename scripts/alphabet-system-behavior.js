(() => {
  'use strict';
  const story=document.querySelector('#type-story');
  if(!story)return;
  const canvas=story.querySelector('#construction-canvas');
  const sticky=story.querySelector('.story-sticky');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-width: 700px)');
  const forms=new Map(BUKMI_SYSTEM.forms.map(f=>[f.id,f]));
  const metrics=BUKMI_SYSTEM.metrics;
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
  let pending=0,previous=-1,lastStage=-1,layout,grid=[];

  function pose(cx,cy,sx,sy,angle=0,mirror=1){return {cx,cy,sx,sy,angle,mirror};}
  function transformed(form,from,to,t){
    const [x0,y0,x1,y1]=form.bounds;
    return `translate(${mix(from.cx,to.cx,t)} ${mix(from.cy,to.cy,t)}) scale(${mix(from.sx,to.sx,t)} ${mix(from.sy,to.sy,t)}) rotate(${mix(from.angle,to.angle,t)}) scale(${mix(from.mirror,to.mirror,t)} 1) translate(${-(x0+x1)/2} ${-(y0+y1)/2})`;
  }
  function sourcePose(form,home){
    const [a,b,c,d]=form.bounds,s=Math.min(home.w/(c-a),home.h/(d-b));
    return pose(home.x,home.y,s,s);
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
  function build(){
    previous=-1;lastStage=-1;letters=[];originals=[];labels=[];callouts=[];gridLabels=[];
    layout={mobile:narrow.matches};arrangeGrid();
    canvas.replaceChildren();canvas.setAttribute('viewBox',layout.mobile?'0 0 600 800':'0 0 1000 540');
    const defs=create('defs',{},canvas);
    const scene=create('g',{},canvas);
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
      const guide=create('path',{d:glyph.path,fill:glyph.baseInk||'#8c9daa',stroke:glyph.baseInk?'none':'#e8d9c2','stroke-width':.65,opacity:0},group);
      const pieces=create('g',{'clip-path':`url(#${id})`,'data-exact-construction':glyph.char},group);
      const nodes=isFocus?glyph.regions.map((region,j)=>{
        const form=forms.get(region.kind),[x0,y0,x1,y1]=region.bounds;
        const localId=`${id}-part-${j}`;
        const partClip=create('clipPath',{id:localId},defs);
        create('path',{d:region.path,'fill-rule':'evenodd'},partClip);
        const wrapper=create('g',{'clip-path':`url(#${localId})`},pieces);
        // Animate the actual, already developed contour of a part. Its fixed
        // mask and the glyph mask never permit a substitute hook to alter the
        // letter's silhouette. No path morphing or mirrored raw primitives.
        const shape=create('path',{d:region.path,fill:form.color,'fill-rule':'evenodd',opacity:0,stroke:glyph.baseInk&&region.kind==='curve'?'none':'#34453f','stroke-width':.35,'stroke-opacity':.5,'data-piece':region.kind},wrapper);
        const cx=(x0+x1)/2,cy=(y0+y1)/2;
        const dx=region.kind==='curve'?(cx<metrics.canvasWidth/2?-13:13):region.kind==='straight'&&y1-y0>x1-x0?12:0;
        const dy=region.kind==='organic'?-16:region.kind==='dot'?-20:region.kind==='straight'&&x1-x0>y1-y0?14:0;
        return {shape,region,form,cx,cy,dx,dy,delay:focusLetters.indexOf(glyph.char)*.006+j*.006};
      }):[];
      const stock=create('g',{},group);
      glyph.regions.forEach(region=>create('path',{d:region.path,fill:forms.get(region.kind).color,opacity:region.opacity,stroke:glyph.baseInk&&region.kind==='curve'?'none':'#34453f','stroke-width':.35,'stroke-opacity':.5,'fill-rule':'evenodd'},stock));
      const outlines=create('g',{'clip-path':`url(#${id})`},group);
      glyph.regions.forEach(region=>create('path',{d:region.outlinePath||region.path,fill:'none',stroke:'#34453f','stroke-width':.4,'stroke-linejoin':'round'},outlines));
      const cut=create('path',{d:glyph.cuts,fill:'#f49bc4'},group);
      const edge=create('g',{'clip-path':`url(#${id})`},group);
      create('path',{d:glyph.cutEdge,fill:'#f4b4d2'},edge);
      const final=create('path',{d:glyph.path,fill:'#efb0ce',opacity:0},group);
      letters.push({glyph,index,isFocus,start,end,group,guide,pieces,nodes,stock,outlines,cut,edge,final,id});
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
    if(reduced.matches)return;
    const rect=story.getBoundingClientRect();
    const range=Math.max(1,story.offsetHeight-sticky.offsetHeight);
    const p=clamp(-rect.top/range);
    if(!force&&Math.abs(p-previous)<.00001)return;
    previous=p;story.dataset.progress=p.toFixed(5);
    const travel=ramp(p,.72,.82),finish=ramp(p,.965,.999);
    const originalsOpacity=1-ramp(p,.075,.15);
    originals.forEach(node=>node.setAttribute('opacity',originalsOpacity));
    labels.forEach(node=>node.setAttribute('opacity',1-ramp(p,.075,.15)));
    const details=ramp(p,.22,.33)*(1-ramp(p,.45,.54));
    callouts.forEach(node=>node.setAttribute('opacity',details));
    gridLabels.forEach(node=>node.setAttribute('opacity',ramp(p,.82,.89)));
    for(const letter of letters){
      const {isFocus,start,end,glyph,index}=letter;
      const x=mix(start.x,end.x,travel),y=mix(start.y,end.y,travel),s=mix(start.s,end.s,travel);
      letter.group.setAttribute('transform',`translate(${x} ${y}) scale(${s})`);
      if(isFocus){
        const reveal=ramp(p,.12,.19),joined=ramp(p,.41,.53);
        letter.group.setAttribute('opacity',1);
        letter.guide.setAttribute('opacity',ramp(p,.105,.17)*(1-finish)*(glyph.baseInk?1:mix(.24,.12,joined)));
        letter.pieces.setAttribute('opacity',reveal*(1-finish));
        for(const node of letter.nodes){
          const t=ramp(p,.14+node.delay,.35+node.delay),scale=mix(.84,1,t);
          node.shape.setAttribute('transform',`translate(${node.dx*(1-t)} ${node.dy*(1-t)}) translate(${node.cx} ${node.cy}) scale(${scale}) translate(${-node.cx} ${-node.cy})`);
          node.shape.setAttribute('opacity',node.region.opacity);
        }
        letter.stock.setAttribute('opacity',0);
        letter.outlines.setAttribute('opacity',ramp(p,.33,.46)*(1-finish)*.45);
        // The pink operands show material removed at the cut stage, then disappear.
        // Their geometry stays within the convex envelope of the original glyph.
        letter.cut.setAttribute('opacity',ramp(p,.52,.57)*(1-ramp(p,.60,.70)));
        letter.edge.setAttribute('opacity',ramp(p,.56,.67)*(1-finish)*.9);
        letter.final.setAttribute('opacity',finish);
      }else{
        // The rest of the system builds in place, row by row. Keeping these
        // smaller copies local leaves the six large examples readable.
        const delay=(index%13)*.0015+Math.floor(index/13)*.004;
        const appear=ramp(p,.82+delay,.865+delay);
        letter.group.setAttribute('opacity',appear);
        letter.guide.setAttribute('opacity',(1-finish)*(glyph.baseInk?1:.12));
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
