/* ============================================================
   Match · Fardo en Punta Tech — interfaz
   Rutas: #pibas  #juegos           → celular
          #pantalla-pibas  #pantalla-juegos → pantalla grande
          #panel-pibas  #panel-juegos       → panel (Cami y Eli)
          (sin #)                           → inicio de la demo
   ============================================================ */
{
const C = window.MATCH_CONFIG, S = window.MatchStore, A = window.MatchAlgo;
const $app = document.getElementById('app');
const EVS = Object.keys(C.eventos);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ss = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} }, del: k => { try { sessionStorage.removeItem(k); } catch (e) {} } };
const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
// En demo cada pestaña es una persona distinta (sessionStorage); con base real, el celular recuerda (localStorage).
const SITIO = window.MATCH_SITIO || null;   // en la web real cada evento tiene su propio sitio
const REAL = S.modo === 'supabase';
const urlDe = (ev, v) => SITIO && SITIO.urls ? new URL(SITIO.urls[v], location.href).href : location.href.split('#')[0] + '#' + (v === 'phone' ? ev : v === 'panel' ? 'panel-' + ev : 'pantalla-' + ev);
const I = (n, s) => (window.SummerIcons && SummerIcons.svg(n, s)) || esc(n || '');
const COLS = ['#FE6701', '#5B4091', '#3EBE57', '#56C1CC', '#FF8DE1', '#26170F'];

/* ---------------- sonido sintetizado ---------------- */
let actx = null, mute = ls.get('fm_mute') === '1';
let sonidoOn = false;   // la pantalla grande no puede sonar hasta que alguien toca "Activar sonido" (regla del navegador)
const enBig = () => !!document.querySelector('main.big');
function tone(f, d = .12, type = 'sine', v = .07, t0 = 0) {
  if (mute || (enBig() && !sonidoOn)) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + t0;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + .02);
  } catch (e) {}
}
const sTap = i => tone(392 * Math.pow(2, i / 12), .14, 'triangle');
const sDone = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .07, i * .09));
const sBeep = () => tone(660, .18, 'square', .05);
const sFan = () => { const v = enBig() ? .12 : .04; [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, .3, 'sawtooth', v, i * .12)); if (enBig()) [523, 659, 784, 1047].forEach(f => tone(f, 1.4, 'triangle', .09, .75)); };
const sRedoble = p => { tone(880 + 500 * p + Math.random() * 120, .05, 'square', .05); tone(95, .09, 'triangle', .22); };

/* ---------------- confeti ---------------- */
function confeti() {
  if (reduce) return;
  const cv = document.createElement('canvas'); cv.className = 'confeti'; document.body.appendChild(cv);
  const ctx = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight;
  const P = Array.from({ length: 150 }, () => ({ x: W / 2 + (Math.random() - .5) * 80, y: H * .45, vx: (Math.random() - .5) * 14, vy: -Math.random() * 15 - 4, r: 5 + Math.random() * 7, c: COLS[Math.floor(Math.random() * 5)], a: Math.random() * 6 }));
  let f = 0; (function step() {
    ctx.clearRect(0, 0, W, H);
    P.forEach(p => { p.vy += .4; p.x += p.vx; p.y += p.vy; p.a += .2; ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * .55, p.a, 0, 7); ctx.fill(); });
    if (++f < 130) requestAnimationFrame(step); else cv.remove();
  })();
}
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2400); }

const blob = (c, x, y, s, r, d) => `<svg class="blob" style="left:${x};top:${y};width:${s}px;height:${s}px;transform:rotate(${r}deg);animation-delay:${d}s" viewBox="0 0 64 64"><g fill="${c}"><circle cx="33" cy="20" r="13"/><circle cx="20" cy="40" r="14"/><circle cx="44" cy="41" r="13"/><circle cx="32" cy="33" r="11"/></g></svg>`;
// Objetos flotantes: los mismos de la app general, con movimiento en capas (deriva + balanceo/giro + parallax)
const flota = (n, x, y, s, anim, dur, d, z) => `<span class="blob z${z}" style="left:${x};top:${y};width:${s}px;height:${s}px;--d:${d}s"><span class="bi ${anim}" style="animation-duration:${dur}s;animation-delay:${d}s">${I(n)}</span></span>`;
const FLOTA = {
  pibas: [['sol', 'calc(100% - 62px)', '13%', 130, 'spin', 40, 0, 1], ['flor', '-50px', '36%', 104, 'bob', 5.6, -1, 2], ['dona', 'calc(100% - 50px)', '56%', 100, 'float', 4.4, -2, 2],
    ['estrella', '-38px', '76%', 86, 'bob', 6.5, -3, 3], ['plus', 'calc(100% - 38px)', '90%', 70, 'jelly', 5, -2.5, 3], ['onda', '-30px', '97%', 64, 'float', 7, -1.5, 1]],
  juegos: [['pelota', 'calc(100% - 58px)', '13%', 120, 'float', 4.2, 0, 1], ['salvavidas', '-50px', '36%', 104, 'float', 3.6, -1, 2], ['sandia', 'calc(100% - 56px)', '56%', 110, 'bob', 4.2, -2, 2],
    ['estrella', '-34px', '76%', 80, 'bob', 6.5, -3, 3], ['plus', 'calc(100% - 36px)', '90%', 66, 'jelly', 5, -2.5, 3], ['esfera', '-26px', '97%', 56, 'float', 6, -1.5, 1]]
};
const blobs = ev => `<div class="blobs" aria-hidden="true">${(FLOTA[ev] || []).map(f => flota(...f)).join('')}</div>`;
const firma = () => {
  const F = C.firma, li = F.links.find(l => /linkedin/i.test(l.t) && l.url);
  const logo = F.logo ? `<img src="${esc(F.logo)}" alt="${esc(F.alt)}" class="flogo">` : esc(F.alt);
  const marca = li ? `<a class="flink" href="${esc(li.url)}" target="_blank" rel="noopener" aria-label="${esc(F.alt)} en LinkedIn">${logo}</a>` : logo;
  return `<div class="firma"><span class="fir">${esc(F.texto)} ${marca}</span>${F.links.filter(l => l.url && l !== li).map(l => ` · <a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.t)}</a>`).join('')}</div>`;
};

/* ---------------- sponsor, panel, charla, premios ---------------- */
const ln = l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.t)} ↗</a>`;
const sponsor = E => { const s = E.sponsor; if (!s) return ''; const x = s.logo ? `<img src="${esc(s.logo)}" alt="${esc(s.nombre)}">` : `<b>${esc(s.nombre)}</b>`;
  return `<div class="spon"><span>${esc(s.texto)}</span>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${x}</a>` : x}</div>`; };
