(() => {
  'use strict';
  const root=document.querySelector('#forms');
  if(!root)return;
  const data=BUKMI_SYSTEM,forms=new Map(data.forms.map(f=>[f.id,f]));
  const glyphs=new Map(data.glyphs.map(g=>[g.code,g]));
  const sourceButtons=[...root.querySelectorAll('[data-form]')];
  const glyphButtons=[...root.querySelectorAll('[data-glyph]')];
  const stepButtons=[...root.querySelectorAll('[data-stage]')];
  const map=root.querySelector('#system-map'),inspector=root.querySelector('.system-inspector');
  const canvas=root.querySelector('#construction-canvas');
  const play=root.querySelector('#construction-play'),progress=root.querySelector('#construction-progress');
  const all=root.querySelector('#system-show-all'),status=root.querySelector('#construction-status');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const NS='http://www.w3.org/2000/svg',DURATION=14000;
  let component='all',selected=String('А'.codePointAt(0)),time=.75,playing=false;
  let frame=0,last=0,transition=null,nodes=[],finalNode,cutNode,cutEdge,partsLayer,lastStage=-1,hasPlayed=false;
  const defaults={curve:'А',dot:'Ё',straight:'Т',organic:'А'};
  const labels=['Исходные формы','Масштаб и поворот','Сборка и контур','Вырезы','Готовая буква'];
  const ease=t=>t*t*(3-2*t);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const svgEl=(tag,attrs,parent)=>{const el=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));if(parent)parent.append(el);return el;};
  const xy=p=>[185+p[0]*1.35,27+p[1]*1.35];
  const pointsPath=rings=>rings.map(r=>'M'+r.map(p=>p.map(v=>v.toFixed(2)).join(' ')).join('L')+'Z').join('');
  function pathBetween(a,b,p){return pointsPath(a.map((ring,i)=>ring.map((point,j)=>[lerp(point[0],b[i][j][0],p),lerp(point[1],b[i][j][1],p)])));}
  function bbox(points){return [Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];}
  function fit(points,bounds,angle=0,mirror=false){
    const [x0,y0,x1,y1]=bbox(points),cx=(x0+x1)/2,cy=(y0+y1)/2;
    const rad=angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
    const rotated=points.map(([x,y])=>{x=(x-cx)*(mirror?-1:1);y-=cy;return [x*c-y*s,x*s+y*c];});
    const [a,b,d,e]=bbox(rotated),[l,t,r,bt]=bounds;
    return rotated.map(([x,y])=>[l+(x-a)/(d-a)*(r-l),t+(y-b)/(e-b)*(bt-t)]);
  }
  function align(points,reference){
    const area=p=>p.reduce((sum,v,i)=>sum+v[0]*p[(i+1)%p.length][1]-p[(i+1)%p.length][0]*v[1],0);
    let target=area(points)*area(reference)<0?[...points].reverse():points;
    let best=0,distance=Infinity;
    for(let offset=0;offset<target.length;offset++){
      let total=0;for(let i=0;i<target.length;i+=3){const p=target[(i+offset)%target.length],r=reference[i];total+=(p[0]-r[0])**2+(p[1]-r[1])**2;}
      if(total<distance){distance=total;best=offset;}
    }
    return target.slice(best).concat(target.slice(0,best));
  }
  function build(){
    const glyph=glyphs.get(selected);lastStage=-1;canvas.replaceChildren();nodes=[];
    canvas.setAttribute('aria-label',`Построение буквы ${glyph.char}: от исходных форм до готового контура`);
    const defs=svgEl('defs',{},canvas),clip=svgEl('clipPath',{id:'construction-ink'},defs);
    svgEl('path',{d:glyph.path,transform:'translate(185 27) scale(1.35)'},clip);
    const faint=svgEl('g',{'aria-hidden':'true'},canvas);
    svgEl('path',{d:'M195 290.25H445',stroke:'#24493e',opacity:'.12','stroke-dasharray':'3 5'},faint);
    partsLayer=svgEl('g',{},canvas);
    const n=glyph.regions.length,cols=n<=4?n:Math.ceil(n/2),rows=Math.ceil(n/cols);
    glyph.regions.forEach((region,i)=>{
      const form=forms.get(region.kind),col=i%cols,row=Math.floor(i/cols);
      const cell=550/cols,width=Math.min(100,cell*.72),height=rows>1?105:145;
      const cx=45+(col+.5)*cell,cy=rows>1?95+row*153:174;
      const [a,b,c,d]=bbox(form.samples),scale=Math.min(width/(c-a),height/(d-b)),iw=(c-a)*scale,ih=(d-b)*scale;
      const initial=fit(form.samples,[cx-iw/2,cy-ih/2,cx+iw/2,cy+ih/2]);
      const target=region.rings.map(r=>r.map(xy));
      const [x0,y0,x1,y1]=region.bounds.map((v,j)=>v*1.35+(j%2===0?185:27));
      const dx=((x0+x1)/2-320)*.28,dy=((y0+y1)/2-180)*.18;
      const fitted=fit(form.samples,[x0+dx,y0+dy,x1+dx,y1+dy],region.angle,region.mirror);
      target[0]=align(target[0],fitted);
      const collapse=pts=>Array.from({length:96},()=>[(pts[0][0]+pts[48][0])/2,(pts[0][1]+pts[48][1])/2]);
      const start=target.map((r,j)=>j===0?initial:collapse(initial));
      const scaled=target.map((r,j)=>j===0?fitted:collapse(fitted));
      const path=svgEl('path',{d:pointsPath(start),fill:form.color,'fill-rule':'evenodd','data-kind':region.kind},partsLayer);
      const label=svgEl('text',{x:cx,y:cy+height/2+21,'text-anchor':'middle',class:'source-label'},canvas);label.textContent=form.name;
      nodes.push({path,label,region,start,scaled,target});
    });
    cutNode=svgEl('path',{d:glyph.cuts,fill:'#e8afc8',transform:'translate(185 27) scale(1.35)',opacity:'0'},canvas);
    cutEdge=svgEl('g',{'clip-path':'url(#construction-ink)',opacity:'0'},canvas);
    if(glyph.hasCuts)svgEl('path',{d:glyph.cutEdge,fill:'#d58db2',transform:'translate(185 27) scale(1.35)'},cutEdge);
    finalNode=svgEl('path',{d:glyph.path,fill:'#173f32',transform:'translate(185 27) scale(1.35)',opacity:'0'},canvas);
    render();
  }
  function updateCopy(stage){
    const glyph=glyphs.get(selected),used=data.forms.filter(f=>glyph.features.includes(f.id));
    const titles=[`Начинаем ${glyph.char}`,`Меняем пропорции`,`Собираем ${glyph.char}`,glyph.hasCuts?'Убираем лишнее':'Уточняем силуэт',`Это ${glyph.char}`];
    const notes=[
      `Для ${glyph.char} берём ${used.map(f=>f.name.toLowerCase()).join(', ')}. Одну форму можно повторить несколько раз — это детали одной системы.`,
      glyph.recipe,
      'Соединяем детали и дорабатываем их контуры: скругляем переходы, выравниваем массу и согласуем опоры. Все части доходят до края настоящей буквы.',
      glyph.hasCuts?'Розовым показан материал, который убираем из собранного силуэта. После вычитания остаются просветы и характерные острые выемки.':'Сверяем скругления, соединения и окончания с финальным контуром. Для этой буквы отдельные вырезы не нужны.',
      glyph.recipe
    ];
    const operations=[
      'ПОВТОР → набор исходных деталей',
      'МАСШТАБ · ПОВОРОТ · ОТРАЖЕНИЕ',
      'СОЕДИНЕНИЕ → доработка контура',
      glyph.hasCuts?'ВЫЧИТАНИЕ → чистые просветы':'КОНТУР → единая форма',
      'ГОТОВЫЙ ГЛИФ → точный контур из файла Букми'
    ];
    root.querySelector('#inspector-title').textContent=titles[stage];
    root.querySelector('#inspector-note').textContent=notes[stage];
    root.querySelector('#construction-operation').textContent=operations[stage];
    root.querySelector('#construction-counter').textContent=`0${stage+1} / 05 · ${glyph.char}`;
    root.querySelector('#construction-stage-caption').textContent=stage===0?'Одни и те же элементы повторяются в разных буквах':stage===1?'Меняем масштаб, направление и положение деталей':stage===2?'Соединяем детали и уточняем силуэт':stage===3?(glyph.hasCuts?'Розовый материал исчезает — вырезы остаются':'Сохраняем полный силуэт и линию основания'):'Точный финальный контур Букми';
    root.querySelector('#cut-stage-label').textContent=glyph.hasCuts?'Вырезы':'Контур';
    stepButtons.forEach((button,i)=>{if(i===stage)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');});
  }
  function render(){
    // Each stage holds briefly, then moves to the next. The last stage uses the
    // untouched font path; the assembled study is clipped to the same outline.
    const p=time*4,stage=Math.min(4,Math.floor(p+.001));
    const first=ease(Math.max(0,Math.min(1,(p-.2)/.8)));
    const second=ease(Math.max(0,Math.min(1,(p-1.2)/.8)));
    const subtract=ease(Math.max(0,Math.min(1,p-2)));
    const finish=ease(Math.max(0,Math.min(1,p-3)));
    const zoom=ease(Math.max(0,Math.min(1,p-1)));
    canvas.setAttribute('viewBox',`${120*zoom} ${20*zoom} ${640-240*zoom} ${360-60*zoom}`);
    if(p>=3)partsLayer.setAttribute('clip-path','url(#construction-ink)');else partsLayer.removeAttribute('clip-path');
    nodes.forEach(node=>{
      const filter=component==='all'||component===node.region.kind?1:.2;
      if(p<1)node.path.setAttribute('d',pathBetween(node.start,node.scaled,first));
      else if(p<2)node.path.setAttribute('d',pathBetween(node.scaled,node.target,second));
      else node.path.setAttribute('d',node.region.path);
      if(p>=2)node.path.setAttribute('transform','translate(185 27) scale(1.35)');else node.path.removeAttribute('transform');
      node.path.setAttribute('opacity',filter*(1-finish));
      node.label.setAttribute('opacity',Math.max(0,1-p*2));
    });
    cutNode.setAttribute('opacity',p<1.6?0:Math.min(1,(p-1.6)/.4)*(1-subtract));
    cutEdge.setAttribute('opacity',p>=3?1-finish:0);
    finalNode.setAttribute('opacity',finish);
    progress.value=String(Math.round(time*1000));
    if(stage!==lastStage){lastStage=stage;updateCopy(stage);}
    play.textContent=playing?'Пауза Ⅱ':time>=.999?'Посмотреть ещё раз ↗':hasPlayed&&time>0?'Продолжить ↗':'Смотреть построение ↗';
    play.setAttribute('aria-label',playing?'Приостановить построение':time>=.999?'Повторить построение':'Воспроизвести построение');
    status.textContent=playing?`${Math.round(time*100)}% · ${labels[stage]}`:time>=.999?'Построение завершено':'Выбери этап или запусти анимацию';
    // Published, read-only state makes all alphabet/stage combinations verifiable.
    inspector.dataset.glyph=selected;inspector.dataset.stage=String(stage);inspector.dataset.playing=String(playing);
  }
  function tick(now){
    const dt=last?Math.min(now-last,80):0;last=now;
    if(transition){const q=Math.min(1,(now-transition.start)/650);time=lerp(transition.from,transition.to,ease(q));if(q===1)transition=null;}
    else if(playing){time=Math.min(1,time+dt/DURATION);if(time===1)playing=false;}
    render();
    if(playing||transition)frame=requestAnimationFrame(tick);else{frame=0;last=0;}
  }
  function schedule(){if(!frame){last=0;frame=requestAnimationFrame(tick);}}
  function seek(target,animate=false){playing=false;transition=null;if(animate&&!reduced.matches){transition={from:time,to:target,start:performance.now()};schedule();}else{time=target;render();}}
  function updateSelection(){
    const glyph=glyphs.get(selected);map.dataset.component=component;inspector.dataset.component=component;
    sourceButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.form===component)));
    all.setAttribute('aria-pressed',String(component==='all'));
    glyphButtons.forEach(b=>{const item=glyphs.get(b.dataset.glyph);b.classList.toggle('has-feature',component==='all'||item.features.includes(component));b.classList.toggle('is-inspected',b.dataset.glyph===selected);b.setAttribute('aria-pressed',String(b.dataset.glyph===selected));});
    root.querySelector('#system-selection').textContent=component==='all'?'Нажми на любую букву, чтобы посмотреть её построение. Элементы сверху выделяют свою роль во всём алфавите.':`${forms.get(component).name}: цветом выделена роль этой формы. Остальные части буквы остаются видны. Нажми «Все формы», чтобы вернуть полную схему.`;
  }
  sourceButtons.forEach(b=>b.addEventListener('click',()=>{
    component=component===b.dataset.form?'all':b.dataset.form;
    if(component!=='all'&&!glyphs.get(selected).features.includes(component)){selected=String(defaults[component].codePointAt(0));seek(.75);build();}
    updateSelection();render();
  }));
  all.addEventListener('click',()=>{component='all';updateSelection();render();});
  glyphButtons.forEach(b=>b.addEventListener('click',()=>{
    selected=b.dataset.glyph;component='all';playing=false;transition=null;time=reduced.matches?.75:0;hasPlayed=true;
    updateSelection();build();
    inspector.scrollIntoView({block:'center',behavior:reduced.matches?'auto':'smooth'});
    if(!reduced.matches){playing=true;schedule();}
  }));
  stepButtons.forEach(b=>b.addEventListener('click',()=>{hasPlayed=true;seek(Number(b.dataset.stage)/4,false);}));
  progress.addEventListener('input',()=>{hasPlayed=true;seek(Number(progress.value)/1000);});
  play.addEventListener('click',()=>{
    const restart=!hasPlayed||time>=.999;hasPlayed=true;transition=null;
    if(playing){playing=false;render();return;}
    if(reduced.matches){seek(time>=1?0:Math.min(1,(Math.floor(time*4)+1)/4));return;}
    if(restart)time=0;playing=true;schedule();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){playing=false;render();}});
  reduced.addEventListener('change',()=>{if(reduced.matches)seek(.75);});
  updateSelection();build();
  const observer=new IntersectionObserver(entries=>{
    const visible=entries.some(e=>e.isIntersecting);
    if(visible&&!hasPlayed&&!reduced.matches){hasPlayed=true;time=0;playing=true;schedule();}
    else if(!visible&&playing){playing=false;render();}
  },{threshold:.35});observer.observe(inspector);
})();
