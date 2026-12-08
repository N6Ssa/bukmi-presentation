(() => {
  const canvas = document.querySelector('.floral-wind');
  if (!canvas) return;
  const hero = canvas.closest('.hero');
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return;
  const image = new Image();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  // Positions of flower heads in the approved painting, in image coordinates.
  // Each field fades below the head, keeping the base of its stem still.
  const flowers = [
    [.18,.12,.055,.07,6.5,6.8,0], [.59,.09,.05,.075,5,7.6,1],
    [.74,.045,.045,.07,6,6.1,2], [.35,.19,.042,.07,4,5.9,3],
    [.48,.185,.055,.08,6.5,7.2,4], [.4,.27,.05,.07,7,6.5,1.5],
    [.35,.34,.055,.08,7,7.8,2.3], [.52,.34,.055,.08,6,6.3,3.3],
    [.22,.41,.06,.08,7.5,8.1,4.5], [.68,.35,.055,.085,8,7,1.7],
    [.82,.45,.05,.07,6,6.4,2.8], [.38,.45,.06,.07,7,7.4,4.1],
    [.66,.51,.06,.08,7,8,0.5], [.33,.58,.055,.07,6,6.7,2.1],
    [.13,.58,.05,.07,5,7.2,3.6], [.8,.57,.06,.08,7,7.6,1.1],
    [.43,.75,.055,.08,6,7.3,2.6], [.64,.84,.065,.09,6,8.2,4.8],
    [.84,.86,.06,.08,6,6.9,3.4], [.12,.75,.05,.07,5,7.7,0.7]
  ];
  let grid, raf = 0, visible = true, lastPaint = -Infinity;
  let elapsed = 0, lastTick = null;

  function resize() {
    if (!image.naturalWidth) return;
    const { width, height } = hero.getBoundingClientRect();
    // CSS-sized rendering avoids needless GPU/memory use on high-DPI phones.
    const density = Math.min(1, Math.sqrt(1400000 / (width * height)));
    canvas.width = Math.max(1, Math.round(width * density));
    canvas.height = Math.max(1, Math.round(height * density));
    const w = canvas.width, h = canvas.height;
    const scale = Math.max(w / image.width, h / image.height);
    const sw = w / scale, sh = h / scale;
    const sx = (image.width - sw) / 2, sy = (image.height - sh) * .55;
    const cols = 26, rows = Math.min(96, Math.ceil(h / 12));
    const cellW = w / cols, cellH = h / rows;
    const sourceW = sw / cols, sourceH = sh / rows;
    const weights = [];
    for (let row = 0; row < rows; row++) {
      const y = (sy + (row + .5) * sourceH) / image.height;
      for (let col = 0; col <= cols; col++) {
        const x = (sx + col * sourceW) / image.width;
        weights.push(flowers.map(([cx, cy, rx, ry, amplitude]) => {
          const dx = (x - cx) / rx, dy = (y - cy) / ry;
          return Math.exp(-.5 * (dx * dx + dy * dy)) * amplitude * scale;
        }));
      }
    }
    grid = { w, h, sx, sy, sw, sh, cols, rows, cellW, cellH, sourceW, sourceH, weights };
    draw(elapsed);
  }

  function draw(time) {
    if (!grid) return;
    const {w,h,sx,sy,sw,sh,cols,rows,cellW,cellH,sourceW,sourceH,weights} = grid;
    if (reducedMotion.matches) {
      context.drawImage(image, sx, sy, sw, sh, 0, 0, w, h);
    } else {
      const waves = flowers.map(f => Math.sin(time * Math.PI * 2 / f[5] + f[6]));
      let index = 0;
      for (let row = 0; row < rows; row++) {
        const displacements = [];
        for (let col = 0; col <= cols; col++, index++) {
          let displacement = 0;
          for (let k = 0; k < flowers.length; k++) displacement += weights[index][k] * waves[k];
          // Leave the edges fixed to avoid exposing the background behind the painting.
          displacements.push(displacement * Math.min(1, col, cols-col));
        }
        for (let col = 0; col < cols; col++) {
          const left = col * cellW + displacements[col];
          const right = (col+1) * cellW + displacements[col+1];
          context.drawImage(image, sx+col*sourceW, sy+row*sourceH, sourceW, sourceH,
            left, row*cellH, right-left+.35, cellH+.35);
        }
      }
    }
    canvas.classList.add('is-painted');
  }

  function tick(now) {
    raf = 0;
    if (!visible || document.hidden || reducedMotion.matches) { lastTick = null; return; }
    if (lastTick !== null) elapsed += Math.min((now-lastTick)/1000,.1);
    lastTick = now;
    if (now-lastPaint >= 1000/24) { draw(elapsed); lastPaint=now; }
    raf = requestAnimationFrame(tick);
  }
  function updatePlayback() {
    cancelAnimationFrame(raf); raf=0; lastTick=null;
    if (reducedMotion.matches) draw(elapsed);
    else if (visible && !document.hidden && grid) raf=requestAnimationFrame(tick);
  }
  const observer = new IntersectionObserver(entries => {
    visible=entries[0].isIntersecting; updatePlayback();
  });
  observer.observe(hero);
  new ResizeObserver(resize).observe(hero);
  reducedMotion.addEventListener('change', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  image.onload = () => { resize(); updatePlayback(); };
  // Drawing a local image into Canvas2D also works when opening index.html directly.
  image.src = new URL('garden-approved.png', document.currentScript.src).href;
})();
