(() => {
  const dialog=document.querySelector('#zine-reader');
  const image=document.querySelector('#zine-page');
  const main=document.querySelector('#horse-zine-main');
  const caption=document.querySelector('#horse-zine-caption');
  const prev=document.querySelector('#zine-prev'),next=document.querySelector('#zine-next');
  const progress=document.querySelector('#zine-progress');
  const buttons=[...document.querySelectorAll('[data-zine-view]')];
  const views=[
    {name:'Лицевая',src:'assets/leto-poster-front.svg',alt:'Лицевая сторона зина ЛЕТО: красные цветы на синем фоне и название шрифтом Букми',caption:'Лицевая сторона: цветы и название зина.'},
    {name:'Оборот',src:'assets/leto-poster-back.svg',alt:'Оборот плаката: РАЗВЕРНИ ЛЕТО и четыре текста ТЕПЛО, СВЕТ, ВЕТЕР, СВОБОДА',caption:'Оборот: тексты «ТЕПЛО», «СВЕТ», «ВЕТЕР» и «СВОБОДА».'},
    {name:'Лошадь',src:'assets/zine-leto-horse-folded.svg',alt:'Схематичный силуэт сложенной лошади',caption:'Схема лошади после складывания. Принт на схеме не показан.'},
    {name:'Лист А2',src:'assets/leto-print-front.svg',alt:'Печатный лист А2: квадратный плакат и отрезная инструкция',caption:'Печатный лист 594 × 420 мм. Полоса с инструкцией — 174 мм; оставшаяся часть — квадрат 420 × 420 мм.'}
  ];
  let current=0;
  function show(index){
    current=Math.max(0,Math.min(views.length-1,index));
    const view=views[current];
    image.src=main.src=view.src;image.alt=main.alt=view.alt;
    caption.textContent=view.caption;
    progress.textContent=`${view.name} · ${current+1} / ${views.length}`;
    prev.disabled=current===0;next.disabled=current===views.length-1;
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===current)));
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>show(i)));
  document.querySelector('#read-zine').addEventListener('click',()=>{show(current);dialog.showModal();});
  document.querySelector('#close-zine').addEventListener('click',()=>dialog.close());
  prev.addEventListener('click',()=>show(current-1));next.addEventListener('click',()=>show(current+1));
  dialog.addEventListener('keydown',event=>{
    if(event.key==='ArrowRight'){event.preventDefault();show(current+1);}
    if(event.key==='ArrowLeft'){event.preventDefault();show(current-1);}
  });
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const rect=dialog.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();
  });
})();
