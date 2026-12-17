(() => {
  'use strict';
  const specimens=document.querySelector('#specimens');
  const choices=[...specimens.querySelectorAll('.specimens-choices button')];
  const drawings=specimens.querySelectorAll('figure');
  let active=0;
  function showSpecimen(index){
    active=(index+choices.length)%choices.length;
    choices.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===active));
      drawings[i].hidden=i!==active;
    });
    const number=n=>String(n).padStart(2,'0');
    specimens.querySelector('output').textContent=number(active+1)+' / '+number(choices.length);
  }
  choices.forEach((button,i)=>button.addEventListener('click',()=>showSpecimen(i)));
  specimens.querySelectorAll('[data-step]').forEach(button=>{
    button.addEventListener('click',()=>showSpecimen(active+Number(button.dataset.step)));
  });
  specimens.addEventListener('keydown',event=>{
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    event.preventDefault();
    showSpecimen(active+(event.key==='ArrowRight'?1:-1));
    if(choices.includes(event.target))choices[active].focus({preventScroll:true});
  });

  // Native textarea preserves paste, selection, undo and composition events.
  const text=document.querySelector('#type-text'),size=document.querySelector('#type-size'),tracking=document.querySelector('#type-tracking'),color=document.querySelector('#type-color'),surface=document.querySelector('#type-surface');
  function fitText(){text.style.height='auto';text.style.height=`${Math.max(250,text.scrollHeight+4)}px`;}
  function setSize(){text.style.fontSize=`${size.value}px`;document.querySelector('#size-value').textContent=`${size.value} px`;fitText();}
  function setTracking(){text.style.letterSpacing=`${tracking.value}em`;document.querySelector('#tracking-value').textContent=`${Number(tracking.value)} em`;fitText();}
  size.addEventListener('input',setSize);tracking.addEventListener('input',setTracking);color.addEventListener('input',()=>{text.style.color=color.value;});text.addEventListener('input',fitText);
  function align(value){text.style.textAlign=value;document.querySelectorAll('[data-align]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.align===value)));}
  document.querySelectorAll('[data-align]').forEach(b=>b.addEventListener('click',()=>align(b.dataset.align)));
  function background(value){surface.style.backgroundColor=value;document.querySelectorAll('[data-background]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.background===value)));}
  document.querySelectorAll('[data-background]').forEach(b=>b.addEventListener('click',()=>background(b.dataset.background)));
  function reset(){size.value=matchMedia('(max-width:700px)').matches?'70':'96';tracking.value='0';color.value='#123d32';text.style.color=color.value;align('left');background('#f5f2e7');setSize();setTracking();}
  document.querySelector('#type-reset').addEventListener('click',reset);reset();
  addEventListener('resize',fitText,{passive:true});document.fonts.ready.then(fitText);
  // The chosen PDF has two actual sides, shown in its original page order.
  const zineDialog=document.querySelector('#zine-dialog'),zineImage=document.querySelector('#zine-large');let zinePage=0;
  function showZine(){
    const title=zinePage===0?'Лицевая сторона':'Оборот';
    zineImage.src=`assets/zine-blue-${zinePage+1}.jpg`;zineImage.alt=title+' голубого зина Букми';document.querySelector('#zine-title').textContent=title;
    document.querySelector('#zine-page-count').textContent=`0${zinePage+1} / 02`;
    document.querySelector('#zine-prev').disabled=zinePage===0;document.querySelector('#zine-next').disabled=zinePage===1;
  }
  function stepZine(direction){zinePage=Math.max(0,Math.min(1,zinePage+direction));showZine();}
  document.querySelectorAll('[data-zine-page]').forEach(b=>b.addEventListener('click',()=>{zinePage=Number(b.dataset.zinePage);showZine();zineDialog.showModal();}));
  document.querySelector('#zine-prev').addEventListener('click',()=>stepZine(-1));document.querySelector('#zine-next').addEventListener('click',()=>stepZine(1));
  zineDialog.addEventListener('keydown',event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();stepZine(event.key==='ArrowRight'?1:-1);}});
  document.querySelectorAll('dialog').forEach(dialog=>{
    let scrollY=0;dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();});
    // Prevent page scrolling while inspecting artwork without shifting the layout.
    const observer=new MutationObserver(()=>{if(dialog.open){scrollY=window.scrollY;document.documentElement.style.overflow='hidden';}else{document.documentElement.style.overflow='';window.scrollTo({top:scrollY,behavior:'instant'});}});
    observer.observe(dialog,{attributes:true,attributeFilter:['open']});
  });
})();