const charlaCard = c => c ? `<section class="card info"><span class="tag">${esc(c.antetitulo)}</span><h3>${esc(c.titulo)}</h3>${c.quien ? `<p><b>${esc(c.quien)}</b></p>` : ''}<p>${esc(c.texto)}</p><div class="lks">${c.links.map(ln).join('')}</div></section>` : '';
const infoCards = E => {
  const P = E.panelInfo, Z = E.premios, lista = Z ? Z.lista.filter(x => !x.confirmar) : [];
  return (P ? `<section class="card info"><h3>${esc(P.titulo)}</h3><ul class="pan">${P.personas.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener" aria-label="${esc(x.n)} en LinkedIn"><span><b>${esc(x.n)}</b>${x.rol ? `<small>${esc(x.rol)}</small>` : ''}</span><i>LinkedIn ↗</i></a></li>`).join('')}</ul></section>` : '')
    + (lista.length ? `<section class="card info"><h3>${esc(Z.titulo)}</h3><ul class="pre">${lista.map(x => `<li>${esc(x.t)}</li>`).join('')}</ul></section>` : '')
    + charlaCard(E.charla) + charlaCard(E.despues);
};

/* ---------------- sorteo en vivo ---------------- */
const SPIN = 4200;
const sor = st => st.sorteo || { slots: [], giro: null, enPantalla: false };
const girando = s => !!(s.giro && Date.now() < s.giro.ts + SPIN);
const activos = s => s.slots.filter(x => x.estado !== 'paso');
const enSorteo = st => st.personas.filter(p => p.escenario === 'si');
const bolillero = st => { const s = sor(st); return enSorteo(st).filter(p => !s.slots.some(x => x.id === p.id)); };
let reelTimer = null, spinWake = null;
function wakeAfterSpin(st) { // re-dibuja justo cuando termina la ruleta
  const s = sor(st); clearTimeout(spinWake);
  if (girando(s)) spinWake = setTimeout(() => soft(), s.giro.ts + SPIN - Date.now() + 60);
}
function runReel(ev, conSonido) {
  clearTimeout(reelTimer);
  const st = S.get(ev), s = sor(st), el = document.getElementById('reel'); if (!el || !s.giro) return;
  const w = S.persona(ev, s.giro.id), win = w ? w.apodo : '';
  const names = enSorteo(st).map(p => p.apodo); if (!names.length) names.push(win);
  const end = s.giro.ts + SPIN;
  const fin = () => {
    el.textContent = win; el.classList.add('win');
    const k = 'fm_reel_' + s.giro.ts;
    if (conSonido && ss.get(k) !== '1' && Date.now() - end < 3000) { ss.set(k, '1'); sFan(); confeti(); }
  };
  if (Date.now() >= end) return fin();
  el.classList.remove('win');
  (function step() {
    const left = end - Date.now(); if (left <= 0) return fin();
    el.textContent = names[Math.floor(Math.random() * names.length)];
    const prog = 1 - left / SPIN; if (conSonido) sRedoble(prog);
    reelTimer = setTimeout(step, 50 + 380 * prog * prog * prog);
  })();
}

/* ---------------- rutas ---------------- */
function route() {
  if (SITIO) return { v: SITIO.vista, ev: SITIO.ev };
  const h = (location.hash || '').slice(1);
  if (EVS.includes(h)) return { v: 'phone', ev: h };
  let m = h.match(/^pantalla-(\w+)$/); if (m && EVS.includes(m[1])) return { v: 'big', ev: m[1] };
  m = h.match(/^panel(?:-(\w+))?$/); if (m) return { v: 'panel', ev: EVS.includes(m[1]) ? m[1] : 'pibas' };
  return { v: 'hub' };
}
const demobar = r => S.modo !== 'demo' || SITIO || r.v === 'hub' ? '' : `<nav class="demobar" aria-label="Vistas de la demo"><a href="#">Demo</a><a href="#${r.ev}" class="${r.v === 'phone' ? 'on' : ''}">Celular</a><a href="#panel-${r.ev}" class="${r.v === 'panel' ? 'on' : ''}">Panel</a><a href="#pantalla-${r.ev}" class="${r.v === 'big' ? 'on' : ''}">Pantalla</a></nav>`;

let held = false, pending = false;
function render() {
  const r = route();
  if (r.v !== 'big' && bigTimer) { clearInterval(bigTimer); bigTimer = null; }
  if (r.v === 'phone') $app.innerHTML = phone(r.ev);
  else if (r.v === 'panel') { $app.innerHTML = panel(r.ev); runReel(r.ev, false); }
  else if (r.v === 'big') { $app.innerHTML = big(r.ev); afterBig(r.ev); }
  else $app.innerHTML = hub();
  $app.insertAdjacentHTML('beforeend', demobar(r));
  document.body.classList.toggle('demo-on', S.modo === 'demo' && r.v !== 'hub');
  { const fav = document.querySelector('link[rel="icon"]'), fh = r.v === 'hub' ? 'favicon.svg' : 'favicon-' + r.ev + '.svg';
    if (fav && fav.getAttribute('href') !== fh) fav.setAttribute('href', fh); }
  document.title = r.v === 'hub' ? 'Match · Fardo en Punta Tech' : C.eventos[r.ev].nombre + (r.v === 'panel' ? ' · Panel' : r.v === 'big' ? ' · Pantalla' : '') + ' · Match Fardo';
  afterPhone(r);
  if (r.ev) { S.watch(r.ev); wakeAfterSpin(S.get(r.ev)); }
  if (S.error) $app.insertAdjacentHTML('beforeend', `<div class="neterr" role="status">${esc(S.error)}</div>`);
}
function soft() { // re-render sin pisar lo que alguien está escribiendo
  const a = document.activeElement;
  if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.type !== 'range' && $app.contains(a)) { pending = true; return; }
  if ((ui.screen === 'ingreso' && route().v === 'phone' && [...document.querySelectorAll('#fIng input')].some(i => i.value)) || held) { pending = true; return; }
  render();
// Parallax suave de los objetos flotantes (se apaga con "reducir movimiento")
if (!reduce) {
  let px = 0, py = 0, sy = 0, raf = 0;
  const upd = () => { raf = 0; document.documentElement.style.setProperty('--px', px.toFixed(3)); document.documentElement.style.setProperty('--py', py.toFixed(3)); document.documentElement.style.setProperty('--sy', sy.toFixed(1)); };
  const q = () => { if (!raf) raf = requestAnimationFrame(upd); };
  addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; q(); }, { passive: true });
  addEventListener('scroll', () => { sy = scrollY; q(); }, { passive: true });
}
}
document.addEventListener('focusout', () => setTimeout(() => { if (pending) { pending = false; soft(); } }, 50));
S.subscribe(() => soft());
addEventListener('hashchange', () => { ui = fresh(); render(); scrollTo(0, 0); });

/* ============================================================
   CELULAR
   ============================================================ */
const fresh = () => ({ screen: '', qi: null, editando: false, cambiarVoto: false, hieloOff: 0, todas: false, err: '' });
let ui = fresh();
const meKey = ev => 'fm_tok_' + ev;
const me = ev => S.yo(ev);

function phone(ev) {
  const E = C.eventos[ev], st = S.get(ev), p = me(ev);
  let body;
  if (!p && REAL && !S.listo(ev)) { ui.screen = 'carga'; body = `<div class="cargando"><div class="mazo" aria-hidden="true"><i>${I('sol')}</i><i>${I('dona')}</i><i>${I('estrella')}</i></div><p>Cargando…</p></div>`; }
  else if (!p) { ui.screen = 'ingreso'; body = ingreso(E); }
  else if (st.estado === 'revelado' && !ui.editando) { ui.screen = 'reveal'; body = p.equipo ? reveal(ev, E, st, p) : `<h1 class="hero">Hola, ${esc(p.apodo)}</h1><div class="card"><p style="margin:0;font-size:18px">${esc(E.textos.sinEquipo)}</p></div>`; }
  else if (!p.voto || ui.cambiarVoto) { ui.screen = 'dial'; body = dial(E, p); }
  else if (!p.completo || ui.editando) { ui.screen = 'carta'; body = carta(E, p); }
  else { ui.screen = 'lista'; body = lista(ev, E, st, p); }
  const aviso = p && E.sorteo && E.sorteo.activo ? avisoTeToco(ev, E, st, p) : '';
  return `${aviso}<main class="phone" data-ev="${ev}">${blobs(ev)}<div class="col">
    <div class="top"><span class="logo">fardo</span><span class="evn">${esc(E.nombre)}<br>${esc(E.sub)}</span><span class="sp"></span>
    <button class="ico-btn" data-a="mute" aria-label="${mute ? 'Activar sonido' : 'Silenciar'}">${mute ? '🔇' : '🔊'}</button></div>
    ${body}
    <div style="margin-top:auto;text-align:center;padding-top:16px">${p ? `<button class="lnk" data-a="noSoy">No soy ${esc(p.apodo)} · empezar de cero</button>` : ''}${sponsor(E)}${firma()}</div>
  </div></main>`;
}

function ingreso(E) {
  return `<h1 class="hero">${esc(E.bienvenida)}</h1><p class="baj">${esc(E.bajada)}</p>
  <form class="card" id="fIng" novalidate>
    <label for="iNom">Nombre</label><input id="iNom" autocomplete="given-name" required>
    <label for="iApe">Apellido</label><input id="iApe" autocomplete="family-name" required>
    <label for="iApo">¿Cómo te gusta que te digan?</label><input id="iApo" placeholder="Tu apodo">
    <label for="iMail">Mail con el que te anotaste (opcional)</label><input id="iMail" type="email" inputmode="email" autocomplete="email">
    <label for="iPro">${esc(E.proyectoLabel)}</label><input id="iPro">
    ${ui.err ? `<div class="err">${esc(ui.err)}</div>` : ''}
    <button class="btn" style="width:100%;margin-top:18px" type="submit">Entrar</button>
  </form>`;
}

function dial(E, p) {
  const D = E.dial;
  return `${D.intro ? `<p class="baj" style="margin:22px 0 18px">${esc(D.intro)}</p>` : ''}<p class="qn" style="margin-top:${D.intro ? 0 : 22}px">Antes de arrancar, elegí qué te gustaría</p><h1 class="qt">${esc(D.texto)}</h1>
  <div class="dial2">${[D.a, D.b].map((o, i) => `<button class="opt ${p.voto === o.id ? 'sel' : ''}" style="animation-delay:${i * .08}s" data-a="votar" data-v="${o.id}"><span class="e">${I(o.ico)}</span>${esc(o.t)}</button>`).join('')}</div>
  <p class="qnota">${esc(D.nota)}</p>`;
}

function casilleros(E, p, qi) {
  return `<div class="casilleros" aria-label="Avance">${E.preguntas.map((q, i) => {
    const v = (p.resp || {})[q.id], o = q.opciones && q.opciones.find(o => o.id === v);
    const ico = q.tipo === 'barra' ? (v != null ? q.ico : '') : (o ? o.ico : '');
    return `<span class="cas ${ico ? 'ok' : ''} ${i === qi ? 'act' : ''}">${ico ? I(ico) : ''}</span>`;
  }).join('')}</div>`;
}
function curQ(E, p) {
  if (ui.qi == null) { const i = E.preguntas.findIndex(q => (p.resp || {})[q.id] == null); ui.qi = i < 0 ? 0 : i; }
  return ui.qi;
}
function carta(E, p) {
  const qi = curQ(E, p), q = E.preguntas[qi], v = (p.resp || {})[q.id];
  let inner;
  if (q.tipo === 'barra') {
    const val = v == null ? 50 : v;
    inner = `<div class="barra"><div class="bemo"><span>${I(q.icoIzq)}</span><span>${I(q.icoDer)}</span></div>
      <input type="range" id="rng" min="0" max="100" value="${val}" aria-label="${esc(q.texto)}" data-c="rng">
      <div class="ext"><span>${esc(q.izq)}</span><span>${esc(q.der)}</span></div>
      <div class="tramo" id="tramo">${esc(tramo(q, val))}</div></div>
      <button class="btn" style="width:100%" data-a="barraOk">Listo →</button>`;
  } else {
    inner = `<div class="opts">${q.opciones.map((o, i) => `<button class="opt ${v === o.id ? 'sel' : ''}" style="animation-delay:${i * .05}s" data-a="resp" data-v="${o.id}"><span class="e">${I(o.ico)}</span>${esc(o.t)}</button>`).join('')}</div>`;
  }
  return `${casilleros(E, p, qi)}<p class="qn">Pregunta ${qi + 1} de ${E.preguntas.length}</p>
  <h1 class="qt">${esc(q.texto)}</h1>${q.nota ? `<p class="qnota">${esc(q.nota)}</p>` : ''}${inner}
  <div class="nav"><button class="lnk" data-a="atras">‹ Anterior</button>${ui.editando ? `<button class="lnk" data-a="finEdit">Terminar</button>` : ''}</div>`;
}
const tramo = (q, v) => q.tramos[Math.min(q.tramos.length - 1, Math.floor(v / (100 / q.tramos.length)))];

function modoJugador(ev, E, p) {
  const r = p.resp || {}, f = (qid) => { const q = E.preguntas.find(q => q.id === qid); return q && q.opciones.find(o => o.id === r[qid]); };
  if (ev === 'pibas') { const o = f('ola'), e = f('etapa'); return o ? `Surfeando ${o.t}${e ? ' · ' + e.t.toLowerCase() : ''}` : ''; }
  const m = f('modo'); return m ? m.t : '';
}
function lista(ev, E, st, p) {
  const list = st.personas.filter(x => x.completo).length, n = st.personas.length, d = A.dialInfo(st.personas);
  const icos = E.preguntas.map(q => { const v = p.resp[q.id]; if (q.tipo === 'barra') return q.ico; const o = q.opciones.find(o => o.id === v); return o ? o.ico : ''; });
  return `<div class="player"><span class="tag">${esc(E.textos.cartaLista)}</span><div class="ap">${esc(p.apodo)}</div>
    <div style="opacity:.7">${esc(p.nombre)} ${esc(p.apellido)}${p.proyecto ? ' · ' + esc(p.proyecto) : ''}</div>
    <div style="font-weight:700;margin-top:8px">${esc(modoJugador(ev, E, p))}</div>
    <div class="mini">${icos.map(i => `<span>${I(i)}</span>`).join('')}</div>
    <button class="lnk" data-a="editar">Cambiar respuestas</button></div>
  ${sorteoCard(ev, E, st, p)}
  <div class="espera"><div class="mazo" aria-hidden="true"><i>${I(ev === 'pibas' ? 'flor' : 'esfera')}</i><i>${I(ev === 'pibas' ? 'sol' : 'estrella')}</i><i>${I(ev === 'pibas' ? 'dona' : 'pelota')}</i></div>
    <h2 style="font-size:26px">${esc(E.textos.espera)}</h2>
    <p style="margin:12px 0 2px"><span class="cont">${list}</span> de ${n} cartas listas</p>
    <div style="max-width:340px;margin:14px auto 0;text-align:left"><div class="dlab"><span class="di">${I(E.dial.a.ico)} ${d.pctParecida} %</span><span class="di">${d.pctDistinta} % ${I(E.dial.b.ico)}</span></div>
    <div class="dialbar"><b style="width:${d.pctParecida}%"></b></div><div class="dlab" style="opacity:.85;font-weight:500"><span>${esc(E.dial.a.t)}</span><span style="text-align:right">${esc(E.dial.b.t)}</span></div></div>
    <p style="font-size:14px;opacity:.85;margin-top:14px">Podés cambiar tu voto hasta que cierren. <button class="lnk" data-a="reVoto">Cambiar voto</button></p>
  </div>${infoCards(E)}`;
}

function reveal(ev, E, st, p) {
  const eq = st.equipos.find(e => e.n === p.equipo); if (!eq) return '';
  const mem = eq.miembros.map(id => S.persona(ev, id)).filter(Boolean);
  const H = E.rompehielos, hi = ((eq.hielo || 0) + ui.hieloOff) % H.length, [q, sub] = H[hi].split('|');
  return `<p class="qn" style="margin-top:18px">${esc(p.apodo)}, tu equipo es el</p>
  <div class="eqn">Equipo ${eq.n}</div>
  <div class="miembros">${mem.map((m, i) => `<div class="miem" style="animation-delay:${.2 + i * .12}s"><span class="av" style="background:${COLS[i % COLS.length]}">${esc((m.apodo || '?').charAt(0).toUpperCase())}</span><span><b>${esc(m.apodo)}${m.id === p.id ? ' (vos)' : ''}</b><small>${esc(m.nombre)} ${esc(m.apellido)}</small></span></div>`).join('')}</div>
  <div class="card porque"><h3>${esc(E.textos.porQue)}</h3><p class="pq">${esc((eq.lineas || []).join(' '))}</p>${eq.comun ? `<span class="comun">✦ ${esc(eq.comun)}</span>` : ''}</div>
  <div class="hielo"><span class="hico">${I(ev === 'pibas' ? 'palito' : 'pochoclo')}</span><span class="tag" style="background:var(--or)">Para romper el hielo</span>
    <p class="q">${esc(q)}${sub ? `<small>${esc(sub)}</small>` : ''}</p>
    <div class="acc"><button class="btn sm" data-a="otraQ">Otra pregunta 🎲</button><button class="btn sm alt" style="color:var(--cr)" data-a="todas">${ui.todas ? 'Ocultar' : 'Ver todas'}</button></div>
    ${ui.todas ? `<ol>${H.map(h => `<li>${esc(h.split('|')[0])}</li>`).join('')}</ol>` : ''}
  </div>${sorteoCard(ev, E, st, p)}${infoCards(E)}`;
}

function afterPhone(r) {
  if (r.v !== 'phone') return;
  const f = document.getElementById('fIng');
  if (f) f.addEventListener('submit', e => {
    e.preventDefault();
    const g = id => document.getElementById(id).value.trim();
    const d = { nombre: g('iNom'), apellido: g('iApe'), apodo: g('iApo'), mail: g('iMail'), proyecto: g('iPro') };
    if (!d.nombre || !d.apellido) { ui.err = 'Necesitamos tu nombre y tu apellido.'; ui.screen = ''; render(); return; }
    ui.err = ''; const btn = f.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Entrando…';
    S.ingresarYo(r.ev, d).then(() => { ui = fresh(); sTap(0); render(); scrollTo(0, 0); })
      .catch(() => { btn.disabled = false; btn.textContent = 'Entrar'; ui.err = 'No pudimos conectarte. Revisá la señal y probá de nuevo.'; ui.screen = ''; render(); });
  });
  // cuenta regresiva de la revelación (una vez por revelación)
  const st = S.get(r.ev), p = me(r.ev);
  if (ui.screen === 'reveal' && p && p.equipo) {
    const k = 'fm_seen_' + r.ev;
    if (ss.get(k) !== String(st.revelado)) {
      ss.set(k, String(st.revelado));
      if (reduce) { sFan(); return; }
      held = true;
      const ov = document.createElement('div'); ov.className = 'cuenta'; document.body.appendChild(ov);
      let n = 3; const tick = () => {
        if (n === 0) { ov.remove(); held = false; sFan(); confeti(); if (pending) { pending = false; render(); } return; }
        ov.innerHTML = `<span>${n}</span>`; sBeep(); n--; setTimeout(tick, 900);
      }; tick();
    }
  }
}

function sorteoCard(ev, E, st, p) {
  const T = E.sorteo; if (!T || !T.activo) return '';
  const s = sor(st), mine = s.slots.find(x => x.id === p.id), libres = activos(s).length < T.cupos;
  const head = (t, b) => `<section class="escena"><span class="eico">${I('megafono')}</span><h2>${t}</h2>${b}</section>`;
  if (mine && mine.estado === 'confirmada') return head('¡Te toca el escenario!', `<p>${T.cupos === 1 ? 'Sos la piba que se suma al panel' : `Sos una de las ${T.cupos} pibas que se suman al panel`}. Ahí ${esc(T.queHace)}. ¡Éxitos!</p>`);
  if (mine && mine.estado === 'sorteada' && !girando(s)) return head('¡Te tocó!', `<p>Acercate a ${esc(T.con)}: en un ratito ${esc(T.queHace)}.</p><div class="row" style="margin-top:12px"><button class="btn" data-a="voy">¡Voy!</button><button class="btn alt" data-a="paso">Hoy paso</button></div>`);
  if (mine && mine.estado === 'paso') return head('Pasaste esta vez', `<p>Todo bien. ¡Gracias por haberte sumado!</p>`);
  if (!libres && !girando(s)) return p.escenario === 'si' ? head(T.cupos === 1 ? 'Ya salió la piba sorteada' : 'Ya salieron las ' + T.cupos + ' pibas', `<p>Esta vez no te tocó. ¡Gracias por animarte!</p>`) : '';
  if (p.escenario === 'si') return head('Estás en el sorteo', `<p>${esc(T.texto)}</p><p>Si te toca, te avisamos acá mismo.</p>
    <label for="eLin">${esc(T.lineaLabel)}</label><input id="eLin" maxlength="120" value="${esc(p.escenarioLinea || '')}" data-c="linea" placeholder="${esc(T.lineaEj)}">
    <button class="lnk" style="margin-top:6px" data-a="escena" data-v="no">Bajarme del sorteo</button>`);
  if (p.escenario === 'no') return `<p class="escena-no">Elegiste no sumarte al sorteo del escenario. <button class="lnk" data-a="escena" data-v="si">Sumarme</button></p>`;
  return head(esc(T.titulo), `<p>${esc(T.texto)}</p><p class="tranqui">${esc(T.tranqui)}</p>
    <div class="row" style="margin-top:12px"><button class="btn" data-a="escena" data-v="si">Me sumo al sorteo</button><button class="btn alt" data-a="escena" data-v="no">Esta vez no</button></div>`);
}
function avisoTeToco(ev, E, st, p) {
  const s = sor(st), mine = s.slots.find(x => x.id === p.id);
  if (!mine || mine.estado !== 'sorteada' || girando(s) || ss.get('fm_toco_' + mine.ts) === 'visto') return '';
  if (ss.get('fm_toco_' + mine.ts) !== 'sonó') { ss.set('fm_toco_' + mine.ts, 'sonó'); setTimeout(() => { sFan(); confeti(); }, 50); }
  return `<div class="toco" role="dialog" aria-modal="true" aria-labelledby="tocoT"><div class="tocoin">
    <span class="tico">${I('megafono')}</span>
    <p class="qn" style="opacity:.8">Sorteo en vivo</p>
    <h1 id="tocoT">¡Te tocó, ${esc(p.apodo)}!</h1>
    <p class="frase">${esc(E.sorteo.frase)}</p>
    <p>Acercate a ${esc(E.sorteo.con)}: en un ratito ${esc(E.sorteo.queHace)} durante 5 minutos.</p>
    <button class="btn" style="width:100%;background:var(--or)" data-a="voy">¡Voy!</button>
    <button class="lnk" style="color:var(--cr);margin-top:8px" data-a="paso">Hoy paso</button></div></div>`;
}

/* ============================================================
   PANEL
   ============================================================ */
let pui = { filtro: 'todas', q: '', confirm: '', open: {} };
document.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.k) pui.open[d.dataset.k] = d.open; }, true);
const elegible = p => (p.completo && !p.excluir) || p.incluirIgual;

function candado(ev) {
  const E = C.eventos[ev];
  return `<div class="panel" data-ev="${ev}"><header class="ph"><div class="in"><div><span class="phk">Panel de control</span><h1>${esc(E.nombre)}</h1></div></div></header>
  <div class="pw"><form class="box lock" id="fLock" novalidate><h2>Entrá con el código del panel</h2>
    <p style="margin:0 0 6px;color:var(--mut)">Es el código de ${esc(E.nombre)}. Si no lo tenés, pedíselo a ${esc(C.operan)}.</p>
    <label for="lCod">Código</label><input id="lCod" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${ev === 'pibas' ? 'PIBAS-…' : 'JUEGOS-…'}">
    ${pui.lockErr ? `<div class="err">${esc(pui.lockErr)}</div>` : ''}
    <button class="btn" style="margin-top:14px" type="submit">Entrar al panel</button></form>${firma()}</div></div>`;
}
function panel(ev) {
  if (REAL && !S.esAdmin(ev)) return candado(ev);
  const E = C.eventos[ev], st = S.get(ev), P = st.personas, d = A.dialInfo(P);
  const listas = P.filter(p => p.completo).length, eleg = P.filter(elegible).length;
  const estadoChip = { abierto: '<span class="chip gr">● Ingreso abierto</span>', cerrado: '<span class="chip or">● Equipos armados · sin revelar</span>', revelado: '<span class="chip pu">● Revelado</span>' }[st.estado];
  const max = C.tamanoEquipo;
  const sizes = A.tamanos(eleg, max);
  return `<div class="panel" data-ev="${ev}"><header class="ph"><div class="in"><div><span class="phk">Panel de control</span><h1>${esc(E.nombre)}</h1></div>
    ${SITIO ? '' : `<div class="tabs" role="tablist">${EVS.map(e => `<button role="tab" class="${e === ev ? 'on' : ''}" data-a="go" data-h="panel-${e}">${esc(C.eventos[e].nombre)}</button>`).join('')}</div>`}
    <span class="sp" style="flex:1"></span>${S.modo === 'demo' ? '<span class="chip" style="background:var(--cr);color:var(--ink)">Modo demo · datos ficticios</span>' : `<button class="btn sm alt" style="color:#fff" data-a="salirAdmin">Salir del panel</button>`}</div></header>
  <div class="pw">
    <div class="row" style="justify-content:space-between"><div class="row">${estadoChip}<span class="chip">${esc(E.sub)}</span></div>
      <div class="row"><a class="btn sm alt" href="${esc(urlDe(ev, 'phone'))}" target="${SITIO ? '_blank' : '_self'}" rel="noopener">Abrir celular</a><a class="btn sm alt" href="${esc(urlDe(ev, 'pantalla'))}" target="${SITIO ? '_blank' : '_self'}" rel="noopener">Abrir pantalla grande</a></div></div>
    <div class="kpis">
      <div class="kpi"><b>${P.length}</b><span>entraron a la app</span></div>
      <div class="kpi"><b>${P.filter(p => p.voto).length}</b><span>votaron el dial</span></div>
      <div class="kpi"><b>${listas}</b><span>cartas listas</span></div>
      <div class="kpi"><b>${eleg}</b><span>entran al armado</span></div>
      <div class="kpi"><b>${P.filter(p => p.origen === 'app' || p.origen === 'panel').length}</b><span>no estaban en Luma</span></div>
      <div class="kpi"><b>${sizes.length}</b><span>equipos (${sizes.filter(s => s === max).length} de ${max}${sizes.some(s => s < max) ? ', ' + sizes.filter(s => s < max).length + ' de ' + (max - 1) : ''})</span></div>
    </div>
    <div class="box"><h2>El dial</h2>
      <div class="dlab"><span class="di">${I(E.dial.a.ico)} ${esc(E.dial.a.t)} · ${d.pctParecida} % (${d.parecida})</span><span class="di">(${d.distinta}) ${d.pctDistinta} % · ${esc(E.dial.b.t)} ${I(E.dial.b.ico)}</span></div>
      <div class="dialbar d"><b style="width:${d.pctParecida}%"></b></div>
      <p style="margin:6px 0 0;font-size:14px;color:var(--mut)">El porcentaje ajusta cuánto pesa el ${ev === 'pibas' ? 'rubro (la ola)' : 'rubro (a qué se dedica cada persona)'} en el armado.</p></div>
    ${E.sorteo && E.sorteo.activo ? sorteoBox(ev, E, st) : ''}
    ${acciones(ev, st, eleg)}
    ${st.equipos.length ? equiposBox(ev, E, st) : ''}
    ${personasBox(ev, E, st)}
    <div class="box"><h2>Base de Luma</h2>
      <p style="margin:0 0 10px;color:var(--mut)">${st.luma.length ? `Hay <b>${st.luma.length}</b> personas cargadas de Luma: el ingreso las reconoce por mail o por nombre y apellido.` : 'Todavía no cargaste la base de Luma. Sin ella la app funciona igual: quien entra se suma solo.'}</p>
      <label class="btn sm alt" style="cursor:pointer">Cargar CSV exportado de Luma<input type="file" accept=".csv,text/csv" data-c="luma" hidden></label></div>
    <details class="box" data-k="tools" ${pui.open.tools ? 'open' : ''}><summary style="cursor:pointer;font-weight:700;font-size:20px;min-height:44px;display:flex;align-items:center">Herramientas de prueba</summary>
      <p style="color:var(--mut);margin:6px 0 10px">${REAL ? 'Ojo: esto escribe en la base real. Usalo para ensayar y después reiniciá el evento antes de abrirlo al público.' : 'Datos ficticios para recorrer la demo.'}</p><div class="row">
      <button class="btn sm" data-a="fake" data-n="8" data-c2="1">Sumar 8 personas de prueba con carta</button>
      <button class="btn sm alt" data-a="fake" data-n="2" data-c2="0">Sumar 2 sin terminar</button>
      <button class="btn sm alt ${pui.confirm === 'reset' ? 'danger' : ''}" data-a="reset">${pui.confirm === 'reset' ? 'Tocá de nuevo para borrar todo' : 'Reiniciar este evento desde cero'}</button></div></details>
    ${firma()}
  </div></div>`;
}

function sorteoBox(ev, E, st) {
  const T = E.sorteo, s = sor(st), P = st.personas, pool = bolillero(st), act = activos(s), spin = girando(s);
  const si = enSorteo(st).length, no = P.filter(p => p.escenario === 'no').length, nada = P.length - si - no;
  const slot = i => {
    const x = act[i]; if (!x) return `<div class="slot vacio"><b>${i + 1}</b><span>Cupo libre</span></div>`;
    const p = S.persona(ev, x.id) || {}; const esta = spin && s.giro.id === x.id;
    return `<div class="slot ${x.estado}"><b>${i + 1}</b><span class="sn">${esta ? '…' : esc(p.apodo)}<small>${esta ? 'girando' : esc((p.nombre || '') + ' ' + (p.apellido || '')) + (p.proyecto ? ' · ' + esc(p.proyecto) : '')}</small>
      ${!esta && p.escenarioLinea ? `<em>"${esc(p.escenarioLinea)}"</em>` : ''}</span>
      ${esta ? '' : x.estado === 'confirmada' ? '<span class="chip gr">✓ Llegó</span>' : `<span class="chip or">Esperando que se acerque</span><div class="row"><button class="btn sm" data-a="slotOk" data-id="${x.id}">Llegó ✓</button><button class="btn sm alt" data-a="slotNo" data-id="${x.id}">No está · sortear otra</button></div>`}</div>`;
  };
  return `<div class="box sorteo"><div class="row" style="justify-content:space-between"><h2>Sorteo en vivo</h2>
    <label class="sw"><input type="checkbox" data-c="enPantalla" ${s.enPantalla ? 'checked' : ''}> Mostrar en la pantalla grande</label></div>
    <div class="row" style="margin-bottom:12px"><span class="chip pk">${si} en el sorteo</span><span class="chip">${no} dijeron que no</span><span class="chip">${nada} todavía no eligieron</span><span class="chip">${pool.length} quedan en el bolillero</span></div>
    <div class="reelw"><div id="reel" class="reel">${s.giro ? '' : '¿Quién será?'}</div><p class="frase2">${esc(T.frase)}</p></div>
    <div class="row" style="justify-content:center;margin:12px 0 16px"><button class="btn" data-a="sortear" ${spin || !pool.length || act.length >= T.cupos ? 'disabled' : ''}>${act.length >= T.cupos ? (T.cupos === 1 ? 'Ya hay piba sorteada' : 'Cupos completos') : !pool.length ? 'No queda nadie en el bolillero' : 'Sortear'}</button></div>
    <div class="slots">${Array.from({ length: T.cupos }, (_, i) => slot(i)).join('')}</div>
    <details style="margin-top:14px" data-k="sorteoLista" ${pui.open.sorteoLista ? 'open' : ''}><summary style="cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center">${si === 1 ? 'La piba que se sumó' : `Las ${si} pibas que se sumaron`} (y qué contó de su proyecto o carrera)</summary>
      <ul style="margin:6px 0 0;padding-left:20px">${enSorteo(st).map(p => `<li><b>${esc(p.apodo)}</b> · ${esc(p.nombre)} ${esc(p.apellido)}${p.proyecto ? ' · ' + esc(p.proyecto) : ''}${p.escenarioLinea ? ` — <em>${esc(p.escenarioLinea)}</em>` : ''}</li>`).join('') || '<li>Todavía nadie.</li>'}</ul></details>
    <div class="row" style="margin-top:12px"><button class="lnk ${pui.confirm === 'resetS' ? 'danger' : ''}" data-a="resetSorteo">${pui.confirm === 'resetS' ? (T.cupos === 1 ? 'Tocá de nuevo: se borra el resultado' : 'Tocá de nuevo: se borran los cupos') : 'Reiniciar sorteo'}</button></div></div>`;
}
function acciones(ev, st, eleg) {
  let b = '';
  if (st.estado === 'abierto') b = `<button class="btn" data-a="armar" ${eleg < 2 ? 'disabled' : ''}>Cerrar ingreso y armar equipos</button><span style="font-size:14px;color:var(--mut)">Los celulares no ven nada hasta que toquen Revelar.</span>`;
  if (st.estado === 'cerrado') b = `<button class="btn ${pui.confirm === 'revelar' ? 'danger' : ''}" data-a="revelar">${pui.confirm === 'revelar' ? 'Tocá de nuevo para revelar' : 'Revelar equipos'}</button>
    <button class="btn alt" data-a="armar">Volver a armar</button><button class="btn alt" data-a="reabrir">Reabrir ingreso</button>`;
  if (st.estado === 'revelado') b = `<button class="btn alt ${pui.confirm === 'ocultar' ? 'danger' : ''}" data-a="ocultar">${pui.confirm === 'ocultar' ? 'Tocá de nuevo para ocultar' : 'Ocultar equipos'}</button><span style="font-size:14px;color:var(--mut)">Lo que muevas ahora se ve al instante en los celulares.</span>`;
  const m = st.meta;
  return `<div class="box"><h2>Armado</h2><div class="row">${b}</div>
  ${m ? `<p style="margin:12px 0 0">Afinidad lograda: <b>${m.puntaje}</b> puntos · un armado al azar daría <b>${m.azar}</b>. ${m.viol ? `<b style="color:#b00020">${m.viol} choque(s) de misma empresa que no se pudieron evitar.</b>` : 'Sin choques de misma empresa.'}</p>` : ''}</div>`;
}

function equiposBox(ev, E, st) {
  const opts = n => st.equipos.map(e => `<option value="${e.n}" ${e.n === n ? 'selected' : ''}>Equipo ${e.n}</option>`).join('') + `<option value="nuevo">Equipo nuevo</option><option value="0">Sin equipo</option>`;
  const sinEq = st.personas.filter(p => !p.equipo && elegible(p));
  return `<div class="box"><div class="row" style="justify-content:space-between"><h2>Equipos (${st.equipos.length})</h2><div class="row"><button class="btn sm alt" data-a="addEq">Agregar equipo</button><button class="btn sm alt" data-a="recalcAll">Recalcular textos</button></div></div>
  ${sinEq.length ? `<p style="color:#b00020;font-weight:600">Sin equipo: ${sinEq.map(p => esc(p.apodo)).join(', ')}. Asignalas desde la tabla de personas.</p>` : ''}
  <div class="teams">${st.equipos.map(e => {
    const mem = e.miembros.map(id => S.persona(ev, id)).filter(Boolean);
    const av = A.avisos(ev, mem, C.tamanoEquipo);
    return `<div class="team"><h3>Equipo ${e.n} <span class="chip">${mem.length}</span></h3>
      ${mem.map(m => `<div class="tm"><span class="nm">${esc(m.apodo)}<small>${esc(m.nombre)} ${esc(m.apellido)}${m.proyecto ? ' · ' + esc(m.proyecto) : ''}</small></span>
        <select aria-label="Mover a ${esc(m.apodo)}" data-c="mover" data-id="${m.id}">${opts(e.n)}</select></div>`).join('') || '<p style="color:var(--mut)">Vacío</p>'}
      ${av.map(a => `<span class="av2">⚠ ${esc(a)}</span>`).join('')}
      <label for="cm${e.n}">Lo que tienen en común</label><input id="cm${e.n}" value="${esc(e.comun || '')}" data-c="comun" data-n="${e.n}">
      <label for="tx${e.n}">Por qué se juntaron</label><textarea id="tx${e.n}" data-c="lineas" data-n="${e.n}">${esc((e.lineas || []).join('\n'))}</textarea>
      <div class="row" style="margin-top:8px;justify-content:space-between"><span style="font-size:13px;color:var(--mut)">Rompehielos n.º ${(e.hielo || 0) + 1}</span><button class="lnk" data-a="recalc" data-n="${e.n}">Recalcular texto</button></div></div>`;
  }).join('')}</div></div>`;
}

function personasBox(ev, E, st) {
  const F = { todas: () => true, sinCarta: p => !p.completo, sinEquipo: p => !p.equipo, app: p => p.origen !== 'luma', tarde: p => p.tarde, fuera: p => !elegible(p) };
  const FL = { todas: 'Todas', sinCarta: 'Sin carta', sinEquipo: 'Sin equipo', app: 'No estaban en Luma', tarde: 'Llegaron tarde', fuera: 'Fuera del armado' };
  const q = A.norm(pui.q);
  const rows = st.personas.filter(F[pui.filtro]).filter(p => !q || A.norm([p.nombre, p.apellido, p.apodo, p.proyecto, p.mail].join(' ')).includes(q));
  const eqOpts = p => `<option value="0">—</option>` + st.equipos.map(e => `<option value="${e.n}" ${p.equipo === e.n ? 'selected' : ''}>${e.n}</option>`).join('');
  return `<div class="box"><div class="row" style="justify-content:space-between"><h2>Personas (${st.personas.length})</h2>
    <div class="row"><button class="btn sm alt" data-a="csvCopy">Copiar CSV</button><button class="btn sm alt" data-a="csvDl">Descargar CSV</button></div></div>
  <div class="row" style="margin:6px 0 10px"><input style="max-width:320px" id="buscar" placeholder="Buscar por nombre, apodo o proyecto" value="${esc(pui.q)}" data-c="buscar">
    ${Object.keys(F).map(k => `<button class="chip ${pui.filtro === k ? 'or' : ''}" style="min-height:36px" data-a="filtro" data-f="${k}">${FL[k]}</button>`).join('')}</div>
  <div class="scroll"><table class="stack"><thead><tr><th>Apodo</th><th>Nombre</th><th>Proyecto</th><th>Origen</th><th>Carta</th><th>Equipo</th><th>Armado</th><th></th></tr></thead><tbody>
  ${rows.map(p => `<tr><td data-l="Apodo"><b>${esc(p.apodo)}</b></td><td data-l="Nombre">${esc(p.nombre)} ${esc(p.apellido)}</td><td data-l="Proyecto">${esc(p.proyecto) || '—'}</td>
    <td data-l="Origen">${p.origen === 'luma' ? '<span class="chip">✓ Luma</span>' : '<span class="chip pk">Se sumó en la app · revisar</span>'}${p.tarde ? ' <span class="chip or">Tarde</span>' : ''}</td>
    <td data-l="Carta">${p.completo ? '✓ lista' : (p.voto ? 'a medias' : 'sin carta')}</td>
    <td data-l="Equipo">${st.equipos.length ? `<select style="min-height:36px;width:auto;padding:4px 8px" aria-label="Equipo de ${esc(p.apodo)}" data-c="mover" data-id="${p.id}">${eqOpts(p)}</select>` : '—'}</td>
    <td data-l="Armado">${p.completo ? `<button class="lnk" data-a="excluir" data-id="${p.id}">${p.excluir ? 'Volver a sumar' : 'Dejar afuera'}</button>` : `<button class="lnk" data-a="incluir" data-id="${p.id}">${p.incluirIgual ? 'Quitar' : 'Incluir igual'}</button>`}</td>
    <td><button class="lnk ${pui.confirm === 'del' + p.id ? 'danger' : ''}" data-a="borrar" data-id="${p.id}">${pui.confirm === 'del' + p.id ? '¿Seguro?' : 'Borrar'}</button></td></tr>`).join('') || `<tr><td colspan="8" style="color:var(--mut)">Todavía no hay personas acá.</td></tr>`}
  </tbody></table></div>
  <form id="fAdd" class="row" style="margin-top:14px" novalidate><strong style="width:100%">Sumar a mano</strong>
    <input id="aNom" placeholder="Nombre" style="max-width:180px"><input id="aApe" placeholder="Apellido" style="max-width:180px"><input id="aApo" placeholder="Apodo" style="max-width:160px"><input id="aPro" placeholder="Proyecto (opcional)" style="max-width:200px">
    <button class="btn sm" type="submit">Sumar</button></form></div>`;
}

/* ---------- operaciones de armado ---------- */
function teamFeedback(ev, eq) {
  const st = S.get(ev), mem = eq.miembros.map(id => S.persona(ev, id)).filter(Boolean);
  const fb = A.feedback(ev, mem, A.dialInfo(st.personas.filter(elegible)), C.eventos[ev]);
  eq.comun = fb.comun; eq.lineas = fb.lineas;
}
function hielos(ev, k) { const n = C.eventos[ev].rompehielos.length, idx = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } return Array.from({ length: k }, (_, i) => idx[i % n]); }
function armar(ev) {
  const st = S.get(ev), eleg = st.personas.filter(elegible);
  const r = A.armar(ev, eleg, { max: C.tamanoEquipo });
  const hs = hielos(ev, r.equipos.length);
  const equipos = r.equipos.map((e, i) => { const eq = { n: e.n, miembros: e.miembros, hielo: hs[i] }; return eq; });
  S.setEquipos(ev, equipos, null);
  equipos.forEach(e => teamFeedback(ev, e));
  let viol = 0; equipos.forEach(e => { viol += A.avisos(ev, e.miembros.map(id => S.persona(ev, id)), 99).filter(a => a.startsWith('Misma')).length; });
  st.personas.forEach(p => { if (!elegible(p)) p.equipo = null; });
  S.setEquipos(ev, equipos, { puntaje: r.puntaje, azar: r.azar, viol, ts: Date.now() });
  if (st.estado === 'abierto') S.setEstado(ev, 'cerrado');
  toast('Listo: ' + equipos.length + ' equipos armados');
}
function renumerar(ev, equipos) {
  const st = S.get(ev), viejo = {}, ok = equipos.filter(e => e.miembros.length);
  ok.forEach((e, i) => { viejo[e.n] = i + 1; e.n = i + 1; });
  return ok;
}
function mover(ev, id, dest) {
  const st = S.get(ev); let eqs = st.equipos.map(e => Object.assign({}, e, { miembros: e.miembros.filter(m => m !== id) }));
  const antes = st.equipos.find(e => e.miembros.includes(id));
  if (dest === 'nuevo') { const n = eqs.length + 1; eqs.push({ n, miembros: [id], hielo: hielos(ev, 1)[0] }); dest = n; }
  else { dest = +dest; const t = eqs.find(e => e.n === dest); if (t) { if (t.miembros.length >= C.tamanoEquipo) { toast('El Equipo ' + dest + ' ya tiene ' + C.tamanoEquipo + ': mové a alguien primero'); render(); return; } t.miembros.push(id); } }
  const tocados = [dest, antes && antes.n];
  eqs.filter(e => tocados.includes(e.n)).forEach(e => teamFeedback(ev, e));
  eqs = renumerar(ev, eqs);
  S.setEquipos(ev, eqs);
}
function csv(ev) {
  const st = S.get(ev), E = C.eventos[ev], qs = E.preguntas;
  const head = ['apodo', 'nombre', 'apellido', 'mail', 'mail_alternativo', 'proyecto', 'origen', 'llego_tarde', 'voto_dial', ...qs.map(q => q.id), 'carta_completa', 'equipo'];
  const lab = (q, v) => q.tipo === 'barra' ? (v == null ? '' : v) : ((q.opciones.find(o => o.id === v) || {}).t || '');
  const rows = st.personas.map(p => [p.apodo, p.nombre, p.apellido, p.mail, p.mailAlt, p.proyecto, p.origen, p.tarde ? 'sí' : 'no', p.voto || '', ...qs.map(q => lab(q, p.resp[q.id])), p.completo ? 'sí' : 'no', p.equipo || '']);
  return [head, ...rows].map(r => r.map(c => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\n');
}

// CSV exportado de Luma: detecta columnas de nombre, apellido y mail
function parseLuma(txt) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < txt.length; i++) { const c = txt[i];
    if (q) { if (c === '"') { if (txt[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === ',' || c === ';') { row.push(cur); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; } else cur += c; }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  if (rows.length < 2) return [];
  const h = rows[0].map(x => A.norm(x).replace(/[^a-z_ ]/g, ''));
  const idx = re => h.findIndex(x => re.test(x));
  const iN = idx(/^(first_?name|nombre)$/), iA = idx(/^(last_?name|apellido)$/), iF = idx(/^(name|nombre completo|full_?name)$/), iM = idx(/mail/);
  return rows.slice(1).map(r => {
    let nombre = iN >= 0 ? r[iN] : '', apellido = iA >= 0 ? r[iA] : '';
    if (!nombre && iF >= 0) { const parts = (r[iF] || '').trim().split(/\s+/); nombre = parts.shift() || ''; apellido = apellido || parts.join(' '); }
    return { nombre: (nombre || '').trim(), apellido: (apellido || '').trim(), mail: (iM >= 0 ? r[iM] || '' : '').trim() };
  }).filter(p => p.nombre || p.mail);
}

/* ============================================================
   PANTALLA GRANDE
   ============================================================ */
let bigTimer = null, bigPage = 0;
function big(ev) {
  const E = C.eventos[ev], st = S.get(ev), P = st.personas, d = A.dialInfo(P);
  if (E.sorteo && E.sorteo.activo && sor(st).enPantalla) return sorteoBig(ev, E, st);
  if (st.estado === 'revelado' && st.equipos.length) {
    const per = 8, pages = Math.ceil(st.equipos.length / per); bigPage = bigPage % pages;
    const eqs = st.equipos.slice(bigPage * per, bigPage * per + per);
    return `<main class="big" data-ev="${ev}">${blobs(ev)}${bigTop(E)}<div class="tt">Los equipos</div>
      <p style="font-size:clamp(18px,1.8vw,28px);margin:.6vw 0 0;position:relative;z-index:1">Votaron ${d.pctParecida} % "${esc(E.dial.a.t)}" · ${d.pctDistinta} % "${esc(E.dial.b.t)}"${pages > 1 ? ` · página ${bigPage + 1} de ${pages}` : ''}</p>
      <div class="bteams">${eqs.map((e, i) => `<div class="bteam" style="animation-delay:${i * .06}s"><b>Equipo ${e.n}</b><div>${e.miembros.map(id => S.persona(ev, id)).filter(Boolean).map(m => esc(m.apodo)).join(' · ')}</div></div>`).join('')}</div></main>`;
  }
  const listas = P.filter(p => p.completo).length;
  const url = urlDe(ev, 'phone');
  return `<main class="big" data-ev="${ev}">${blobs(ev)}${bigTop(E)}<div class="tt">${esc(E.nombre)}</div>
    <div class="gridq"><div class="qr"><div id="qr"></div></div>
    <div><p style="font-size:clamp(22px,2.4vw,38px);font-weight:600;margin:0">Escaneá, respondé tu carta y te armamos equipo.</p>
      <div class="giant">${listas}<span style="font-size:.35em;letter-spacing:-.02em"> / ${P.length}</span></div>
      <p style="font-size:clamp(18px,1.8vw,28px);margin:.4vw 0 2vw">cartas listas de las personas que ya entraron</p>
      <div class="dlab" style="font-size:clamp(16px,1.5vw,24px)"><span class="di">${I(E.dial.a.ico)} ${esc(E.dial.a.t)} · ${d.pctParecida} %</span><span class="di">${d.pctDistinta} % · ${esc(E.dial.b.t)} ${I(E.dial.b.ico)}</span></div>
      <div class="dialbar" style="height:28px;border-radius:16px"><b style="width:${d.pctParecida}%"></b></div>
      ${st.estado === 'cerrado' ? '<p style="font-size:clamp(22px,2.4vw,40px);font-weight:800;margin-top:2vw">Barajando equipos…</p>' : ''}
    </div></div>${firma()}</main>`;
}
const bigTop = E => `<div class="bigtop">${sponsor(E)}<button class="btn sm" data-a="sonido">${sonidoOn && !mute ? '🔊 Sonido activado' : '🔇 Activar sonido'}</button></div>`;
function sorteoBig(ev, E, st) {
  const n = enSorteo(st).length, T = E.sorteo, s = sor(st), act = activos(s), spin = girando(s);
  return `<main class="big" data-ev="${ev}">${blobs(ev)}${bigTop(E)}<div class="tt">¿Quién sube al escenario?</div>
    <p style="font-size:clamp(20px,2vw,32px);margin:.6vw 0 0;position:relative;z-index:1">${n === 1 ? '1 piba se sumó' : n + ' pibas se sumaron'} al sorteo · ${T.cupos === 1 ? 'hay un solo lugar, de 5 minutos' : T.cupos + ' lugares de 5 minutos'}</p>
    <div class="reelw big2"><div id="reel" class="reel">${s.giro ? '' : '¿Quién será?'}</div><p class="frase2">${esc(T.frase)}</p></div>
    <div class="bslots${T.cupos === 1 ? ' uno' : ''}" style="grid-template-columns:repeat(${Math.min(T.cupos, 4)},minmax(0,1fr))">${Array.from({ length: T.cupos }, (_, i) => { const x = act[i], p = x && S.persona(ev, x.id), oculto = spin && x && s.giro.id === x.id;
      return `<div class="bslot ${x && !oculto ? 'on' : ''}"><span>${T.cupos === 1 ? 'Se suma al panel' : i + 1}</span><b>${x && !oculto ? esc(p.apodo) : '?'}</b>${x && !oculto && p.proyecto ? `<small>${esc(p.proyecto)}</small>` : ''}</div>`; }).join('')}</div>
    ${firma()}</main>`;
}
function afterBig(ev) {
  runReel(ev, true);
  const el = document.getElementById('qr');
  if (el) { if (window.QRCode) new QRCode(el, { text: urlDe(ev, 'phone'), width: 360, height: 360, colorDark: '#26170F', colorLight: '#F9EAE1', correctLevel: QRCode.CorrectLevel.M }); else el.textContent = 'QR no disponible'; }
  const st = S.get(ev);
  if (!bigTimer && st.estado === 'revelado' && st.equipos.length > 8) bigTimer = setInterval(() => { bigPage++; render(); }, 9000);
}

/* ============================================================
   INICIO DE LA DEMO
   ============================================================ */
function hub() {
  const L = (e, v) => REAL ? './' + e + '/' + (v === 'phone' ? '' : v + '/') : '#' + (v === 'phone' ? e : v + '-' + e);
  return `<main class="hub"><div class="in"><span class="logo" style="font-size:34px">fardo</span>
  <h1 style="margin-top:14px">Match · Punta Tech</h1>
  <p style="font-size:19px;max-width:620px">${REAL ? 'Cada evento tiene su propio link para el público, su panel y su pantalla grande. Comparten la misma base.' : 'Demo para recorrer con Cami. Los datos son ficticios y viven solo en este navegador. Abrí el celular en una pestaña y el panel en otra: se sincronizan solos.'}</p>
  <div class="hubg">${EVS.map(e => { const E = C.eventos[e]; return `<div class="hubc" data-ev="${e}"><h2 style="font-size:30px">${esc(E.nombre)}</h2><p style="margin:6px 0 0;color:var(--mut)">${esc(E.sub)}</p>
    <div class="row"><a class="btn sm" href="${L(e, 'phone')}">Celular (público)</a><a class="btn sm alt" href="${L(e, 'panel')}">Panel</a><a class="btn sm alt" href="${L(e, 'pantalla')}">Pantalla grande</a></div></div>`; }).join('')}</div>
  ${firma()}</div></main>`;
}

/* ============================================================
   ACCIONES
   ============================================================ */
const R = () => route();
const ACT = {
  go: b => { location.hash = b.dataset.h; },
  mute: () => { mute = !mute; ls.set('fm_mute', mute ? '1' : '0'); render(); },
  sonido: () => { if (sonidoOn && !mute) { mute = true; } else { mute = false; sonidoOn = true; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) {} sDone(); } ls.set('fm_mute', mute ? '1' : '0'); render(); },
  noSoy: () => { S.salir(R().ev); ui = fresh(); render(); scrollTo(0, 0); },
  votar: b => { const ev = R().ev, p = me(ev); p.voto = b.dataset.v; sTap(4); ui.cambiarVoto = false; S.guardar(ev, p); scrollTo(0, 0); },
  reVoto: () => { ui.cambiarVoto = true; render(); scrollTo(0, 0); },
  resp: b => {
    const ev = R().ev, E = C.eventos[ev], p = me(ev), qi = ui.qi, q = E.preguntas[qi];
    p.resp[q.id] = b.dataset.v; sTap(qi);
    b.classList.add('sel'); held = true;
    setTimeout(() => { held = false; avanzar(ev, E, p); }, 260);
  },
  barraOk: () => { const ev = R().ev, E = C.eventos[ev], p = me(ev), q = E.preguntas[ui.qi]; p.resp[q.id] = +document.getElementById('rng').value; sTap(ui.qi); avanzar(ev, E, p); },
  atras: () => { if (ui.qi > 0) { ui.qi--; render(); } else { ui.cambiarVoto = true; render(); } scrollTo(0, 0); },
  editar: () => { ui.editando = true; ui.qi = 0; render(); scrollTo(0, 0); },
  finEdit: () => { ui.editando = false; ui.qi = null; render(); scrollTo(0, 0); },
  otraQ: () => { ui.hieloOff++; sTap(ui.hieloOff % 8); render(); },
  todas: () => { ui.todas = !ui.todas; render(); },
  escena: b => { const ev = R().ev, p = me(ev); p.escenario = b.dataset.v; if (b.dataset.v === 'si') sTap(6); S.guardar(ev, p); },
  voy: () => { const ev = R().ev, p = me(ev), s = sor(S.get(ev)), x = s.slots.find(x => x.id === p.id); if (x) { ss.set('fm_toco_' + x.ts, 'visto'); S.sorteoYo(ev, 'confirmada'); sDone(); } },
  paso: () => { const ev = R().ev, p = me(ev), s = sor(S.get(ev)), x = s.slots.find(x => x.id === p.id); if (x) { ss.set('fm_toco_' + x.ts, 'visto'); S.sorteoYo(ev, 'paso'); } },
  // panel
  salirAdmin: () => { S.salirAdmin(R().ev); render(); },
  sortear: () => { const ev = R().ev, st = S.get(ev), s = sor(st), pool = bolillero(st); if (!pool.length || girando(s) || activos(s).length >= C.eventos[ev].sorteo.cupos) return;
    const w = pool[Math.floor(Math.random() * pool.length)], ts = Date.now(); s.slots.push({ id: w.id, estado: 'sorteada', ts }); s.giro = { ts, id: w.id }; S.setSorteo(ev, s); },
  slotOk: b => { const ev = R().ev, s = sor(S.get(ev)), x = s.slots.find(x => x.id === b.dataset.id); if (x) { x.estado = 'confirmada'; S.setSorteo(ev, s); } },
  slotNo: b => { const ev = R().ev, s = sor(S.get(ev)), x = s.slots.find(x => x.id === b.dataset.id); if (x) { x.estado = 'paso'; S.setSorteo(ev, s); toast('Listo: el cupo quedó libre para sortear otra'); } },
  resetSorteo: () => { const ev = R().ev; if (pui.confirm !== 'resetS') { pui.confirm = 'resetS'; render(); setTimeout(() => { if (pui.confirm === 'resetS') { pui.confirm = ''; render(); } }, 3500); return; } pui.confirm = ''; S.resetSorteo(ev); toast('Sorteo reiniciado'); },
  armar: () => { const ev = R().ev; pui.confirm = ''; armar(ev); },
  revelar: () => { const ev = R().ev; if (pui.confirm !== 'revelar') { pui.confirm = 'revelar'; render(); setTimeout(() => { if (pui.confirm === 'revelar') { pui.confirm = ''; render(); } }, 3500); return; } pui.confirm = ''; S.setEstado(ev, 'revelado'); toast('¡Revelado!'); },
  ocultar: () => { const ev = R().ev; if (pui.confirm !== 'ocultar') { pui.confirm = 'ocultar'; render(); setTimeout(() => { if (pui.confirm === 'ocultar') { pui.confirm = ''; render(); } }, 3500); return; } pui.confirm = ''; S.setEstado(ev, 'cerrado'); },
  reabrir: () => { const ev = R().ev; S.setEstado(ev, 'abierto'); },
  reset: () => { const ev = R().ev; if (pui.confirm !== 'reset') { pui.confirm = 'reset'; render(); setTimeout(() => { if (pui.confirm === 'reset') { pui.confirm = ''; render(); } }, 3500); return; } pui.confirm = ''; S.reset(ev); toast('Evento reiniciado'); },
  fake: b => { S.sumarFicticias(R().ev, +b.dataset.n, b.dataset.c2 === '1'); },
  addEq: () => { const ev = R().ev, st = S.get(ev); S.setEquipos(ev, [...st.equipos, { n: st.equipos.length + 1, miembros: [], hielo: hielos(ev, 1)[0] }]); },
  recalc: b => { const ev = R().ev, st = S.get(ev), e = st.equipos.find(e => e.n === +b.dataset.n); teamFeedback(ev, e); S.setEquipos(ev, st.equipos); },
  recalcAll: () => { const ev = R().ev, st = S.get(ev); st.equipos.forEach(e => teamFeedback(ev, e)); S.setEquipos(ev, st.equipos); toast('Textos recalculados'); },
  filtro: b => { pui.filtro = b.dataset.f; render(); },
  excluir: b => { const ev = R().ev, p = S.persona(ev, b.dataset.id); p.excluir = !p.excluir; S.guardar(ev, p); },
  incluir: b => { const ev = R().ev, p = S.persona(ev, b.dataset.id); p.incluirIgual = !p.incluirIgual; S.guardar(ev, p); },
  borrar: b => { const ev = R().ev, k = 'del' + b.dataset.id; if (pui.confirm !== k) { pui.confirm = k; render(); setTimeout(() => { if (pui.confirm === k) { pui.confirm = ''; render(); } }, 3500); return; } pui.confirm = ''; S.borrar(ev, b.dataset.id); const st = S.get(ev); S.setEquipos(ev, renumerar(ev, st.equipos)); },
  csvCopy: () => { navigator.clipboard.writeText(csv(R().ev)).then(() => toast('CSV copiado: pegalo en Google Sheets'), () => toast('No se pudo copiar')); },
  csvDl: () => { const ev = R().ev, a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv(ev)], { type: 'text/csv' })); a.download = 'match-' + ev + '.csv'; document.body.appendChild(a); a.click(); a.remove(); toast('Si no se descargó, usá "Copiar CSV"'); }
};
function avanzar(ev, E, p) {
  if (ui.qi < E.preguntas.length - 1) { ui.qi++; S.guardar(ev, p); scrollTo(0, 0); return; }
  const primera = !p.completo; p.completo = true; ui.editando = false; ui.qi = null; S.guardar(ev, p); scrollTo(0, 0);
  sDone(); if (primera) confeti();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && $app.contains(b) && ACT[b.dataset.a]) { e.preventDefault(); ACT[b.dataset.a](b, e); } });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.c === 'rng') { const q = C.eventos[R().ev].preguntas[ui.qi]; document.getElementById('tramo').textContent = tramo(q, +t.value); }
  if (t.dataset.c === 'buscar') { pui.q = t.value; const pos = t.selectionStart; render(); const n = document.getElementById('buscar'); n.focus(); n.setSelectionRange(pos, pos); }
});
document.addEventListener('change', e => {
  const t = e.target, ev = R().ev;
  if (t.dataset.c === 'luma' && t.files && t.files[0]) {
    t.files[0].text().then(txt => { const lista = parseLuma(txt); if (!lista.length) { toast('No encontré nombres ni mails en ese archivo'); return; } S.cargarLuma(ev, lista).then(nn => toast('Listo: ' + nn + ' personas de Luma cargadas')); });
    t.value = ''; return;
  }
  if (t.dataset.c === 'enPantalla') { const s = sor(S.get(ev)); s.enPantalla = t.checked; S.setSorteo(ev, s); }
  if (t.dataset.c === 'linea') { const p = me(ev); p.escenarioLinea = t.value.trim(); S.guardar(ev, p); toast('Guardado: solo lo ve ' + C.eventos[ev].sorteo.con); }
  if (t.dataset.c === 'mover') { mover(ev, t.dataset.id, t.value === 'nuevo' ? 'nuevo' : t.value); }
  if (t.dataset.c === 'comun' || t.dataset.c === 'lineas') {
    const st = S.get(ev), eq = st.equipos.find(x => x.n === +t.dataset.n);
    if (t.dataset.c === 'comun') eq.comun = t.value; else eq.lineas = t.value.split('\n').map(s => s.trim()).filter(Boolean);
    S.setEquipos(ev, st.equipos); toast('Texto guardado');
  }
});
document.addEventListener('submit', e => {
  if (e.target.id === 'fLock') {
    e.preventDefault(); const ev = R().ev, c = document.getElementById('lCod').value, b = e.target.querySelector('button');
    if (!c.trim()) return; b.disabled = true; b.textContent = 'Verificando…';
    S.admin(ev, c).then(() => { pui.lockErr = ''; render(); }).catch(err => { pui.lockErr = /codigo/.test(err.message) ? 'Ese código no es el de este panel.' : 'No pudimos conectar con la base. Probá de nuevo.'; render(); });
    return;
  }
  if (e.target.id !== 'fAdd') return; e.preventDefault();
  const g = id => document.getElementById(id).value.trim(), ev = R().ev;
  if (!g('aNom') || !g('aApe')) { toast('Falta nombre o apellido'); return; }
  const nom = g('aNom'), apo = g('aApo') || nom; S.agregar(ev, { nombre: nom, apellido: g('aApe'), apodo: apo, proyecto: g('aPro') }).then(() => toast('Sumada: ' + apo));
  e.target.reset();
});

render();
// Parallax suave de los objetos flotantes (se apaga con "reducir movimiento")
if (!reduce) {
  let px = 0, py = 0, sy = 0, raf = 0;
  const upd = () => { raf = 0; document.documentElement.style.setProperty('--px', px.toFixed(3)); document.documentElement.style.setProperty('--py', py.toFixed(3)); document.documentElement.style.setProperty('--sy', sy.toFixed(1)); };
  const q = () => { if (!raf) raf = requestAnimationFrame(upd); };
  addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; q(); }, { passive: true });
  addEventListener('scroll', () => { sy = scrollY; q(); }, { passive: true });
}
}
