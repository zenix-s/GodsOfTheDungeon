// Dibujo del taller y de las armas en canvas. Recibe un estado y lo pinta; no decide nada del juego.
(function () {
  const C = Forja.contenido;
  const TAU = Math.PI * 2;
  const mezcla = (a, b, k) => a + (b - a) * k;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mezclaColor = (a, b, k) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(mezcla(v, y[i], k)))})`; };
  const BRASA = [[0, null], [0.3, '#8f2415'], [0.6, '#f0561d'], [0.8, '#ffb62e'], [1.1, '#fffbe0']];

  function colorMetal(base, calor) {
    for (let i = 1; i < BRASA.length; i++) if (calor <= BRASA[i][0]) {
      const [a, ca] = BRASA[i - 1], [b, cb] = BRASA[i];
      return mezclaColor(ca || base, cb, (calor - a) / (b - a));
    }
    return '#fffbe0';
  }

  const largoActual = (forma, avance) => mezcla(120, C.formas[forma].largo, avance);

  // p: {forma, metal, especial, avance 0..1, calor, muescas, acabado 0..1}
  function dibujarArma(g, p) {
    const f = C.formas[p.forma], L = largoActual(p.forma, p.avance), N = 90;
    const base = C.metales[p.metal].color, esp = C.especiales[p.especial].color;
    const alto = t => mezcla(19 * Math.min(1, Math.min(t, 1 - t) * 18 + 0.55), f.perfil(t), p.avance);
    const muesca = t => (p.muescas || []).reduce((s, m) => s + m.e * 7 * Math.exp(-(((t - m.t) / 0.035) ** 2)), 0);
    const X = t => (t - 0.5) * L;
    const contorno = (arriba, abajo) => {
      g.beginPath();
      for (let i = 0; i <= N; i++) { const t = i / N; g.lineTo(X(t), arriba(t)); }
      for (let i = N; i >= 0; i--) { const t = i / N; g.lineTo(X(t), abajo(t)); }
      g.closePath();
    };
    const sup = t => -Math.max(0.5, alto(t) - Math.min(muesca(t), alto(t) * 0.6));
    contorno(sup, t => alto(t));
    if (p.calor > 0.3) { g.strokeStyle = `rgba(255,120,30,${0.25 * Math.min(1, p.calor)})`; g.lineWidth = 16; g.lineJoin = 'round'; g.stroke(); }
    g.fillStyle = colorMetal(base, p.calor); g.fill();
    contorno(t => alto(t) * 0.1, t => alto(t));
    g.fillStyle = `rgba(40,10,20,${0.32 - 0.14 * Math.min(1, p.calor)})`; g.fill();
    contorno(sup, t => sup(t) * 0.72);
    g.fillStyle = 'rgba(255,255,255,.4)'; g.fill();

    const a = p.acabado || 0;
    if (!a) return;
    g.save(); g.globalAlpha *= a;
    const xm = X(f.mango);
    if (p.forma === 'maza') {
      g.strokeStyle = 'rgba(40,20,35,.5)'; g.lineWidth = 3;
      for (const y of [-17, -6, 6, 17]) { g.beginPath(); g.moveTo(X(0.7), y * 0.6); g.quadraticCurveTo(X(0.83), y * 1.5, X(0.96), y * 0.6); g.stroke(); }
    }
    if (esp) {
      if (p.forma === 'espada') {
        g.lineCap = 'round'; g.strokeStyle = esp;
        for (const [w, o] of [[11, 0.25], [4, 1]]) { g.globalAlpha = a * o; g.lineWidth = w; g.beginPath(); g.moveTo(xm + 14, 0); g.lineTo(X(0.86), 0); g.stroke(); }
      } else {
        g.fillStyle = esp;
        for (const [r, o] of [[21, 0.3], [11, 1]]) { g.globalAlpha = a * o; g.beginPath(); g.arc(X(0.83), 0, r, 0, TAU); g.fill(); }
        g.globalAlpha = a; g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(X(0.83) - 4, -4, 3, 0, TAU); g.fill();
      }
      g.globalAlpha = a;
    }
    // Empuñadura
    g.fillStyle = '#5b2f24'; g.beginPath(); g.roundRect(X(0), -8, xm - X(0), 16, 6); g.fill();
    g.strokeStyle = '#8d5138'; g.lineWidth = 3;
    for (let x = X(0) + 9; x < xm - 4; x += 9) { g.beginPath(); g.moveTo(x, -8); g.lineTo(x + 5, 8); g.stroke(); }
    g.fillStyle = '#e0a63c';
    g.beginPath(); g.arc(X(0), 0, 10, 0, TAU); g.fill();
    g.beginPath(); p.forma === 'espada' ? g.roundRect(xm - 5, -31, 11, 62, 5) : g.roundRect(xm - 4, -11, 9, 22, 3); g.fill();
    g.fillStyle = 'rgba(80,25,20,.35)';
    g.beginPath(); p.forma === 'espada' ? g.roundRect(xm - 5, 4, 11, 27, 5) : g.roundRect(xm - 4, 1, 9, 10, 3); g.fill();
    g.restore();
  }

  function preparar(lienzo) {
    const r = lienzo.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1);
    const w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    const g = lienzo.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, r.width, r.height);
    return { g, w: r.width, h: r.height };
  }

  function miniatura(lienzo, arma) {
    const { g, w, h } = preparar(lienzo);
    g.translate(w / 2, h / 2); g.rotate(-0.3); const s = w / 300; g.scale(s, s);
    dibujarArma(g, { ...arma, avance: 1, calor: 0, acabado: 1 });
  }

  // Alturas de la escena, en unidades de dibujo.
  const Y = { hogar: 2, yunque: 62, pieza: 44, muestra: -22 };
  let chispas = [], sacudida = 0;
  const calma = matchMedia('(prefers-reduced-motion: reduce)');

  function chisporrotear(x, y, n, color) {
    if (calma.matches) return;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * Math.random(), v = 90 + Math.random() * 260;
      chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 0.35 + Math.random() * 0.45, g: 620, r: 1.5 + Math.random() * 2, color });
    }
    sacudida = Math.min(7, n / 6);
  }

  function vapor(x, y) {
    if (calma.matches) return;
    chispas.push({ x, y, vx: (Math.random() - 0.5) * 50, vy: -50 - Math.random() * 60, vida: 0.9, g: 0, r: 9 + Math.random() * 13, color: 'rgba(235,225,235,.28)' });
  }

  function taller(g, m, t, fuego) {
    // Pared de ladrillo
    g.fillStyle = '#78281f'; g.fillRect(-m.x, -m.y, m.x * 2, m.y * 2);
    for (let fila = 0, y = 92 - 26; y > -m.y - 26; y -= 26, fila++)
      for (let i = Math.floor(-m.x / 58) - 1; i * 58 < m.x; i++) {
        const x = i * 58 + (fila % 2) * 29, v = Math.abs(Math.sin(i * 12.9 + fila * 78.2) * 43758) % 1;
        g.fillStyle = v > 0.72 ? '#963a2b' : v > 0.3 ? '#8a3126' : '#812c22';
        g.fillRect(x + 1.5, y + 1.5, 55, 23);
      }
    // Suelo
    g.fillStyle = '#3b1822'; g.fillRect(-m.x, 92, m.x * 2, m.y);
    // Resplandor
    const luz = g.createRadialGradient(0, -10, 20, 0, -10, 270);
    luz.addColorStop(0, `rgba(255,150,50,${0.25 + 0.4 * fuego})`); luz.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = luz; g.fillRect(-m.x, -m.y, m.x * 2, m.y * 2);
    // Boca del hogar
    const arco = (r, b) => { g.beginPath(); g.moveTo(-r, b); g.lineTo(-r, -28); g.arc(0, -28, r, Math.PI, 0); g.lineTo(r, b); g.closePath(); };
    arco(146, 92); g.fillStyle = '#5a5f73'; g.fill();
    g.strokeStyle = '#444859'; g.lineWidth = 3;
    for (let i = 1; i < 10; i++) { const a = Math.PI + (i / 10) * Math.PI; g.beginPath(); g.moveTo(Math.cos(a) * 118, -28 + Math.sin(a) * 118); g.lineTo(Math.cos(a) * 146, -28 + Math.sin(a) * 146); g.stroke(); }
    arco(120, 92); g.fillStyle = '#2a0f18'; g.fill();
    g.save(); arco(120, 92); g.clip();
    const llama = (n, alto, color, fase) => {
      g.fillStyle = color; g.beginPath(); g.moveTo(-125, 40);
      for (let i = 0; i < n; i++) {
        const x0 = -125 + (250 / n) * i, x1 = x0 + 250 / n, c = (x0 + x1) / 2;
        const h = alto * (0.55 + 0.45 * Math.cos(c / 90)) * (0.8 + 0.2 * Math.sin(t * 5 + i * 2.1 + fase));
        g.quadraticCurveTo(x0 + 4, 30 - h * 0.5, c + Math.sin(t * 3 + i + fase) * 7, 30 - h);
        g.quadraticCurveTo(x1 - 4, 30 - h * 0.5, x1, 40);
      }
      g.lineTo(125, 95); g.lineTo(-125, 95); g.fill();
    };
    const k = 0.45 + 0.55 * fuego;
    llama(5, 150 * k, '#c9341c', 0); llama(6, 105 * k, '#f3701f', 2); llama(5, 62 * k, '#ffc53d', 4);
    for (let i = 0; i < 15; i++) { g.fillStyle = i % 3 ? '#4a1a1c' : '#d5451f'; g.beginPath(); g.arc(-119 + i * 17, 42 + (i % 2) * 7, 13, 0, TAU); g.fill(); }
    g.fillStyle = '#3a141b'; g.fillRect(-125, 50, 250, 50);
    g.restore();
  }

  function yunque(g) {
    g.fillStyle = 'rgba(20,5,15,.35)'; g.beginPath(); g.ellipse(6, 172, 120, 13, 0, 0, TAU); g.fill();
    g.fillStyle = '#6b3a29'; g.beginPath(); g.roundRect(-62, 136, 124, 36, 5); g.fill();
    g.fillStyle = '#4d2720'; g.fillRect(-62, 154, 124, 9);
    const y = Y.yunque;
    g.fillStyle = '#3c4258'; g.beginPath();
    g.moveTo(-112, y); g.lineTo(98, y); g.quadraticCurveTo(142, y + 2, 164, y + 9); g.quadraticCurveTo(122, y + 32, 66, y + 34);
    g.quadraticCurveTo(38, y + 40, 42, y + 58); g.lineTo(66, y + 76); g.lineTo(-66, y + 76); g.lineTo(-42, y + 58); g.quadraticCurveTo(-38, y + 40, -66, y + 34); g.lineTo(-112, y + 28); g.closePath(); g.fill();
    g.fillStyle = '#8b94ad'; g.beginPath(); g.moveTo(-112, y); g.lineTo(98, y); g.quadraticCurveTo(142, y + 2, 164, y + 9); g.lineTo(96, y + 8); g.lineTo(-112, y + 8); g.closePath(); g.fill();
  }

  function martillo(g, x, caida) {
    // caida: 0 en alto, 1 sobre el metal
    g.save(); g.translate(x, mezcla(-46, 11, caida)); g.rotate(mezcla(0.16, 0, caida));
    g.fillStyle = '#9b5a34'; g.beginPath(); g.roundRect(14, -20, 118, 13, 5); g.fill();
    g.fillStyle = '#70391f'; g.fillRect(18, -13, 110, 5);
    g.fillStyle = '#59617a'; g.beginPath(); g.roundRect(-18, -42, 36, 56, 5); g.fill();
    g.fillStyle = '#8b94ad'; g.beginPath(); g.roundRect(-18, -42, 12, 56, 5); g.fill();
    g.fillStyle = '#c5cddd'; g.fillRect(-20, 8, 40, 8);
    g.restore();
  }

  // e: {fase, diseno, avance, calor, muescas, acabado, martilloT, caida, marcaT, fuego}
  function pintar(lienzo, e, t, dt) {
    const { g, w, h } = preparar(lienzo);
    const s = Math.min(w / 360, h / 330);
    const tiembla = sacudida * Math.sin(t * 90); sacudida *= Math.pow(0.002, dt);
    g.save(); g.translate(w / 2 + tiembla, h * 0.47); g.scale(s, s);
    taller(g, { x: w / 2 / s + 10, y: h / s }, t, e.fuego);
    yunque(g);

    const pieza = { ...e.diseno, avance: e.avance, calor: e.calor, muescas: e.muescas, acabado: e.acabado };
    const L = largoActual(e.diseno.forma, e.avance);
    const y = { elegir: Y.muestra, calentar: Y.hogar + 26, golpear: Y.pieza, templar: Y.pieza, resultado: Y.muestra }[e.fase];
    g.save();
    if (e.fase === 'elegir' || e.fase === 'resultado') {
      const o = g.createRadialGradient(0, y, 10, 0, y, 150);
      o.addColorStop(0, 'rgba(42,15,24,.85)'); o.addColorStop(1, 'rgba(42,15,24,0)');
      g.fillStyle = o; g.fillRect(-160, y - 150, 320, 300);
      g.translate(0, y + (calma.matches ? 0 : Math.sin(t * 1.8) * 4)); g.rotate(-0.42);
      if (e.fase === 'resultado') g.scale(1.08, 1.08);
    } else g.translate(0, y);
    dibujarArma(g, pieza);
    g.restore();

    if (e.fase === 'golpear') {
      const xm = (e.marcaT - 0.5) * L;
      g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.ellipse(xm, Y.pieza, 15, 25, 0, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(42,15,24,.8)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(xm, Y.pieza, 18, 28, 0, 0, TAU); g.stroke();
      martillo(g, (e.martilloT - 0.5) * L, e.caida);
    }
    chispas = chispas.filter(c => (c.vida -= dt) > 0);
    for (const c of chispas) {
      c.vy += c.g * dt; c.x += c.vx * dt; c.y += c.vy * dt;
      g.globalAlpha = Math.min(1, c.vida * 3); g.fillStyle = c.color; g.beginPath(); g.arc(c.x, c.y, c.r, 0, TAU); g.fill();
    }
    g.restore();
  }

  Forja.escena = { pintar, miniatura, chisporrotear, vapor, largoActual, alturaPieza: Y.pieza };
})();
