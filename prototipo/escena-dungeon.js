// Dibujo de la dungeon: el personaje, los enemigos y la cueva. Solo pinta lo que recibe.
(function () {
  const { preparar, dibujarArma } = Forja.escena;
  const TAU = Math.PI * 2;
  const calma = matchMedia('(prefers-reduced-motion: reduce)');
  const SUELO = 62;
  const CUEVAS = {
    galeria: { pared: '#a8703f', lejos: '#8a5632', fondo: '#4d2c26', suelo: '#6b4030', suelo2: '#80503a', luz: '#ffc873' },
    nido: { pared: '#6c4a8f', lejos: '#553877', fondo: '#291a3f', suelo: '#3d2857', suelo2: '#4d356b', luz: '#b6ec4f' },
  };

  const elipse = (g, c, x, y, a, b, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
  const caja = (g, c, x, y, w, h, r) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const forma = (g, c, puntos) => { g.fillStyle = c; g.beginPath(); puntos.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); };
  const linea = (g, c, ancho, puntos) => { g.strokeStyle = c; g.lineWidth = ancho; g.lineCap = g.lineJoin = 'round'; g.beginPath(); puntos.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); };

  function cueva(g, m, id, avance, t) {
    const c = CUEVAS[id];
    g.fillStyle = c.pared; g.fillRect(-m.x, -m.y, m.x * 2, m.y * 2);
    const capa = (color, alto, paso, v, puntas) => {
      const d = (avance * v) % paso; g.fillStyle = color; g.beginPath(); g.moveTo(-m.x - paso, SUELO + 6);
      for (let x = -Math.ceil(m.x / paso) * paso - paso, i = 0; x < m.x + paso * 2; x += paso, i++) {
        const k = Math.abs(Math.round((x + avance * v - d) / paso)) % 3;
        g.quadraticCurveTo(x - d + paso * 0.25, -alto - k * 9, x - d + paso / 2, puntas ? -alto - 26 : -alto);
        g.quadraticCurveTo(x - d + paso * 0.75, -alto + k * 7, x - d + paso, -alto + 24);
      }
      g.lineTo(m.x + paso, SUELO + 6); g.fill();
    };
    capa(c.lejos, 62, 130, 12, false); capa(c.fondo, 30, 170, 26, false);
    // Techo con estalactitas
    g.fillStyle = c.fondo; g.fillRect(-m.x, -m.y, m.x * 2, m.y - 112);
    const d = (avance * 40) % 90;
    for (let x = -Math.ceil(m.x / 90) * 90 - 90; x < m.x + 180; x += 90) forma(g, c.fondo, [[x - d - 26, -114], [x - d + 26, -114], [x - d + 4, -84 + (Math.abs(x / 90) % 2) * 12]]);
    // Luz: antorchas o huevos brillantes
    for (let x = -Math.ceil(m.x / 180) * 180 - 180; x < m.x + 360; x += 180) {
      const px = x - ((avance * 40) % 180), late = calma.matches ? 1 : 1 + Math.sin(t * 6 + x) * 0.08;
      g.globalAlpha = 0.16; elipse(g, c.luz, px, -40, 52 * late, 52 * late); g.globalAlpha = 0.25; elipse(g, c.luz, px, -40, 28 * late, 28 * late); g.globalAlpha = 1;
      if (id === 'galeria') { caja(g, '#3a201c', px - 3, -36, 6, 26, 2); forma(g, '#ff8a2e', [[px - 8, -36], [px, -58 * late], [px + 8, -36]]); forma(g, '#ffe08a', [[px - 4, -36], [px, -48 * late], [px + 4, -36]]); }
      else {
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5;
        for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; g.beginPath(); g.moveTo(px, -40); g.lineTo(px + Math.cos(a) * 34, -40 + Math.sin(a) * 34); g.stroke(); }
        for (const r of [13, 24]) { g.beginPath(); for (let i = 0; i <= 6; i++) { const a = (i / 6) * TAU; g.lineTo(px + Math.cos(a) * r, -40 + Math.sin(a) * r); } g.stroke(); }
      }
    }
    g.fillStyle = c.suelo; g.fillRect(-m.x, SUELO - 6, m.x * 2, m.y * 2);
    for (let x = -Math.ceil(m.x / 70) * 70 - 70, i = 0; x < m.x + 140; x += 70, i++) elipse(g, c.suelo2, x - ((avance * 70) % 70), SUELO + 16 + (Math.abs(x / 70) % 2) * 18, 22, 4);
  }

  function heroe(g, arma, golpe, andando, t) {
    const paso = andando && !calma.matches ? Math.sin(t * 11) : 0;
    elipse(g, 'rgba(20,5,20,.35)', 0, SUELO + 3, 34, 6);
    g.save(); g.translate(golpe < 0.3 ? 9 * (1 - golpe / 0.3) : 0, -Math.abs(paso) * 3);
    caja(g, '#4b2a22', -17 + paso * 6, SUELO - 20, 15, 22, 5); caja(g, '#5d362a', 2 - paso * 6, SUELO - 20, 16, 22, 5);
    caja(g, '#2f6f9f', -23, SUELO - 62, 46, 48, 15); caja(g, '#25587f', -23, SUELO - 40, 46, 26, 12);
    caja(g, '#e0a63c', -23, SUELO - 29, 46, 7, 2);
    elipse(g, '#f0b48c', 3, SUELO - 72, 19, 17);
    g.fillStyle = '#d9622b'; g.beginPath(); g.moveTo(-16, SUELO - 72); g.quadraticCurveTo(-14, SUELO - 36, 6, SUELO - 34); g.quadraticCurveTo(25, SUELO - 42, 23, SUELO - 70); g.quadraticCurveTo(6, SUELO - 58, -16, SUELO - 72); g.fill();
    elipse(g, '#2a0f18', 11, SUELO - 75, 2.4, 3); elipse(g, '#e39a72', 18, SUELO - 70, 6, 4.5);
    g.fillStyle = '#aeb9c9'; g.beginPath(); g.arc(2, SUELO - 78, 21, Math.PI, 0); g.fill(); caja(g, '#7d889c', -21, SUELO - 81, 47, 6, 3);
    forma(g, '#fff1e4', [[-15, SUELO - 86], [-30, SUELO - 104], [-5, SUELO - 95]]); forma(g, '#fff1e4', [[10, SUELO - 96], [30, SUELO - 106], [20, SUELO - 86]]);
    // Brazo y arma
    const giro = golpe < 0.12 ? -1.15 + (golpe / 0.12) * 1.5 : golpe < 0.4 ? 0.35 - ((golpe - 0.12) / 0.28) * 1.5 : -1.15;
    g.translate(8, SUELO - 48); g.rotate(giro);
    caja(g, '#25587f', -5, -7, 24, 14, 7); elipse(g, '#f0b48c', 21, 0, 7.5, 7.5);
    if (arma) { g.save(); g.translate(64, 0); g.scale(0.38, 0.38); dibujarArma(g, arma); g.restore(); elipse(g, '#f0b48c', 21, 0, 6, 6); }
    g.restore();
  }

  // Cada enemigo se dibuja con los pies en y = 0 y mirando a la izquierda.
  const ENEMIGOS = {
    lobo(g, t) {
      const p = Math.sin(t * 5) * 2;
      linea(g, '#59606f', 9, [[30, -26], [48, -40 + p]]);
      for (const [x, c] of [[-14, '#59606f'], [24, '#59606f'], [-20, '#767f92'], [18, '#767f92']]) caja(g, c, x, -20, 9, 20, 4);
      elipse(g, '#767f92', 4, -27, 31, 15); elipse(g, '#8f99ad', 0, -32, 24, 8);
      forma(g, '#59606f', [[-26, -46], [-22, -64 + p], [-12, -48]]);
      elipse(g, '#767f92', -26, -38 + p * 0.5, 17, 14); forma(g, '#8f99ad', [[-34, -44], [-56, -32], [-34, -26]]);
      elipse(g, '#2a0f18', -54, -33, 4, 3.5); elipse(g, '#ffc53d', -31, -42, 3.2, 3.2);
      forma(g, '#fff', [[-48, -29], [-44, -21], [-41, -28]]);
    },
    esqueleto(g, t) {
      const c = '#f0e3cb', p = Math.sin(t * 4) * 2;
      linea(g, c, 6, [[-6, -28], [-10, -14], [-8, -1]]); linea(g, c, 6, [[6, -28], [9, -14], [9, -1]]);
      linea(g, c, 6, [[0, -30], [0, -58]]); for (const y of [-54, -46, -38]) linea(g, c, 4, [[-13, y + 3], [0, y], [13, y + 3]]);
      linea(g, c, 5, [[-12, -54], [-28, -44 + p], [-36, -56 + p]]); linea(g, '#a8895f', 6, [[-36, -40 + p], [-42, -88 + p]]);
      linea(g, c, 5, [[12, -54], [22, -40]]);
      elipse(g, c, -1, -76, 16, 15); caja(g, c, -11, -68, 18, 12, 4);
      elipse(g, '#4d2c26', -8, -76, 4.5, 5.5); elipse(g, '#4d2c26', 5, -76, 4.5, 5.5);
      elipse(g, '#ff7a2e', -9, -76, 1.8, 1.8); elipse(g, '#ff7a2e', 4, -76, 1.8, 1.8);
      for (const x of [-7, -2, 3]) linea(g, '#a8895f', 1.5, [[x, -62], [x, -57]]);
    },
    arana(g, t) {
      for (const lado of [-1, 1]) for (let i = 0; i < 4; i++) { const p = Math.sin(t * 7 + i * 2) * 2; linea(g, '#2b1838', 5, [[lado * 8, -26], [lado * (26 + i * 6), -52 + i * 9 + p], [lado * (34 + i * 9), 0]]); }
      elipse(g, '#3c2350', 16, -36, 25, 22); elipse(g, '#a9dc45', 18, -42, 8, 6); elipse(g, '#a9dc45', 28, -32, 5, 4);
      elipse(g, '#52316b', -14, -28, 17, 14);
      for (const [x, y, r] of [[-22, -32, 3.5], [-14, -35, 3], [-25, -25, 2.5]]) elipse(g, '#ff4f7b', x, y, r, r);
      linea(g, '#fff1e4', 3, [[-24, -18], [-27, -10]]); linea(g, '#fff1e4', 3, [[-16, -16], [-17, -8]]);
    },
    diablillo(g, t) {
      const p = Math.sin(t * 6) * 3; g.translate(0, -8 + p);
      forma(g, '#7c3fae', [[14, -44], [50, -66 - p], [42, -44], [48, -28], [16, -30]]);
      linea(g, '#9a56cf', 4, [[10, -16], [30, -8], [34, -20]]);
      caja(g, '#9a56cf', -13, -42, 28, 34, 12); caja(g, '#9a56cf', -10, -12, 8, 12, 3); caja(g, '#9a56cf', 4, -12, 8, 12, 3);
      elipse(g, '#b07be0', -3, -54, 19, 17);
      forma(g, '#fff1e4', [[-16, -64], [-24, -86], [-6, -70]]); forma(g, '#fff1e4', [[4, -70], [16, -88], [14, -64]]);
      elipse(g, '#ffc53d', -11, -55, 4, 5); elipse(g, '#ffc53d', 3, -55, 4, 5); elipse(g, '#2a0f18', -12, -55, 1.8, 3); elipse(g, '#2a0f18', 2, -55, 1.8, 3);
      linea(g, '#2a0f18', 2, [[-12, -45], [-4, -43], [4, -46]]);
    },
    golem(g, t) {
      const p = Math.sin(t * 2) * 2;
      caja(g, '#565f63', -34, -34, 26, 34, 8); caja(g, '#4a5256', 10, -34, 28, 34, 8);
      caja(g, '#4a5256', 30, -98 + p, 30, 66, 13);
      caja(g, '#7b868a', -44, -110 + p, 88, 82, 22); caja(g, '#656f73', -44, -62 + p, 88, 34, 18);
      forma(g, '#949fa2', [[-34, -100 + p], [4, -106 + p], [-4, -84 + p], [-30, -80 + p]]);
      linea(g, '#ffc53d', 3, [[10, -92 + p], [20, -76 + p], [12, -66 + p], [24, -50 + p]]);
      caja(g, '#7b868a', -36, -140 + p, 54, 38, 13); caja(g, '#565f63', -36, -118 + p, 54, 15, 8);
      elipse(g, '#ffc53d', -25, -122 + p, 6, 4.5); elipse(g, '#ffc53d', -5, -122 + p, 6, 4.5);
      elipse(g, '#7ea53c', 4, -140 + p, 17, 6); elipse(g, '#7ea53c', 32, -108 + p, 14, 6);
      caja(g, '#8b969a', -66, -92 + p, 30, 50, 13); caja(g, '#7b868a', -72, -54 + p, 36, 34, 12);
    },
  };

  function barra(g, x, y, ancho, valor, color) { caja(g, '#2a0f18', x - ancho / 2 - 2, y - 2, ancho + 4, 10, 5); if (valor > 0.02) caja(g, color, x - ancho / 2, y, ancho * valor, 6, 3); }

  // e: {zona, arma, enemigo, camino 0..1, golpe y recibido: segundos desde el último, vida, vidaEnemigo}
  let recorrido = 0, antes = 0;
  function pintar(lienzo, e, t) {
    const { g, w, h } = preparar(lienzo), andando = e.camino < 1;
    if (andando && !calma.matches) recorrido += Math.min(0.05, t - antes);
    antes = t;
    const s = Math.min(w / 330, h / 205);
    g.translate(w / 2, h * 0.63); g.scale(s, s);
    cueva(g, { x: w / 2 / s + 2, y: h / s }, e.zona, recorrido, t);
    g.save(); g.translate(-62, 0); heroe(g, e.arma, e.golpe ?? 9, andando, t); g.restore();
    const grande = e.enemigo === 'golem', x = (grande ? 74 : 66) + (1 - e.camino) * 190;
    const tocado = e.golpe < 0.22, embiste = e.recibido < 0.25 ? -16 * (1 - e.recibido / 0.25) : 0;
    elipse(g, 'rgba(20,5,20,.35)', x, SUELO + 3, grande ? 64 : 38, 6);
    g.save(); g.translate(x + embiste + (tocado ? 5 : 0), SUELO); if (grande) g.scale(0.94, 0.94);
    ENEMIGOS[e.enemigo](g, calma.matches ? 0 : t); g.restore();
    if (tocado) {
      const k = e.golpe / 0.22, cx = x - (grande ? 44 : 22), cy = SUELO - (grande ? 62 : 36);
      for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + 0.3; linea(g, '#fff2b0', 3.5 * (1 - k) + 0.5, [[cx + Math.cos(a) * (8 + k * 14), cy + Math.sin(a) * (8 + k * 14)], [cx + Math.cos(a) * (16 + k * 20), cy + Math.sin(a) * (16 + k * 20)]]); }
    }
    if (!andando && !grande) barra(g, x, SUELO - 104, 58, e.vidaEnemigo, '#ff5b3e');
  }

  Forja.cueva = { pintar };
})();
