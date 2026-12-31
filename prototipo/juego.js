// Une las reglas con la pantalla. Fases: elegir -> calentar -> golpear -> templar -> resultado.
{
  const { contenido: C, reglas: R, escena: E } = Forja;
  const $ = id => document.getElementById(id);
  const CLAVE = 'forja-v1';
  const RITMO = { subida: 0.42, enfriado: 14, vaiven: 1.9, golpe: 0.32, templado: 1.5 };

  // Lo que se guarda
  const guardado = (() => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } })();
  let inventario = { ...C.inventarioInicial, ...guardado.inventario };
  let armas = guardado.armas || [];
  let sonido = guardado.sonido !== false;
  let diseno = { forma: 'espada', metal: 'hierro', especial: 'escama', ...guardado.diseno };
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ inventario, armas, sonido, diseno })); } catch { /* sin almacenamiento se juega igual */ } };

  // Lo que dura una fabricación
  let fase, reloj, pieza;
  const piezaNueva = () => ({ calor: 0, notaCalor: 0, golpes: [], muescas: [], soplando: false, golpeEn: -1, martilloT: 0, marcaT: 0.5, recorrido: 0 });

  let audio;
  function sonar(tipo, nota = 1) {
    if (!sonido) return;
    try {
      audio = audio || new AudioContext();
      const t = audio.currentTime;
      const tonos = tipo === 'golpe' ? [820 + 420 * nota, 1910 + 500 * nota, 3170] : [523, 784, 1047];
      tonos.forEach((f, i) => {
        const o = audio.createOscillator(), v = audio.createGain(), ini = t + (tipo === 'golpe' ? 0 : i * 0.11);
        o.type = tipo === 'golpe' ? 'square' : 'triangle'; o.frequency.value = f;
        v.gain.setValueAtTime(tipo === 'golpe' ? 0.07 / (i + 1) : 0.14, ini);
        v.gain.exponentialRampToValueAtTime(0.0001, ini + (tipo === 'golpe' ? 0.28 : 0.5));
        o.connect(v).connect(audio.destination); o.start(ini); o.stop(ini + 0.55);
      });
    } catch { /* sin audio */ }
  }
  const vibrar = ms => { try { navigator.vibrate?.(ms); } catch { /* no disponible */ } };

  const ICONOS = {
    hierro: '<path d="M4 21 9 11h15l4 10z" fill="#a3a9b3"/><path d="M4 21h24v4H4z" fill="#737987"/>',
    acero: '<path d="M4 21 9 11h15l4 10z" fill="#e6f0f6"/><path d="M4 21h24v4H4z" fill="#9db0bf"/>',
    escama: '<path d="M16 3c9 6 11 13 8 19-2 4-5 6-8 7-3-1-6-3-8-7C5 16 7 9 16 3z" fill="#ff7a2e"/><path d="M16 9c4 4 5 9 0 16-5-7-4-12 0-16z" fill="#ffd07a"/>',
    cristal: '<path d="m16 2 8 10-8 18-8-18z" fill="#7fe3ff"/><path d="m16 2 8 10-8 18z" fill="#3fa9d6"/>',
    colmillo: '<path d="M8 5c8-3 15 0 16 4 0 9-4 16-13 20 2-8 1-16-3-24z" fill="#f1efcf"/><path d="M15 23c4-4 6-8 7-13 1 8-3 15-11 19z" fill="#b6ec4f"/>',
    ninguno: '<circle cx="16" cy="16" r="10" fill="none" stroke="#c99a94" stroke-width="3"/><path d="m9 23 14-14" stroke="#c99a94" stroke-width="3"/>',
    espada: '<path d="M27 4 12 16l4 4L28 5z" fill="#d3dfe8"/><path d="m8 15 9 9-2 2-9-9zM10 20l2 2-6 7-3-3z" fill="#e0a63c"/>',
    maza: '<path d="m4 25 12-12 3 3L7 28z" fill="#e0a63c"/><circle cx="21" cy="11" r="8" fill="#d3dfe8"/><path d="m21 1 3 5h-6zM31 11l-5 3V8zM21 21l-3-5h6z" fill="#a3a9b3"/>',
  };
  const icono = id => `<svg viewBox="0 0 32 32" aria-hidden="true">${ICONOS[id]}</svg>`;
  const nombreMaterial = id => (C.metales[id] || C.especiales[id]).nombre;

  function opciones(campo, tabla, pie) {
    return Object.entries(tabla).map(([id, x]) =>
      `<button type="button" data-campo="${campo}" data-id="${id}" aria-pressed="${diseno[campo] === id}">${icono(id)}<span>${x.nombre}${pie(id, x)}</span></button>`).join('');
  }

  function pintarElegir() {
    $('formas').innerHTML = opciones('forma', C.formas, (id, x) => `<small>${x.uso}</small>`);
    $('metales').innerHTML = opciones('metal', C.metales, (id, x) => `<small>${x.detalle}. Tienes ${inventario[id]}</small>`);
    $('especiales').innerHTML = opciones('especial', C.especiales, id => `<small>${id === 'ninguno' ? 'Gratis' : 'Tienes ' + inventario[id]}</small>`);
    const falta = R.falta(inventario, diseno);
    const danos = C.calidades.map(q => R.crearArma(diseno, q.minimo).dano);
    const efecto = C.especiales[diseno.especial].efecto;
    $('previa').innerHTML = `<b>${R.crearArma(diseno, 1).nombre}</b><span>Daño ${danos[danos.length - 1]} a ${danos[0]}, según cómo la forjes${efecto ? '. ' + efecto : ''}</span>`;
    const gasto = Object.entries(R.coste(diseno)).map(([id, n]) => `${n} de ${nombreMaterial(id).toLowerCase()}`).join(' y ');
    $('empezar').disabled = $('aprendiz').disabled = falta.length > 0;
    $('empezar').textContent = falta.length ? 'Faltan materiales' : 'Forjarla yo';
    $('gasto').textContent = falta.length
      ? 'Te falta ' + falta.map(f => `${f.cantidad} de ${nombreMaterial(f.id).toLowerCase()}`).join(' y ')
      : `Gastas ${gasto}`;
    $('reponer').hidden = !falta.length;
  }

  function cambiarFase(nueva) {
    fase = nueva; reloj = 0;
    document.body.dataset.fase = nueva;
    for (const p of document.querySelectorAll('[data-panel]')) p.hidden = p.dataset.panel !== nueva;
    $('cuenta').textContent = armas.length;
    if (nueva === 'elegir') pintarElegir();
    if (nueva === 'calentar') {
      const [a, b] = C.metales[diseno.metal].zona;
      $('zona').style.cssText = `left:${(a / 1.1) * 100}%;width:${((b - a) / 1.1) * 100}%`;
      $('avisoCalor').textContent = 'Mantén pulsado y suelta en la zona clara';
    }
    if (nueva === 'golpear') { nuevaMarca(); pintarGolpes(); $('avisoGolpe').textContent = 'Golpea cuando el martillo esté sobre el círculo'; }
  }

  function empezar(conAprendiz) {
    if (R.falta(inventario, diseno).length) return;
    inventario = R.gastar(inventario, diseno); guardar();
    pieza = piezaNueva();
    if (!conAprendiz) return cambiarFase('calentar');
    pieza.aprendiz = true; pieza.calor = 0.75;
    cambiarFase('templar');
  }

  function soplar(si) {
    if (fase !== 'calentar' || pieza.soplando === si) return;
    pieza.soplando = si;
    $('fuelle').classList.toggle('activo', si);
    if (si) return;
    if (pieza.calor < 0.25) { $('avisoCalor').textContent = 'Aún está frío. Mantén pulsado un poco más'; return; }
    pieza.notaCalor = R.puntuarCalor(pieza.calor, diseno.metal);
    pieza.calorInicial = pieza.calor;
    cambiarFase('golpear');
  }

  function nuevaMarca() {
    let t; do t = 0.15 + Math.random() * 0.7; while (Math.abs(t - pieza.marcaT) < 0.18);
    pieza.marcaT = t;
  }

  function pintarGolpes() {
    $('golpes').innerHTML = Array.from({ length: C.golpes }, (_, i) => {
      const n = pieza.golpes[i];
      return `<i class="${n === undefined ? '' : n >= 0.75 ? 'bien' : n >= 0.4 ? 'medio' : 'mal'}"></i>`;
    }).join('');
  }

  function golpear() {
    if (fase !== 'golpear' || pieza.golpeEn >= 0) return;
    pieza.golpeEn = 0;
    const d = pieza.martilloT - pieza.marcaT, nota = R.puntuarGolpe(Math.abs(d), reloj / RITMO.enfriado);
    pieza.golpes.push(nota);
    pieza.muescas.push({ t: pieza.martilloT, e: 1 - nota });
    const x = (pieza.martilloT - 0.5) * E.largoActual(diseno.forma, (pieza.golpes.length - 1) / C.golpes);
    E.chisporrotear(x, E.alturaPieza - 14, Math.round(10 + nota * 34), nota > 0.75 ? '#fff2b0' : '#ff9a3c');
    sonar('golpe', nota); vibrar(nota > 0.75 ? 35 : 15);
    $('avisoGolpe').textContent = nota >= 0.75 ? '¡En el punto!' : Math.abs(d) > 0.16 ? 'Desviado: deja una muesca' : 'Casi';
    pintarGolpes();
  }

  function terminar() {
    const nota = pieza.aprendiz ? C.puntuacionAprendiz : R.puntuacionFinal(pieza.notaCalor, pieza.golpes);
    const arma = { ...R.crearArma(diseno, nota), muescas: pieza.muescas.map(m => ({ t: +m.t.toFixed(3), e: +m.e.toFixed(2) })) };
    armas = [arma, ...armas].slice(0, 30); guardar();
    const q = R.calidad(nota), efecto = C.especiales[arma.especial].efecto;
    $('calidad').textContent = q.nombre; $('calidad').className = q.id;
    $('nombreArma').textContent = arma.nombre;
    $('datosArma').textContent = `Daño ${arma.dano}${efecto ? '. ' + efecto : ''}`;
    const media = pieza.aprendiz ? 0 : pieza.golpes.reduce((a, b) => a + b, 0) / C.golpes;
    $('notas').innerHTML = pieza.aprendiz ? '<p>La ha hecho tu aprendiz: sin riesgo, pero nunca será magistral.</p>'
      : [['Calor', pieza.notaCalor], ['Golpes', media]].map(([n, v]) => `<div><span>${n}</span><u><b style="width:${Math.round(v * 100)}%"></b></u></div>`).join('');
    $('repetir').disabled = R.falta(inventario, diseno).length > 0;
    cambiarFase('resultado'); sonar('fin'); vibrar(60);
  }

  function avanzar(dt) {
    reloj += dt;
    if (fase === 'calentar') {
      pieza.calor = Math.max(0, Math.min(1.1, pieza.calor + dt * (pieza.soplando ? RITMO.subida : -0.12)));
      $('aguja').style.left = (pieza.calor / 1.1) * 100 + '%';
      if (pieza.soplando) $('avisoCalor').textContent = pieza.calor > C.metales[diseno.metal].zona[1] ? '¡Se quema, suelta!' : 'Sube el calor...';
    }
    if (fase === 'golpear') {
      pieza.calor = Math.max(0.32, pieza.calorInicial * (1 - 0.5 * Math.min(1, reloj / RITMO.enfriado)));
      if (pieza.golpeEn < 0) {
        pieza.recorrido += dt / RITMO.vaiven;
        pieza.martilloT = 0.5 - 0.44 * Math.cos(pieza.recorrido * Math.PI);
      } else if ((pieza.golpeEn += dt) > RITMO.golpe) {
        pieza.golpeEn = -1;
        if (pieza.golpes.length >= C.golpes) cambiarFase('templar'); else nuevaMarca();
      }
    }
    if (fase === 'templar') {
      pieza.calor = Math.max(0, pieza.calor - dt * 0.7);
      if (Math.random() < dt * 40) E.vapor((Math.random() - 0.5) * 200, E.alturaPieza);
      if (reloj > RITMO.templado) terminar();
    }
  }

  function vista() {
    const base = { fase, diseno, muescas: [], calor: 0, avance: 1, acabado: 1, fuego: 0.4 };
    if (fase === 'elegir') return base;
    const v = { ...base, calor: pieza.calor, muescas: pieza.muescas, fuego: fase === 'calentar' ? (pieza.soplando ? 1 : 0.55) : 0.35 };
    if (fase === 'calentar') return { ...v, avance: 0, acabado: 0 };
    if (fase === 'golpear') {
      const g = pieza.golpeEn, caida = g < 0 ? 0 : g < 0.07 ? 1 : Math.max(0, 1 - (g - 0.07) / 0.2);
      return { ...v, avance: pieza.golpes.length / C.golpes, acabado: 0, martilloT: pieza.martilloT, marcaT: pieza.marcaT, caida };
    }
    if (fase === 'templar') return { ...v, acabado: Math.min(1, reloj / 1.2) };
    return { ...v, calor: 0 };
  }

  let antes = 0;
  function cuadro(ms) {
    const dt = Math.min(0.05, (ms - antes) / 1000); antes = ms;
    if (!$('armeria').open) avanzar(dt);
    E.pintar($('escena'), vista(), ms / 1000, dt);
    requestAnimationFrame(cuadro);
  }

  function abrirArmeria() {
    $('lista').innerHTML = armas.length
      ? armas.map((a, i) => `<li><canvas data-i="${i}"></canvas><div><b></b><span></span></div></li>`).join('')
      : '<li class="vacia">Todavía no has forjado nada.</li>';
    $('armeria').showModal();
    $('lista').querySelectorAll('canvas').forEach(c => {
      const a = armas[c.dataset.i], [b, s] = c.nextElementSibling.children;
      b.textContent = a.nombre;
      s.textContent = `${C.calidades.find(q => q.id === a.calidad).nombre}. Daño ${a.dano}`;
      E.miniatura(c, a);
    });
  }

  $('taller').addEventListener('click', ev => {
    const b = ev.target.closest('[data-campo]');
    if (!b) return;
    diseno = { ...diseno, [b.dataset.campo]: b.dataset.id }; guardar(); pintarElegir();
    document.querySelector(`[data-campo="${b.dataset.campo}"][data-id="${b.dataset.id}"]`).focus({ preventScroll: true });
  });
  $('empezar').onclick = () => empezar(false);
  $('aprendiz').onclick = () => empezar(true);
  $('repetir').onclick = () => empezar(false);
  $('otra').onclick = () => cambiarFase('elegir');
  $('reponer').onclick = () => { inventario = { ...C.inventarioInicial }; guardar(); pintarElegir(); };
  $('verArmeria').onclick = abrirArmeria;
  $('cerrar').onclick = () => $('armeria').close();
  const pintarSonido = () => { $('sonido').textContent = sonido ? 'Sonido: sí' : 'Sonido: no'; };
  $('sonido').onclick = () => { sonido = !sonido; guardar(); pintarSonido(); };

  const esTecla = ev => ev.key === ' ' || ev.key === 'Enter';
  const fuelle = $('fuelle');
  fuelle.addEventListener('pointerdown', ev => { try { fuelle.setPointerCapture(ev.pointerId); } catch { /* sin captura */ } soplar(true); });
  for (const n of ['pointerup', 'pointercancel', 'blur']) fuelle.addEventListener(n, () => soplar(false));
  fuelle.addEventListener('keydown', ev => { if (esTecla(ev)) { ev.preventDefault(); soplar(true); } });
  fuelle.addEventListener('keyup', ev => { if (esTecla(ev)) soplar(false); });
  fuelle.addEventListener('contextmenu', ev => ev.preventDefault());
  $('martillo').addEventListener('pointerdown', golpear);
  $('martillo').addEventListener('keydown', ev => { if (esTecla(ev) && !ev.repeat) { ev.preventDefault(); golpear(); } });
  $('escena').addEventListener('pointerdown', golpear);

  Forja.estado = () => ({ fase, pieza, inventario, armas });
  pintarSonido(); cambiarFase('elegir'); requestAnimationFrame(cuadro);
}
