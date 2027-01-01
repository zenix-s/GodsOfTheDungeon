// Dibujo del taller y de las armas en canvas. Recibe un estado y lo pinta; no decide nada del juego.
(function () {
  const { contenido: C, reglas: R } = Forja;
  const TAU = Math.PI * 2;
  const mezcla = (a, b, k) => a + (b - a) * k;
  const LARGO = 270, MANGO = 0.24;
  const X = t => (t - 0.5) * LARGO;
  const perfil = t => (t < 0.8 ? 14 - (t - MANGO) * 5 : 11.2 * Math.sqrt(Math.max(0, (1 - t) / 0.2)));

  // Colores de los materiales de una parte, uno por unidad, repartidos a lo largo de la pieza.
  function tinte(g, parte, x0, x1) {
    const colores = Object.entries(parte).flatMap(([id, n]) => Array(n).fill(C.materiales[id].color));
    if (!colores.length) return null;
    const d = g.createLinearGradient(x0, 0, x1, 0);
    colores.forEach((c, i) => { d.addColorStop((i + 0.25) / colores.length, c); d.addColorStop((i + 0.75) / colores.length, c); });
    return d;
  }

  // Las partes vacías se dibujan como hueco. calor (0 a 1) tiñe la hoja al rojo.
  function dibujarArma(g, { hoja, mango, nucleo }, calor = 0) {
    const xm = X(MANGO), N = 60;
    const hueco = () => { g.fillStyle = 'rgba(255,241,228,.14)'; g.fill(); g.strokeStyle = 'rgba(255,241,228,.75)'; g.lineWidth = 2; g.setLineDash([6, 5]); g.stroke(); g.setLineDash([]); };
    const contorno = (arriba, abajo) => {
      g.beginPath();
      for (let i = 0; i <= N; i++) { const t = mezcla(MANGO, 1, i / N); g.lineTo(X(t), arriba(t)); }
      for (let i = N; i >= 0; i--) { const t = mezcla(MANGO, 1, i / N); g.lineTo(X(t), abajo(t)); }
      g.closePath();
    };
    const color = tinte(g, hoja, xm, X(1));
    contorno(t => -perfil(t), perfil);
    if (color) {
      g.fillStyle = color; g.fill();
      contorno(() => 0, perfil); g.fillStyle = 'rgba(50,15,35,.28)'; g.fill();
      contorno(t => -perfil(t), t => -perfil(t) * 0.72); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill();
      if (calor > 0) { contorno(t => -perfil(t), perfil); g.globalAlpha = calor; g.fillStyle = '#ffa62e'; g.fill(); g.globalAlpha = 1; }
    } else hueco();

    const puno = tinte(g, mango, X(0), xm);
    g.beginPath(); g.roundRect(X(0), -9, xm - X(0), 18, 6);
    if (puno) {
      g.fillStyle = puno; g.fill();
      g.strokeStyle = 'rgba(50,15,25,.45)'; g.lineWidth = 3;
      for (let x = X(0) + 12; x < xm - 6; x += 9) { g.beginPath(); g.moveTo(x, -9); g.lineTo(x + 5, 9); g.stroke(); }
    } else hueco();

    // Guarda y pomo, con el núcleo engarzado
    g.fillStyle = '#e0a63c';
    g.beginPath(); g.arc(X(0), 0, 10, 0, TAU); g.fill();
    g.beginPath(); g.roundRect(xm - 6, -33, 12, 66, 6); g.fill();
    g.beginPath(); g.arc(xm, 0, 16, 0, TAU); g.fill();
    if (nucleo) {
      const { tipo, calidad } = R.partirNucleo(nucleo), nivel = C.calidades[calidad].nivel;
      g.fillStyle = C.nucleos[tipo].color;
      for (let i = nivel; i > 0; i--) { g.globalAlpha = 0.18; g.beginPath(); g.arc(xm, 0, 13 + i * 8, 0, TAU); g.fill(); }
      g.globalAlpha = 1; g.beginPath(); g.arc(xm, 0, 11, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(xm - 3.5, -3.5, 3, 0, TAU); g.fill();
    } else { g.fillStyle = '#2a0f18'; g.beginPath(); g.arc(xm, 0, 10, 0, TAU); g.fill(); }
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
    dibujarArma(g, arma);
  }

  // Alturas de la escena, en unidades de dibujo.
  const Y = { yunque: 62, pieza: 44, muestra: -22 };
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

  // forjando: null con el arma flotando, o 0 a 1 mientras se forja sobre el yunque
  function pintar(lienzo, arma, forjando, t, dt) {
    const { g, w, h } = preparar(lienzo);
    const s = Math.min(w / 350, h / 250);
    const tiembla = sacudida * Math.sin(t * 90); sacudida *= Math.pow(0.002, dt);
    g.translate(w / 2 + tiembla, h * 0.58); g.scale(s, s);
    taller(g, { x: w / 2 / s + 10, y: h / s }, t, forjando === null ? 0.4 : 1);
    yunque(g);
    g.save();
    if (forjando === null) {
      const o = g.createRadialGradient(0, Y.muestra, 10, 0, Y.muestra, 150);
      o.addColorStop(0, 'rgba(42,15,24,.85)'); o.addColorStop(1, 'rgba(42,15,24,0)');
      g.fillStyle = o; g.fillRect(-160, Y.muestra - 150, 320, 300);
      g.translate(0, Y.muestra + (calma.matches ? 0 : Math.sin(t * 1.8) * 4)); g.rotate(-0.36);
      dibujarArma(g, arma);
    } else {
      g.translate(0, Y.pieza); dibujarArma(g, arma, 0.9 * (1 - forjando));
    }
    g.restore();
    if (forjando !== null) {
      const ciclo = (forjando * 3) % 1;
      martillo(g, mezcla(-20, 90, Math.floor(forjando * 3) / 2), ciclo < 0.6 ? 0 : (ciclo - 0.6) / 0.4);
    }
    chispas = chispas.filter(c => (c.vida -= dt) > 0);
    for (const c of chispas) {
      c.vy += c.g * dt; c.x += c.vx * dt; c.y += c.vy * dt;
      g.globalAlpha = Math.min(1, c.vida * 3); g.fillStyle = c.color; g.beginPath(); g.arc(c.x, c.y, c.r, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  }

  const golpe = n => chisporrotear(mezcla(-20, 90, n / 2), Y.pieza - 14, 34, '#fff2b0');
  Forja.escena = { pintar, miniatura, golpe, preparar, dibujarArma };
})();
