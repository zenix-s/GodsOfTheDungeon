// Une las reglas con la pantalla: guarda el estado, manda órdenes a las reglas y vuelve a pintar.
{
  const { contenido: C, reglas: R, combate: K, dungeon: D, escena: E, cueva: Q } = Forja;
  const $ = id => document.getElementById(id);
  const CLAVE = 'forja-v3', CLAVE_ANTERIOR = 'forja-v2', DURACION = 1.2, VELOCIDAD_DUELO = 2.5;
  const calma = matchMedia('(prefers-reduced-motion: reduce)');

  const guardado = (() => {
    try {
      const actual = JSON.parse(localStorage.getItem(CLAVE));
      if (actual) return actual;
      const { estado, sonido } = JSON.parse(localStorage.getItem(CLAVE_ANTERIOR)) || {};
      return { estado: estado && R.adaptar(estado), sonido };
    } catch { return {}; }
  })();
  let estado = guardado.estado ? R.adaptar(guardado.estado) : R.estadoInicial();
  let ultima = guardado.ultima || Date.now(); // hasta cuándo está contado el farmeo
  let sonido = guardado.sonido !== false;
  const planoVacio = () => ({ hoja: {}, mango: {}, nucleo: null });
  let plano = guardado.plano || planoVacio();
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ estado, sonido, plano, ultima })); } catch { /* sin almacenamiento se juega igual */ } };

  let pestana = 'dungeon', parte = 'hoja', forjando = null, golpes = 0;
  let duelo = null; // {boss, arma, combate, receta, primera, estado, t}: el resultado ya se sabe, falta verlo
  let hallazgos = [];
  let ficha = null; // {id, modo: 'ver' | 'mejorar' | 'desmontar' | 'fin', parte, mensaje, arma, recuperado}

  let audio;
  function sonar(tonos, tipo, paso = 0) {
    if (!sonido) return;
    try {
      audio = audio || new AudioContext();
      tonos.forEach((f, i) => {
        const o = audio.createOscillator(), v = audio.createGain(), ini = audio.currentTime + i * paso;
        o.type = tipo; o.frequency.value = f;
        v.gain.setValueAtTime(tipo === 'square' ? 0.07 / (i + 1) : 0.13, ini);
        v.gain.exponentialRampToValueAtTime(0.0001, ini + 0.35);
        o.connect(v).connect(audio.destination); o.start(ini); o.stop(ini + 0.4);
      });
    } catch { /* sin audio */ }
  }
  const sonidos = { poner: () => sonar([520], 'triangle'), golpe: () => sonar([1180, 2300, 3170], 'square'), fin: () => sonar([523, 784, 1047], 'triangle', 0.1), romper: () => sonar([420, 300, 210], 'triangle', 0.07) };

  const DIBUJOS = {
    hierro: c => `<path d="M4 21 9 11h15l4 10z" fill="${c}"/><path d="M4 21h24v4H4z" fill="#737987"/>`,
    roble: c => `<path d="M5 11h20v11H5z" fill="${c}"/><ellipse cx="25" cy="16.500" rx="4" ry="5.500" fill="#e9bd86"/><path d="M5 15h15M8 19h13" stroke="#7b4722" stroke-width="2"/>`,
    arana: c => `<path d="M6 6c10-3 19 3 20 22-7-9-15-9-20-12-4-3-3-9 0-10z" fill="${c}"/><path d="M9 10c6 0 11 4 13 10" stroke="#fff" stroke-width="2.500" fill="none"/>`,
    cuerno: c => `<path d="M6 24c12 2 20-7 19-21 6 14-2 27-16 26z" fill="${c}"/><path d="m5 22 7 1-1 7-6-1z" fill="#6b4390"/>`,
    colmillo: c => `<path d="M8 5c8-3 15 0 16 4 0 9-4 16-13 20 2-8 1-16-3-24z" fill="${c}"/><path d="M8 5c8-3 15 0 16 4-5 2-11 1-15-1z" fill="#a8546a"/>`,
    hueso: c => `<path d="m10 22 12-12" stroke="${c}" stroke-width="6"/><g fill="${c}"><circle cx="7" cy="21" r="4"/><circle cx="11" cy="25" r="4"/><circle cx="21" cy="7" r="4"/><circle cx="25" cy="11" r="4"/></g>`,
  };
  const iconoMaterial = id => `<svg viewBox="0 0 32 32" aria-hidden="true">${DIBUJOS[id](C.materiales[id].color)}</svg>`;
  function iconoNucleo(clave) {
    const { tipo, calidad } = R.partirNucleo(clave), n = C.calidades[calidad].nivel, c = C.nucleos[tipo].color;
    const puntas = n > 1 ? `<path d="M16 0l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="${c}"/>` : '';
    const mas = n > 2 ? `<path d="m5 5 11 7 11-7-7 11 7 11-11-7-11 7 7-11z" fill="#ffc53d"/>` : '';
    return `<svg viewBox="0 0 32 32" aria-hidden="true">${mas}${puntas}<circle cx="16" cy="16" r="8.500" fill="${c}"/><circle cx="13" cy="13" r="2.500" fill="#fff" opacity=".8"/></svg>`;
  }
  const nombreNucleo = clave => { const { tipo, calidad } = R.partirNucleo(clave); return `${C.nucleos[tipo].nombre} ${C.calidades[calidad].nombre.toLowerCase()}`; };
  const efectosHtml = ef => Object.entries(ef).map(([n, v]) => `<li>${n} <b>${v}</b></li>`).join('');
  const lista = cosas => Object.entries(cosas).map(([id, n]) => `<li>${iconoMaterial(id)}x${n} ${C.materiales[id].nombre}</li>`).join('');
  const queHace = (id, p) => C.materiales[id][p].map((e, i) => (i ? e.toLowerCase() : e)).join(', ');
  const porciento = x => `${Math.round(x * 100)} %`;
  const rango = id => `Rango ${C.materiales[id].rango}`;

  function pintarForja() {
    const v = R.calcular(plano), pega = R.pega(estado, plano), H = C.ajustes.huecos;
    $('nombre').textContent = R.total(plano.hoja) ? v.nombre : 'Arma sin empezar';
    $('dano').textContent = `Daño ${v.dano}`;
    $('tier').textContent = plano.nucleo ? `Núcleo ${C.calidades[R.partirNucleo(plano.nucleo).calidad].nombre.toLowerCase()}: todo x${C.calidades[R.partirNucleo(plano.nucleo).calidad].factor}` : 'Sin núcleo: cifras con tier 1';
    $('efectos').innerHTML = efectosHtml(v.efectos);
    $('partes').innerHTML = Object.entries(C.partes).map(([id, p]) => {
      const puestos = id === 'nucleo' ? (plano.nucleo ? [iconoNucleo(plano.nucleo)] : []) : Object.entries(plano[id]).flatMap(([m, n]) => Array(n).fill(iconoMaterial(m)));
      const huecos = Array.from({ length: H[id] || 1 }, (_, i) => `<i>${puestos[i] || ''}</i>`).join('');
      return `<button type="button" data-parte="${id}" aria-pressed="${parte === id}"><span>${p.nombre}</span><span class="huecos">${huecos}</span></button>`;
    }).join('');
    $('pista').textContent = C.partes[parte].pista;
    if (parte === 'nucleo') {
      const claves = Object.keys(C.calidades).reverse().flatMap(q => Object.keys(C.nucleos).map(t => `${t}:${q}`)).filter(k => estado.nucleos[k] > 0);
      $('estante').innerHTML = claves.map(k => {
        const { tipo, calidad } = R.partirNucleo(k), q = C.calidades[calidad];
        return `<div class="${plano.nucleo === k ? 'puesto' : ''}"><button type="button" data-nucleo="${k}" aria-pressed="${plano.nucleo === k}">${iconoNucleo(k)}<b>${C.nucleos[tipo].nombre}</b><small>${q.nombre}: todo x${q.factor}. ${C.nucleos[tipo].efecto}</small><em>Tienes ${estado.nucleos[k]}</em></button></div>`;
      }).join('') || '<p>No te quedan núcleos. Se consiguen farmeando en la dungeon.</p>';
    } else {
      const lleno = R.total(plano[parte]) >= H[parte];
      $('estante').innerHTML = Object.entries(C.materiales).map(([id, m]) => {
        const aqui = plano[parte][id] || 0, quedan = estado.materiales[id] - (plano.hoja[id] || 0) - (plano.mango[id] || 0);
        return `<div class="${aqui ? 'puesto' : ''}"><button type="button" data-poner="${id}" ${lleno || quedan < 1 ? 'disabled' : ''}>${iconoMaterial(id)}<b>${m.nombre}</b><small>${queHace(id, parte)}</small><em>${rango(id)}. Quedan ${quedan}</em></button>${aqui ? `<button type="button" class="quitar" data-quitar="${id}" aria-label="Quitar uno de ${m.nombre}">x${aqui} <span>−</span></button>` : ''}</div>`;
      }).join('');
    }
    $('forjar').disabled = Boolean(pega) || forjando !== null;
    $('forjar').textContent = forjando !== null ? 'Forjando...' : pega || 'Forjar';
  }

  const porMinuto = arma => `${Math.round(60 / D.segundosPorBaja(arma, estado.zona))} enemigos por minuto`;

  function pintarDungeon() {
    const panel = document.querySelector('[data-panel=dungeon]');
    if (duelo) {
      panel.innerHTML = `<h2 class="titulo">${duelo.boss.nombre}</h2>
        <div class="vidas"><span>${duelo.boss.nombre}</span><u><b id="vidaBoss"></b></u><span>Tú</span><u><b id="vidaMia" class="mia"></b></u></div>
        <p class="centro" id="relojDuelo"></p><button type="button" class="segundo ancho" data-saltar>Ver el resultado</button>`;
      return;
    }
    const z = D.zona(estado.zona), arma = D.armaEquipada(estado), boss = z.boss, vencido = boss && estado.vencidos.includes(boss.id);
    panel.innerHTML = `<h2 class="titulo">${z.nombre}</h2>
      <p class="centro">${porMinuto(arma)} con ${arma ? `tu ${R.calcular(arma).nombre.toLowerCase()}` : 'las manos vacías. <b>Forja un arma</b>'}</p>
      <div class="hallazgos"><span>Últimos hallazgos</span>${hallazgos.map(h => (h.includes(':') ? iconoNucleo(h) : iconoMaterial(h))).join('') || '<span>ninguno aún</span>'}</div>
      ${boss ? `<div class="boss"><div><b>${boss.nombre}${vencido ? ' (vencido)' : ''}</b><p>${boss.rasgo}.</p><p>Vida ${boss.vida}. Tienes ${boss.limite} segundos. Perder no quita nada.</p></div>
        <button type="button" class="principal" data-retar>${vencido ? 'Repetir' : 'Retar'}</button></div>` : '<p class="centro fin">Es la última zona del prototipo.</p>'}
      <h3>¿Dónde farmeas?</h3>
      <div class="zonas">${C.zonas.map((x, i) => {
        const abierta = D.abierta(estado, x.id);
        return `<button type="button" data-zona="${x.id}" aria-pressed="${x.id === z.id}" ${abierta ? '' : 'disabled'}><b>${x.nombre}</b>
          <span class="botin">${Object.keys(x.materiales).map(m => `<span>${iconoMaterial(m)}${estado.materiales[m]}</span>`).join('')}</span>
          <small>${abierta ? `Núcleos: ${[...new Set(x.nucleos.tipos)].map(t => C.nucleos[t].nombre.replace('Núcleo ', '')).join(' y ')}` : `Se abre al vencer al ${C.zonas[i - 1].boss.nombre.toLowerCase()}`}</small></button>`;
      }).join('')}</div>
      <button type="button" class="enlace" data-reiniciar>Empezar de cero</button>`;
  }

  function informar(titulo, html, botones = '<button type="button" class="principal" data-cerrarinforme>Seguir</button>') {
    $('informeTitulo').textContent = titulo;
    $('informeCuerpo').innerHTML = html + botones;
    if (!$('informe').open) $('informe').showModal();
  }

  const nucleosHtml = cosas => Object.entries(cosas).map(([k, n]) => `<li>${iconoNucleo(k)}x${n} ${nombreNucleo(k)}</li>`).join('');
  const duracion = s => (s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min`);

  function ponerAlDia() {
    const ahora = Date.now(), pasado = Math.max(0, (ahora - ultima) / 1000);
    ultima = ahora;
    if (duelo) return;
    const ausente = pasado > 60, tope = C.farmeo.maxAusencia;
    const r = D.farmear(estado, Math.min(pasado, tope), Math.random);
    estado = r.estado;
    if (!r.bajas) return;
    hallazgos = [...Object.keys(r.botin.nucleos), ...Object.keys(r.botin.materiales), ...hallazgos].slice(0, 6);
    guardar(); pendiente = true;
    if (ausente) informar('Mientras no estabas', `<p class="centro">${duracion(Math.min(pasado, tope))} de farmeo${pasado > tope ? ' (el máximo)' : ''} y ${r.bajas} enemigos.</p><ul class="cosas">${nucleosHtml(r.botin.nucleos)}${lista(r.botin.materiales)}</ul>`);
  }

  function terminarDuelo() {
    const { boss, combate: k, receta, primera, estado: nuevo } = duelo;
    duelo = null;
    // El duelo no cambia el inventario mientras se ve, así que su estado sigue siendo el bueno.
    cambiar(nuevo);
    const r = receta && C.recetas[receta];
    if (k.gana) {
      sonidos.fin();
      const siguiente = C.zonas[C.zonas.findIndex(z => z.boss === boss) + 1];
      informar('¡Victoria!', `<p class="mensaje bien">${boss.nombre} ha caído en ${Math.round(k.tiempo)} segundos.</p>
        ${primera ? `<p>Se abre una zona nueva: <b>${siguiente.nombre}</b>, con ${Object.keys(siguiente.materiales).map(m => C.materiales[m].nombre.toLowerCase()).join(' y ')}.</p>` : ''}
        ${r ? `<p>Aprendes la receta del ${nombreNucleo(`${r.nucleo}:${r.a}`).toLowerCase()}.</p>` : ''}`);
    } else {
      sonidos.romper();
      informar(k.vida > 0 ? 'Se acabó el tiempo' : 'Has caído', `<p class="mensaje mal">Al ${boss.nombre.toLowerCase()} le quedaba un ${Math.ceil(k.vidaEnemigo * 100)} % de vida.</p><p>${K.consejo(k)}</p><p>No pierdes nada. Vuelves a tu zona.</p>`);
    }
  }

  function pintarArmas() {
    $('listaArmas').innerHTML = estado.armas.map(a => {
      const v = R.calcular(a);
      return `<li><button type="button" data-arma="${a.id}"><canvas></canvas><span><b>${v.nombre}${a.mejoras ? ' +' + a.mejoras : ''}${a.id === estado.equipada ? ' <mark>En uso</mark>' : ''}</b><small>${porMinuto(a)}. Daño ${v.dano}. ${Object.entries(v.efectos).map(([n, x]) => `${n} ${x}`).join(', ')}</small></span></button></li>`;
    }).join('') || '<li class="vacia">Aún no tienes armas. Forja la primera.</li>';
    $('listaArmas').querySelectorAll('canvas').forEach((c, i) => E.miniatura(c, estado.armas[i]));
  }

  function pintarNucleos() {
    $('listaRecetas').innerHTML = Object.entries(C.recetas).map(([id, r]) => {
      const de = `${r.nucleo}:${r.de}`, a = `${r.nucleo}:${r.a}`, sabe = estado.recetas.includes(id);
      return `<li class="${sabe ? '' : 'bloqueada'}"><div class="fusion">${iconoNucleo(de)}<span>x${r.cantidad}</span><span aria-hidden="true">=</span>${iconoNucleo(a)}</div>
        <div><b>${nombreNucleo(a)}</b><small>${sabe ? `Tienes ${estado.nucleos[de] || 0} de los ${r.cantidad} que pide` : 'La receta se consigue venciendo a un boss'}</small></div>
        <button type="button" class="principal" data-fusionar="${id}" aria-label="Fusionar ${nombreNucleo(a)}" ${R.puedeFusionar(estado, id) ? '' : 'disabled'}>Fusionar</button></li>`;
    }).join('');
  }

  function pintarFicha() {
    const arma = ficha && (ficha.arma || estado.armas.find(a => a.id === ficha.id)); // ficha.arma: la que acaba de desmontarse
    if (!arma) { $('ficha').close(); return; }
    const v = R.calcular(arma), n = R.costeMejora(arma);
    $('fichaTitulo').textContent = ficha.modo === 'fin' ? 'Arma desmontada' : v.nombre + (arma.mejoras ? ` +${arma.mejoras}` : '');
    $('fichaDano').textContent = `Daño ${v.dano}`;
    $('fichaRitmo').textContent = ficha.modo === 'fin' ? '' : porMinuto(arma) + (arma.id === estado.equipada ? '. La llevas puesta' : '');
    $('fichaEfectos').innerHTML = efectosHtml(v.efectos);
    $('fichaDibujo').hidden = $('fichaResumen').hidden = ficha.modo === 'fin';
    const mensaje = ficha.mensaje ? `<p class="mensaje ${ficha.mensaje.tipo}" role="status">${ficha.mensaje.texto}</p>` : '';
    const fallos = R.desgaste(arma), maxFallos = R.maxFallos(arma);
    const marcas = `<span class="desgaste">Desgaste ${Array.from({ length: maxFallos }, (_, i) => `<i class="${i < fallos ? 'roto' : ''}"></i>`).join('')}<span>${fallos} de ${maxFallos}</span></span>`;
    let html = '';
    if (ficha.modo === 'fin') {
      const { materiales, nucleo } = ficha.recuperado, hay = R.total(materiales) > 0;
      html = `<p class="mensaje ${nucleo ? 'bien' : 'mal'}">${nucleo ? 'El núcleo ha aguantado.' : `El ${nombreNucleo(ficha.arma.nucleo).toLowerCase()} se ha roto.`}</p>
        <p>${nucleo || hay ? 'Recuperas:' : 'No has recuperado nada.'}</p><ul class="cosas">${nucleo ? `<li>${iconoNucleo(nucleo)}${nombreNucleo(nucleo)}</li>` : ''}${lista(materiales)}</ul>
        <button type="button" class="principal" data-cerrar>Seguir</button>`;
    } else if (ficha.modo === 'ver') {
      html = `<dl><dt>Hoja</dt><dd><ul class="cosas">${lista(arma.hoja)}</ul></dd><dt>Mango</dt><dd><ul class="cosas">${lista(arma.mango)}</ul></dd><dt>Núcleo</dt><dd><ul class="cosas"><li>${iconoNucleo(arma.nucleo)}${nombreNucleo(arma.nucleo)}</li></ul>${marcas}</dd></dl>
        <div class="acciones"><button type="button" class="principal" data-modo="mejorar" ${n ? '' : 'disabled'}>${n ? 'Mejorar' : 'Mejorada al máximo'}</button><button type="button" class="segundo" data-modo="desmontar">Desmontar</button></div>
        <details><summary>Qué hace cada efecto</summary>${Object.keys(v.efectos).map(e => `<p><b>${e}.</b> ${C.efectos[e].texto}.</p>`).join('')}</details>
        <div class="acciones">${arma.id === estado.equipada ? '' : `<button type="button" class="principal" data-equipar="${arma.id}">Equipar</button>`}<button type="button" class="segundo" data-cerrar>Cerrar</button></div>`;
    } else if (ficha.modo === 'mejorar') {
      html = `<p>Añade un componente más. La mejora ${arma.mejoras + 1} de ${C.ajustes.maxMejoras} gasta ${n} del material que elijas.</p>
        <p class="riesgo"><b>${porciento(R.exitoMejora(arma))} de éxito.</b> Si falla, pierdes el material y el núcleo se desgasta${fallos === maxFallos - 1 ? '. <b>Otro fallo desmonta el arma.</b>' : `. Al fallo ${maxFallos}, el arma se desmonta.`}</p>${marcas}
        <div class="dos">${['hoja', 'mango'].map(p => `<button type="button" data-fparte="${p}" aria-pressed="${ficha.parte === p}">${C.partes[p].nombre}</button>`).join('')}</div>
        <div class="estante">${Object.entries(C.materiales).map(([id, m]) => `<div><button type="button" data-mejora="${id}" ${estado.materiales[id] < n ? 'disabled' : ''}>${iconoMaterial(id)}<b>${m.nombre}</b><small>${queHace(id, ficha.parte)}</small><em>${rango(id)}. Gasta ${n} de ${estado.materiales[id]}</em></button></div>`).join('')}</div>
        <button type="button" class="segundo" data-modo="ver">Volver</button>`;
    } else {
      const pierde = R.perdidaNucleo(arma), materiales = R.recuperar(arma);
      html = `<p>Pierdes el arma y recuperas la mitad de los materiales${R.total(materiales) ? ':' : ', que aquí es menos de uno.'}</p><ul class="cosas">${lista(materiales)}</ul>
        <p class="riesgo"><b>${porciento(pierde)} de perder el núcleo.</b> ${fallos ? 'El desgaste ha subido el riesgo.' : 'Cada mejora fallida sube el riesgo.'}</p>${marcas}
        <div class="acciones"><button type="button" class="principal" data-desmontar>Desmontar</button><button type="button" class="segundo" data-modo="ver">Conservarla</button></div>`;
    }
    $('fichaCuerpo').innerHTML = mensaje + html;
    if (!$('ficha').open) $('ficha').showModal();
    E.miniatura($('fichaDibujo'), arma);
  }

  function pintar() {
    for (const p of document.querySelectorAll('[data-panel]')) p.hidden = p.dataset.panel !== pestana;
    for (const b of document.querySelectorAll('[data-pestana]')) b.setAttribute('aria-pressed', b.dataset.pestana === pestana);
    $('escena').hidden = pestana !== 'forja';
    $('cueva').hidden = pestana !== 'dungeon';
    $('cuantas').textContent = estado.armas.length;
    $('sonido').textContent = sonido ? 'Sonido: sí' : 'Sonido: no';
    ({ dungeon: pintarDungeon, forja: pintarForja, armas: pintarArmas, nucleos: pintarNucleos })[pestana]();
  }

  let temporizador;
  function avisar(texto) {
    $('aviso').textContent = texto; $('aviso').classList.add('visible');
    clearTimeout(temporizador); temporizador = setTimeout(() => $('aviso').classList.remove('visible'), 2600);
  }

  const cambiar = nuevo => { estado = nuevo; guardar(); pintar(); };

  function ajustarPlano(id, n) {
    const de = { ...plano[parte], [id]: (plano[parte][id] || 0) + n };
    if (!de[id]) delete de[id];
    plano = { ...plano, [parte]: de };
    sonidos.poner(); guardar(); pintar();
  }

  function terminarForja() {
    forjando = null;
    const nuevo = R.forjar(estado, plano);
    plano = planoVacio(); parte = 'hoja';
    cambiar(nuevo); sonidos.fin();
    ficha = { id: nuevo.armas[0].id, modo: 'ver', parte: 'hoja' }; pintarFicha();
  }

  function mostrarRestos(arma, recuperado) {
    ficha = { modo: 'fin', arma, recuperado };
    recuperado.nucleo ? sonidos.fin() : sonidos.romper();
    pintarFicha();
  }

  // Un solo manejador: cada botón dice en sus datos qué orden lanza.
  const arriba = () => { document.querySelector('main').scrollTop = 0; };
  const ordenes = {
    zona: id => { hallazgos = []; cambiar(D.elegirZona(estado, id)); arriba(); },
    equipar: id => { cambiar(D.equipar(estado, +id)); pintarFicha(); },
    retar: () => {
      ponerAlDia();
      const arma = D.armaEquipada(estado);
      duelo = { boss: D.zona(estado.zona).boss, arma, t: 0, visto: 0, ...D.retarBoss(estado) };
      pintar();
    },
    saltar: () => terminarDuelo(),
    cerrarinforme: () => $('informe').close(),
    reiniciar: () => informar('¿Empezar de cero?', '<p>Se borran tus armas, materiales, núcleos y zonas abiertas. No se puede deshacer.</p>',
      '<div class="acciones"><button type="button" class="principal" data-borrar>Borrar y empezar</button><button type="button" class="segundo" data-cerrarinforme>Cancelar</button></div>'),
    borrar: () => { $('informe').close(); plano = planoVacio(); hallazgos = []; parte = 'hoja'; cambiar(R.estadoInicial()); },
    pestana: v => { pestana = v; arriba(); $('aviso').classList.remove('visible'); pintar(); },
    parte: v => { parte = v; pintar(); },
    poner: id => ajustarPlano(id, 1),
    quitar: id => ajustarPlano(id, -1),
    nucleo: k => { plano = { ...plano, nucleo: plano.nucleo === k ? null : k }; sonidos.poner(); guardar(); pintar(); },
    arma: id => { ficha = { id: +id, modo: 'ver', parte: 'hoja' }; pintarFicha(); },
    fusionar: id => { cambiar(R.fusionar(estado, id)); sonidos.fin(); const r = C.recetas[id]; avisar(`Has creado un ${nombreNucleo(`${r.nucleo}:${r.a}`).toLowerCase()}`); },
    modo: m => { ficha.modo = m; ficha.mensaje = null; pintarFicha(); },
    fparte: p => { ficha.parte = p; ficha.mensaje = null; pintarFicha(); },
    mejora: id => {
      const arma = estado.armas.find(a => a.id === ficha.id);
      const r = R.mejorar(estado, ficha.id, ficha.parte, id, Math.random(), Math.random());
      cambiar(r.estado);
      if (r.desmontada) return mostrarRestos(arma, r.desmontada);
      ficha.mensaje = r.exito ? { tipo: 'bien', texto: 'Mejora conseguida.' } : { tipo: 'mal', texto: 'La mejora ha fallado y el núcleo se ha desgastado.' };
      ficha.modo = 'ver';
      r.exito ? sonidos.golpe() : sonidos.romper();
      pintarFicha();
    },
    desmontar: () => {
      const arma = estado.armas.find(a => a.id === ficha.id);
      const r = R.desmontar(estado, ficha.id, Math.random());
      cambiar(r.estado); mostrarRestos(arma, r.recuperado);
    },
    cerrar: () => $('ficha').close(),
  };
  document.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b || b.disabled || forjando !== null) return;
    const [clave, valor] = Object.entries(b.dataset)[0] || [];
    if (!ordenes[clave] || (duelo && clave !== 'saltar')) return;
    ordenes[clave](valor);
    if (!b.isConnected) document.querySelector(`[data-${clave}="${valor}"]:not(:disabled)`)?.focus({ preventScroll: true });
  });
  $('forjar').onclick = () => { if (forjando === null && !R.pega(estado, plano)) { forjando = 0; golpes = 0; pintar(); } };
  $('sonido').onclick = () => { sonido = !sonido; guardar(); pintar(); };
  // El farmeo cambia los números cada pocos segundos. Se repinta sin robar una pulsación ni el foco.
  let pendiente = false, pulsando = false;
  addEventListener('pointerdown', () => { pulsando = true; }, true);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => setTimeout(() => { pulsando = false; }), true);
  function repintar() {
    if (!pendiente || pulsando || forjando !== null || duelo) return;
    pendiente = false;
    const [clave, valor] = Object.entries(document.activeElement?.dataset || {})[0] || [];
    if (pestana !== 'armas') pintar();
    if ($('ficha').open && ficha.modo === 'mejorar') pintarFicha();
    if (clave && !document.activeElement?.dataset[clave]) [...document.querySelectorAll(`[data-${clave}]`)].find(x => x.dataset[clave] === valor)?.focus({ preventScroll: true });
  }

  function pintarCueva(t) {
    const arma = duelo ? duelo.arma : D.armaEquipada(estado);
    const base = { zona: estado.zona, arma, enemigo: duelo ? 'golem' : D.zona(estado.zona).enemigos[estado.bajas % 2] };
    const en = duelo ? duelo.t : estado.progreso - C.combate.paseo;
    if (en < 0) return Q.pintar($('cueva'), { ...base, camino: estado.progreso / C.combate.paseo }, t);
    const { traza } = duelo ? duelo.combate : D.combateDeZona(arma, estado.zona);
    const i = Math.min(traza.length - 1, Math.floor(en / 0.1));
    const hace = campo => { for (let j = i; j >= 0 && j > i - 4; j--) if (traza[j][campo]) return en - traza[j].t + 0.1; return 9; };
    Q.pintar($('cueva'), { ...base, camino: 1, golpe: hace('golpe'), recibido: hace('recibido'), vida: traza[i].vida, vidaEnemigo: traza[i].enemigo }, t);
    return traza[i];
  }

  function avanzarDuelo(dt) {
    duelo.t += dt * VELOCIDAD_DUELO;
    const { traza } = duelo.combate, i = Math.min(traza.length, Math.floor(duelo.t / 0.1));
    for (; duelo.visto < i; duelo.visto++) if (traza[duelo.visto].golpe) sonidos.golpe();
    const ahora = traza[Math.max(0, i - 1)];
    $('vidaBoss').style.width = ahora.enemigo * 100 + '%';
    $('vidaMia').style.width = ahora.vida * 100 + '%';
    $('relojDuelo').textContent = `${Math.max(0, Math.ceil(duelo.boss.limite - duelo.t))} segundos`;
    if (duelo.t > duelo.combate.tiempo + 1) terminarDuelo();
  }

  let antes = 0;
  function cuadro(ms) {
    const dt = Math.min(0.05, (ms - antes) / 1000); antes = ms;
    if (forjando !== null) {
      forjando = Math.min(1, forjando + dt / (calma.matches ? 0.3 : DURACION));
      if (Math.floor(forjando * 3) > golpes) { E.golpe(golpes++); sonidos.golpe(); try { navigator.vibrate?.(25); } catch { /* no disponible */ } }
      if (forjando >= 1) terminarForja();
    }
    ponerAlDia();
    if (duelo) avanzarDuelo(dt);
    repintar();
    if (pestana === 'dungeon') pintarCueva(ms / 1000);
    if (pestana === 'forja') E.pintar($('escena'), plano, forjando === null ? null : Math.min(0.999, forjando), ms / 1000, dt);
    requestAnimationFrame(cuadro);
  }

  Forja.estado = () => ({ estado, plano, forjando, duelo });
  pintar(); requestAnimationFrame(cuadro);
}
