const BUKMI_SYSTEM={"forms": [{"id": "curve", "name": "Изгиб", "color": "#99a5b1", "path": "M15 5 Q15 0 26 0 L67 1 Q78 1 78 15 L77 119 Q77 124 82 125 L122 83 Q128 77 135 83 L169 111 Q180 121 171 130 L132 168 Q116 183 89 184 Q47 186 25 159 Q12 141 12 111 Z", "view": "0 0 190 195", "description": "Базовый поворот и округлый силуэт.", "note": "Серые формы поворачиваются и отражаются, образуя округлые части буквы."}, {"id": "arch", "name": "Дуга", "color": "#bdd7ec", "path": "M8 77 Q28 6 94 3 Q156 4 181 77 Q185 86 177 91 L120 125 Q112 130 106 120 L94 98 L81 121 Q75 130 67 124 L11 91 Q3 88 8 77 Z", "view": "0 0 190 135", "description": "Верхнее скругление и мягкий переход.", "note": "Голубая дуга развивает верхнее скругление. Её масштаб и направление подстраиваются под букву."}, {"id": "straight", "name": "Штрих", "color": "#e98b45", "path": "M16 0 H63 Q77 0 77 15 V164 Q77 180 62 180 H16 Q2 180 2 165 V15 Q2 0 16 0 Z", "view": "0 0 85 185", "description": "Вертикаль, перекладина или опора.", "note": "Оранжевый штрих образует вертикальные и горизонтальные опоры."}, {"id": "cutout", "name": "Вырез", "color": "#efb5d1", "path": "M22 10 Q22 4 29 4 H72 Q80 4 78 12 L63 84 Q62 91 55 91 H42 Q35 91 34 84 Z", "view": "0 0 100 100", "description": "Розовая кромка выемки внутри контура.", "note": "Розовым выделена внутренняя кромка выемки. За пределами силуэта цвет не отображается."}], "glyphs": [{"char": "А", "code": "1040", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "Б", "code": "1041", "features": ["curve", "arch"]}, {"char": "В", "code": "1042", "features": ["curve", "arch", "straight"]}, {"char": "Г", "code": "1043", "features": ["curve", "arch", "straight"]}, {"char": "Д", "code": "1044", "features": ["curve", "arch", "straight"]}, {"char": "Е", "code": "1045", "features": ["curve", "arch", "cutout"]}, {"char": "Ё", "code": "1025", "features": ["curve", "arch", "cutout"]}, {"char": "Ж", "code": "1046", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "З", "code": "1047", "features": ["curve", "arch", "straight"]}, {"char": "И", "code": "1048", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "Й", "code": "1049", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "К", "code": "1050", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "Л", "code": "1051", "features": ["curve", "arch", "straight"]}, {"char": "М", "code": "1052", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "Н", "code": "1053", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "О", "code": "1054", "features": ["curve", "arch"]}, {"char": "П", "code": "1055", "features": ["curve", "arch", "straight"]}, {"char": "Р", "code": "1056", "features": ["curve", "arch", "straight"]}, {"char": "С", "code": "1057", "features": ["curve", "arch", "cutout"]}, {"char": "Т", "code": "1058", "features": ["straight"]}, {"char": "У", "code": "1059", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "Ф", "code": "1060", "features": ["curve", "arch", "straight"]}, {"char": "Х", "code": "1061", "features": ["curve", "straight", "cutout"]}, {"char": "Ц", "code": "1062", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "Ч", "code": "1063", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "Ш", "code": "1064", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "Щ", "code": "1065", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "Ъ", "code": "1066", "features": ["curve", "straight", "arch"]}, {"char": "Ы", "code": "1067", "features": ["curve", "straight", "arch"]}, {"char": "Ь", "code": "1068", "features": ["curve", "arch", "straight"]}, {"char": "Э", "code": "1069", "features": ["curve", "arch", "cutout"]}, {"char": "Ю", "code": "1070", "features": ["curve", "arch", "straight"]}, {"char": "Я", "code": "1071", "features": ["curve", "arch", "straight"]}, {"char": "A", "code": "65", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "B", "code": "66", "features": ["curve", "arch", "straight"]}, {"char": "C", "code": "67", "features": ["curve", "arch", "cutout"]}, {"char": "D", "code": "68", "features": ["curve", "arch", "straight"]}, {"char": "E", "code": "69", "features": ["curve", "arch", "cutout"]}, {"char": "F", "code": "70", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "G", "code": "71", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "H", "code": "72", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "I", "code": "73", "features": ["curve", "arch", "straight"]}, {"char": "J", "code": "74", "features": ["curve", "arch"]}, {"char": "K", "code": "75", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "L", "code": "76", "features": ["curve", "straight"]}, {"char": "M", "code": "77", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "N", "code": "78", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "O", "code": "79", "features": ["curve", "arch"]}, {"char": "P", "code": "80", "features": ["curve", "arch", "straight"]}, {"char": "Q", "code": "81", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "R", "code": "82", "features": ["curve", "arch", "straight"]}, {"char": "S", "code": "83", "features": ["curve", "arch"]}, {"char": "T", "code": "84", "features": ["straight"]}, {"char": "U", "code": "85", "features": ["curve", "arch", "straight"]}, {"char": "V", "code": "86", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "W", "code": "87", "features": ["curve", "arch", "straight", "cutout"]}, {"char": "X", "code": "88", "features": ["curve", "straight", "cutout"]}, {"char": "Y", "code": "89", "features": ["curve", "arch", "straight"]}, {"char": "Z", "code": "90", "features": ["curve", "arch", "straight", "cutout"]}]};
(() => {
  const root=document.querySelector('#forms');
  if(!root)return;
  const data=BUKMI_SYSTEM;
  const forms=new Map(data.forms.map(form=>[form.id,form]));
  const glyphs=new Map(data.glyphs.map(glyph=>[glyph.code,glyph]));
  const sourceButtons=[...root.querySelectorAll('[data-form]')];
  const glyphButtons=[...root.querySelectorAll('[data-glyph]')];
  const map=root.querySelector('#system-map'),inspector=root.querySelector('.system-inspector');
  const sourcePanel=root.querySelector('#inspector-source');
  const all=root.querySelector('#system-show-all');
  let component='all',selected=String('А'.codePointAt(0));
  const defaults={curve:'А',arch:'А',straight:'Т',cutout:'А'};
  function formSVG(form){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${form.view}" aria-hidden="true"><path fill="${form.color}" stroke="#62716b" stroke-width=".65" d="${form.path}"/></svg>`;}
  const notes={
    'А':'Серые изгибы формируют основу, голубая дуга — верхнее скругление, оранжевый штрих — перекладину. Розовым выделена внутренняя кромка нижнего выреза.',
    'Б':'Серые повороты образуют верхнюю и нижнюю части, а голубая деталь развивает правый округлый контур.',
    'В':'Серые изгибы соединяют верхнюю и нижнюю части. Слева добавлена голубая дуга, в центре — оранжевая вертикаль.',
    'Г':'Оранжевые вертикаль и перекладина соединяются с серым поворотом. Голубая деталь поддерживает мягкую левую сторону.',
    'Д':'Серые формы и голубая дуга образуют округлый верх. Оранжевый горизонтальный штрих даёт букве широкое основание.',
    'Е':'Серые повороты соединяются в округлую массу, голубая деталь проходит слева. Розовым отмечены кромки двух выемок справа.',
    'Ё':'Основная форма построена как в Е. Две отдельные точки остаются чёрными; цветные детали обрезаны по контуру основной части.',
    'Й':'Основная форма повторяет И, а отдельная точка остаётся чёрной. Цветные детали лежат внутри основного силуэта.',
    'Ж':'Изгибы отражаются слева и справа. Голубая дуга занимает верхнюю часть, оранжевые штрихи связывают середину и низ. Розовые кромки отмечают выемки.',
    'З':'Серые повороты образуют округлый силуэт. Голубая деталь проходит справа, оранжевые штрихи собираются в центре.',
    'И':'Изгибы повёрнуты навстречу друг другу. Голубые детали располагаются по краям, оранжевые — в верхней правой и нижней левой частях.',
    'К':'Оранжевый штрих образует левую опору. Справа серые и голубые детали поворачиваются под углом; наружные участки скрыты контуром буквы.',
    'Л':'Серый изгиб развивает левую сторону, голубая дуга соединяет верх, а оранжевая вертикаль образует правую опору.',
    'М':'Изгибы отражаются относительно середины, голубая дуга занимает верхнюю часть, оранжевый штрих — центральную. Выемки отмечены розовым.',
    'Т':'Два оранжевых штриха образуют перекладину и вертикальную опору. Их соединение ограничено настоящим контуром Т.',
    'J':'Серый изгиб отражён зеркально и соединяет вертикаль с нижней дугой. Голубая деталь находится внутри вертикали; точка остаётся чёрной.'
  };
  function update(){
    const glyph=glyphs.get(selected);
    map.dataset.component=component;inspector.dataset.component=component;
    sourceButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.form===component)));
    all.setAttribute('aria-pressed',String(component==='all'));
    glyphButtons.forEach(button=>{
      const item=glyphs.get(button.dataset.glyph);
      button.classList.toggle('has-feature',component==='all'||item.features.includes(component));
      button.classList.toggle('is-inspected',button.dataset.glyph===selected);
      button.setAttribute('aria-pressed',String(button.dataset.glyph===selected));
    });
    const source=root.querySelector(`[data-glyph="${selected}"] svg`);
    const prefix=`atlas-g-${Number(selected).toString(16).padStart(4,'0')}`;
    root.querySelector('#inspector-glyph').innerHTML=source.outerHTML.replaceAll(prefix,`detail-g-${selected}`);
    sourcePanel.classList.toggle('all-components',component==='all');
    if(component==='all'){
      sourcePanel.innerHTML=data.forms.map(form=>formSVG(form)).join('');
      root.querySelector('#inspector-title').textContent=`Построение ${glyph.char}`;
      root.querySelector('#inspector-note').textContent=notes[glyph.char]||'Цветные детали поворачиваются, меняют масштаб и накладываются друг на друга внутри силуэта. Чёрные участки сохраняют основной контур буквы.';
      root.querySelector('#system-selection').textContent='Все детали показаны внутри букв. Выбери форму сверху или нажми на букву для увеличения.';
    }else{
      const form=forms.get(component);
      sourcePanel.innerHTML=formSVG(form);
      root.querySelector('#inspector-title').textContent=`${form.name} в ${glyph.char}`;
      root.querySelector('#inspector-note').textContent=form.note;
      root.querySelector('#system-selection').textContent=`${form.name}: выделены только эти детали. Нажми «Все формы», чтобы увидеть полную схему.`;
    }
  }
  sourceButtons.forEach(button=>{
    button.setAttribute('aria-controls','system-map');
    button.addEventListener('click',()=>{
      component=button.dataset.form;
      if(!glyphs.get(selected).features.includes(component))selected=String(defaults[component].codePointAt(0));
      update();
    });
  });
  all.addEventListener('click',()=>{component='all';update();});
  glyphButtons.forEach(button=>button.addEventListener('click',()=>{
    selected=button.dataset.glyph;
    if(component!=='all'&&!glyphs.get(selected).features.includes(component))component=glyphs.get(selected).features[0];
    update();
    inspector.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }));
  update();
})();
