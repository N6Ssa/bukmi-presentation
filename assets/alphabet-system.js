const BUKMI_SYSTEM={"forms": [{"id": "curve", "name": "Изгиб", "color": "#ce6387", "path": "M15 5 Q15 0 26 0 L67 1 Q78 1 78 15 L77 119 Q77 124 82 125 L122 83 Q128 77 135 83 L169 111 Q180 121 171 130 L132 168 Q116 183 89 184 Q47 186 25 159 Q12 141 12 111 Z", "view": "0 0 190 195", "description": "Поворот штриха и переход в нижнюю дугу.", "note": "Изгиб меняет направление: отражается, поворачивается и подстраивается под силуэт."}, {"id": "dot", "name": "Точка", "color": "#5f70b6", "path": "M12 32 Q12 2 44 2 L55 2 Q87 2 87 34 L87 49 Q87 79 56 79 L43 79 Q12 79 12 49 Z", "view": "0 0 100 85", "description": "Отдельный округлый элемент над буквой.", "note": "Точка отделена от основного силуэта. В Ё она повторяется дважды; в Й, I и J используется один раз."}, {"id": "straight", "name": "Прямой штрих", "color": "#b18630", "path": "M16 0 H63 Q77 0 77 15 V164 Q77 180 62 180 H16 Q2 180 2 165 V15 Q2 0 16 0 Z", "view": "0 0 85 185", "description": "Вертикаль, перекладина или опора.", "note": "Прямой штрих работает вертикально и горизонтально. Цветом отмечена опорная часть буквы."}, {"id": "organic", "name": "Пластичный штрих", "color": "#398d7a", "path": "M22 1 Q43 -1 64 1 Q80 4 80 22 L78 160 Q79 179 66 179 Q58 177 49 179 Q26 181 13 177 Q2 174 2 160 L3 29 Q3 3 22 1 Z", "view": "0 0 85 185", "description": "Мягкая вертикаль с живым контуром.", "note": "Пластичный штрих расширяется и соединяется с соседними частями. Его внешний контур остаётся мягким."}], "glyphs": [{"char": "А", "code": "1040", "features": ["straight", "organic"]}, {"char": "Б", "code": "1041", "features": ["straight", "organic"]}, {"char": "В", "code": "1042", "features": ["organic"]}, {"char": "Г", "code": "1043", "features": ["straight", "organic"]}, {"char": "Д", "code": "1044", "features": ["straight", "organic"]}, {"char": "Е", "code": "1045", "features": ["organic"]}, {"char": "Ё", "code": "1025", "features": ["organic", "dot"]}, {"char": "Ж", "code": "1046", "features": ["organic"]}, {"char": "З", "code": "1047", "features": ["organic"]}, {"char": "И", "code": "1048", "features": ["organic"]}, {"char": "Й", "code": "1049", "features": ["organic", "dot"]}, {"char": "К", "code": "1050", "features": ["straight", "organic"]}, {"char": "Л", "code": "1051", "features": ["straight", "organic"]}, {"char": "М", "code": "1052", "features": ["organic"]}, {"char": "Н", "code": "1053", "features": ["organic"]}, {"char": "О", "code": "1054", "features": ["organic"]}, {"char": "П", "code": "1055", "features": ["straight", "organic"]}, {"char": "Р", "code": "1056", "features": ["straight", "organic"]}, {"char": "С", "code": "1057", "features": ["organic"]}, {"char": "Т", "code": "1058", "features": ["straight", "organic"]}, {"char": "У", "code": "1059", "features": ["curve", "organic"]}, {"char": "Ф", "code": "1060", "features": ["straight", "organic"]}, {"char": "Х", "code": "1061", "features": ["organic"]}, {"char": "Ц", "code": "1062", "features": ["curve", "organic"]}, {"char": "Ч", "code": "1063", "features": ["curve", "straight", "organic"]}, {"char": "Ш", "code": "1064", "features": ["curve", "organic"]}, {"char": "Щ", "code": "1065", "features": ["curve", "organic"]}, {"char": "Ъ", "code": "1066", "features": ["curve", "organic"]}, {"char": "Ы", "code": "1067", "features": ["curve", "straight", "organic"]}, {"char": "Ь", "code": "1068", "features": ["curve", "organic"]}, {"char": "Э", "code": "1069", "features": ["organic"]}, {"char": "Ю", "code": "1070", "features": ["straight", "organic"]}, {"char": "Я", "code": "1071", "features": ["organic"]}, {"char": "A", "code": "65", "features": ["straight", "organic"]}, {"char": "B", "code": "66", "features": ["organic"]}, {"char": "C", "code": "67", "features": ["organic"]}, {"char": "D", "code": "68", "features": ["straight"]}, {"char": "E", "code": "69", "features": ["organic"]}, {"char": "F", "code": "70", "features": ["straight", "organic"]}, {"char": "G", "code": "71", "features": ["organic"]}, {"char": "H", "code": "72", "features": ["organic"]}, {"char": "I", "code": "73", "features": ["straight", "organic", "dot"]}, {"char": "J", "code": "74", "features": ["curve", "straight", "organic", "dot"]}, {"char": "K", "code": "75", "features": ["straight", "organic"]}, {"char": "L", "code": "76", "features": ["curve", "straight", "organic"]}, {"char": "M", "code": "77", "features": ["straight", "organic"]}, {"char": "N", "code": "78", "features": ["organic"]}, {"char": "O", "code": "79", "features": ["organic"]}, {"char": "P", "code": "80", "features": ["straight", "organic"]}, {"char": "Q", "code": "81", "features": ["organic"]}, {"char": "R", "code": "82", "features": ["organic"]}, {"char": "S", "code": "83", "features": ["curve", "organic"]}, {"char": "T", "code": "84", "features": ["straight", "organic"]}, {"char": "U", "code": "85", "features": ["curve", "organic"]}, {"char": "V", "code": "86", "features": ["curve", "organic"]}, {"char": "W", "code": "87", "features": ["curve", "organic"]}, {"char": "X", "code": "88", "features": ["organic"]}, {"char": "Y", "code": "89", "features": ["organic"]}, {"char": "Z", "code": "90", "features": ["straight", "organic"]}]};
(() => {
  const root=document.querySelector('#forms');
  if(!root)return;
  const data=BUKMI_SYSTEM;
  const forms=new Map(data.forms.map(form=>[form.id,form]));
  const glyphs=new Map(data.glyphs.map(glyph=>[glyph.code,glyph]));
  const sourceButtons=[...root.querySelectorAll('[data-form]')];
  const glyphButtons=[...root.querySelectorAll('[data-glyph]')];
  const map=root.querySelector('#system-map');
  const inspector=root.querySelector('.system-inspector');
  const all=root.querySelector('#system-show-all');
  let component='all',selected=String('J'.codePointAt(0));
  const defaults={curve:'J',dot:'Ё',straight:'Т',organic:'П'};
  function update(){
    const glyph=glyphs.get(selected);
    const kind=component==='all'?(glyph.features.includes('curve')?'curve':glyph.features[0]):component;
    const form=forms.get(kind);
    map.dataset.component=component;
    inspector.dataset.component=kind;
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
    root.querySelector('#inspector-source').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${form.view}" aria-hidden="true"><path fill="${form.color}" d="${form.path}"/></svg>`;
    root.querySelector('#inspector-title').textContent=`${form.name} в ${glyph.char}`;
    let note=form.note;
    if(kind==='curve'&&glyph.char==='J')note='В J изгиб отражён зеркально: вертикаль переходит в нижнюю дугу и диагональное окончание.';
    if(kind==='curve'&&glyph.char==='L')note='В L штрих поворачивает внизу и продолжается горизонтально. Диагональное окончание исходной формы адаптировано к прямому углу.';
    if(kind==='dot')note=glyph.char==='Ё'?'В Ё округлая точка повторяется дважды над основным силуэтом.':`В ${glyph.char} точка располагается отдельно от основного силуэта. Её размер и контур подстроены под букву.`;
    if(kind==='organic'&&'ОO'.includes(glyph.char))note=`В ${glyph.char} мягкий пластичный контур расширен и замкнут в цельный овал.`;
    root.querySelector('#inspector-note').textContent=note;
    if(component==='all')root.querySelector('#system-selection').textContent='Показаны все четыре формы. Нажми на элемент сверху, чтобы выделить только его.';
    else{
      const matching=data.glyphs.filter(item=>item.features.includes(component)).map(item=>item.char);
      root.querySelector('#system-selection').textContent=`${form.name}: цветом выделены участки в ${matching.length} буквах. Все буквы остаются на карте; приглушённые можно тоже выбрать.`;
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
    const glyph=glyphs.get(selected);
    if(component!=='all'&&!glyph.features.includes(component))component=glyph.features[0];
    update();
    inspector.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }));
  update();
})();
