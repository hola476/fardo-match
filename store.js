/* ============================================================
   Datos. MODO DEMO: todo vive en este navegador (localStorage +
   sincronización entre pestañas). Con Supabase configurado, este
   archivo es el único que cambia: la app usa la misma interfaz.
   ============================================================ */
(function () {
  const CFG = window.MATCH_CONFIG;
  const KEY = 'fardo_match_demo_v1';
  const listeners = new Set();
  let bc = null; try { bc = new BroadcastChannel('fardo_match'); } catch (e) {}

  // Base ficticia "como si viniera de Luma" (datos de ejemplo)
  const LUMA_DEMO = {
    pibas: [
      { nombre: 'Lucía', apellido: 'Ferreyra', mail: 'lucia@ejemplo.com' },
      { nombre: 'Martina', apellido: 'Sosa', mail: 'martina@ejemplo.com' },
      { nombre: 'Sofía', apellido: 'Pereyra', mail: 'sofi@ejemplo.com' }
    ],
    juegos: [
      { nombre: 'Tomás', apellido: 'Rivero', mail: 'tomas@ejemplo.com' },
      { nombre: 'Valentina', apellido: 'Paz', mail: 'vale@ejemplo.com' },
      { nombre: 'Juan', apellido: 'Acosta', mail: 'juan@ejemplo.com' }
    ]
  };

  const sorteoVacio = () => ({ enPantalla: false, slots: [], giro: null });
  const vacio = ev => ({ estado: 'abierto', personas: [], equipos: [], meta: null, luma: LUMA_DEMO[ev].slice(), rev: 0, revelado: 0, sorteo: sorteoVacio() });
  let db = load();

  function load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!d && window.claude && window.claude.hot && window.claude.hot.data && window.claude.hot.data.db) d = window.claude.hot.data.db;
    d = d || {};
    Object.keys(CFG.eventos).forEach(ev => { if (!d[ev]) d[ev] = vacio(ev); if (!d[ev].sorteo) d[ev].sorteo = sorteoVacio(); });
    return d;
  }
  function save(ev) {
    db[ev].rev = (db[ev].rev || 0) + 1;
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
    try { bc && bc.postMessage({ ev }); } catch (e) {}
    emit(ev);
  }
  function emit(ev) { listeners.forEach(fn => { try { fn(ev); } catch (e) { console.error(e); } }); }
  function reloadFromDisk(ev) { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) { db = d; Object.keys(CFG.eventos).forEach(e => { if (!db[e]) db[e] = vacio(e); if (!db[e].sorteo) db[e].sorteo = sorteoVacio(); }); } } catch (e) {} emit(ev); }
  if (bc) bc.onmessage = m => reloadFromDisk(m.data && m.data.ev);
  window.addEventListener('storage', e => { if (e.key === KEY) reloadFromDisk(); });
  try { window.claude && window.claude.hot && window.claude.hot.snapshot(() => ({ db })); } catch (e) {}

  const uid = () => Math.random().toString(36).slice(2, 10);
  const ss = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const ssSet = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) {} };
  const N = s => (s || '').toString().trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const Store = {
    modo: (CFG.supabase && CFG.supabase.url) ? 'supabase' : 'demo',
    get: ev => db[ev],
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    persona: (ev, id) => db[ev].personas.find(p => p.id === id),

    // Ingreso: nunca bloquea. Busca por mail, después por nombre y apellido; si no está, la suma.
    ingresar(ev, datos) {
      const s = db[ev], mail = N(datos.mail), na = N(datos.nombre) + ' ' + N(datos.apellido);
      let p = mail && s.personas.find(x => N(x.mail) === mail || N(x.mailAlt) === mail);
      if (!p) { const m = s.personas.filter(x => N(x.nombre) + ' ' + N(x.apellido) === na); if (m.length === 1) { p = m[0]; if (mail && !N(p.mail)) p.mail = datos.mail; else if (mail && N(p.mail) !== mail) p.mailAlt = datos.mail; } }
      if (p) { Object.assign(p, { apodo: datos.apodo || p.apodo, proyecto: datos.proyecto || p.proyecto }); save(ev); return p; }
      let origen = 'app', mailAlt = '';
      const enLuma = (mail && s.luma.find(l => N(l.mail) === mail)) || (() => { const m = s.luma.filter(l => N(l.nombre) + ' ' + N(l.apellido) === na); return m.length === 1 ? m[0] : null; })();
      if (enLuma) { origen = 'luma'; if (mail && N(enLuma.mail) !== mail) mailAlt = datos.mail; }
      p = { id: uid(), nombre: datos.nombre.trim(), apellido: datos.apellido.trim(), apodo: (datos.apodo || datos.nombre).trim(),
        mail: enLuma ? enLuma.mail : (datos.mail || '').trim(), mailAlt, proyecto: (datos.proyecto || '').trim(),
        origen, tarde: s.estado !== 'abierto', voto: null, resp: {}, completo: false, equipo: null, incluir: true, ts: Date.now() };
      s.personas.push(p); save(ev); return p;
    },
    guardar(ev, p) { const s = db[ev], i = s.personas.findIndex(x => x.id === p.id); if (i >= 0) s.personas[i] = p; else s.personas.push(p); save(ev); },
    borrar(ev, id) { const s = db[ev]; s.personas = s.personas.filter(p => p.id !== id); s.equipos.forEach(e => e.miembros = e.miembros.filter(m => m !== id)); save(ev); },
    setEstado(ev, estado) { db[ev].estado = estado; if (estado === 'revelado') db[ev].revelado = Date.now(); save(ev); },
    setEquipos(ev, equipos, meta) {
      const s = db[ev]; s.equipos = equipos; s.meta = meta || s.meta;
      const m = {}; equipos.forEach(e => e.miembros.forEach(id => m[id] = e.n));
      s.personas.forEach(p => p.equipo = m[p.id] || null); save(ev);
    },
    reset(ev) { db[ev] = vacio(ev); save(ev); },
    setSorteo(ev, s) { db[ev].sorteo = s; save(ev); },
    resetSorteo(ev) { db[ev].sorteo = sorteoVacio(); db[ev].personas.forEach(p => { delete p.paso; }); save(ev); },

    // ---- Solo demo: personas ficticias
    sumarFicticias(ev, n, completar) { ficticias(ev, n, completar).forEach(p => db[ev].personas.push(Object.assign({ id: uid() }, p))); save(ev); },
    // interfaz común con el modo Supabase
    yo: ev => { const id = ss('fm_tok_' + ev); return id ? db[ev].personas.find(p => p.id === id) || null : null; },
    salir: ev => ssSet('fm_tok_' + ev, null),
    ingresarYo(ev, d) { const p = Store.ingresar(ev, d); ssSet('fm_tok_' + ev, p.id); return Promise.resolve(p); },
    agregar(ev, d) { const p = Store.ingresar(ev, d); if (p.origen === 'app') { p.origen = 'panel'; save(ev); } return Promise.resolve(p); },
    sorteoYo(ev, accion) { const yo = Store.yo(ev), s = db[ev].sorteo, x = yo && s.slots.find(x => x.id === yo.id && x.estado === 'sorteada'); if (x) { x.estado = accion; save(ev); } },
    cargarLuma(ev, lista) { db[ev].luma = lista; save(ev); return Promise.resolve(lista.length); },
    esAdmin: () => true, admin: () => Promise.resolve(true), salirAdmin() {}, watch() {}, listo: () => true
  };
  window.MatchStore = Store;

  // ---------- personas de prueba (demo y panel real) ----------
  function ficticias(ev, n, completar) {
    const C = CFG.eventos[ev], out = [];
    const nomF = ['Ana','Belén','Carla','Dolores','Emilia','Florencia','Guadalupe','Inés','Julieta','Karen','Lara','Mora','Nadia','Olivia','Paula','Renata','Sol','Tamara','Valeria','Zoe','Agustina','Camila','Delfina','Jazmín','Pilar','Rocío','Abril','Bianca','Clara','Elena'];
    const nomM = ['Bruno','Diego','Facundo','Gonzalo','Ignacio','Joaquín','Lautaro','Mateo','Nicolás','Pedro','Santiago','Tobías'];
    const ape = ['Gómez','Ruiz','Díaz','Molina','Vera','Castro','Luna','Rojas','Medina','Suárez','Ríos','Ortiz','Navarro','Herrera','Silva','Méndez'];
    const emp = ['Nube Labs','Ola Pay','Brisa','Faro Health','Kiwi Edu','Mate AI','Pampa Foods','Cumbre','', '', '', '', '', ''];
    for (let i = 0; i < n; i++) {
      const pool = ev === 'pibas' ? nomF : (Math.random() < 0.55 ? nomF : nomM);
      const nombre = pool[Math.floor(Math.random() * pool.length)], apellido = ape[Math.floor(Math.random() * ape.length)];
      const p = { nombre, apellido, apodo: nombre, mail: '', mailAlt: '', proyecto: emp[Math.floor(Math.random() * emp.length)],
        origen: Math.random() < 0.75 ? 'luma' : 'app', tarde: false, ficticia: true, voto: null, resp: {}, completo: false, equipo: null, ts: Date.now() };
      if (C.sorteo && C.sorteo.activo) { const r = Math.random(); p.escenario = r < 0.4 ? 'si' : r < 0.8 ? 'no' : null; if (p.escenario === 'si' && Math.random() < .6) p.escenarioLinea = ['App para ordenar finanzas de pymes', 'Marketplace de diseño local', 'IA para turnos médicos', 'Comunidad de mentoras tech'][Math.floor(Math.random() * 4)]; }
      if (completar) {
        p.voto = Math.random() < 0.55 ? 'parecida' : 'distinta';
        C.preguntas.forEach(q => { p.resp[q.id] = q.tipo === 'barra' ? Math.round(Math.random() * 100) : q.opciones[Math.floor(Math.random() * q.opciones.length)].id; });
        p.completo = true;
      }
      out.push(p);
    }
    return out;
  }

  /* ============================================================
     MODO REAL: Supabase. Misma interfaz que la demo.
     - Celulares y pantalla leen la vista pública (sin mails ni respuestas).
     - El panel lee todo con el código del evento.
     - Se sincroniza cada 2 segundos (más lento si la pestaña está oculta).
     ============================================================ */
  const SB = CFG.supabase || {};
  if (!SB.url || !SB.anonKey) return;
  const lsG = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsS = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const H = { 'Content-Type': 'application/json', apikey: SB.anonKey };
  if (/^eyJ/.test(SB.anonKey)) H.Authorization = 'Bearer ' + SB.anonKey;
  async function rpc(fn, args) {
    const r = await fetch(SB.url.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, { method: 'POST', headers: H, body: JSON.stringify(args || {}) });
    const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
    if (!r.ok) { const e = new Error((j && (j.message || j.hint)) || ('Error ' + r.status)); e.status = r.status; throw e; }
    return j;
  }
  const R = {}, yoP = {}, rev = {}, watching = new Set(), loaded = {};
  const vacioR = () => ({ estado: 'abierto', personas: [], equipos: [], meta: null, luma: [], rev: 0, revelado: 0, sorteo: sorteoVacio() });
  Object.keys(CFG.eventos).forEach(ev => R[ev] = vacioR());
  const code = ev => ss('fm_code_' + ev);
  const tokenOf = ev => lsG('fm_token_' + ev);
  let pending = 0, queue = Promise.resolve();
  const enCola = fn => { pending++; queue = queue.then(fn).catch(e => { console.error(e); Remote.error = e.message; emit(); }).finally(() => { pending--; if (!pending) Object.keys(R).forEach(ev => watching.has(ev) && refresh(ev)); }); return queue; };
  function merge(ev) { // el celular ve su propia persona completa
    const y = yoP[ev]; if (!y) return; const L = R[ev].personas, i = L.findIndex(p => p.id === y.id);
    if (i >= 0) L[i] = Object.assign({}, L[i], y); else L.push(y);
  }
  async function refresh(ev) {
    if (pending) return;
    try {
      const c = code(ev); let d;
      if (c) { try { d = await rpc('match_admin', { p_ev: ev, p_codigo: c }); } catch (e) { if (/codigo/.test(e.message)) { ssSet('fm_code_' + ev, null); Remote.adminError = 'Código incorrecto'; d = await rpc('match_publico', { p_ev: ev }); } else throw e; } }
      else d = await rpc('match_publico', { p_ev: ev });
      let y = null, t = tokenOf(ev);
      if (t && !c) { y = await rpc('match_yo', { p_token: t }); if (!y) lsS('fm_token_' + ev, null); }
      if (pending || !d) return;
      const sig = d.rev + '|' + JSON.stringify(y) + '|' + (c ? 'a' : 'p');
      loaded[ev] = true; Remote.error = '';
      if (sig === rev[ev]) return;
      rev[ev] = sig; d.luma = d.luma || []; d.sorteo = d.sorteo || sorteoVacio(); R[ev] = d; yoP[ev] = y || null; merge(ev); emit(ev);
    } catch (e) { Remote.error = 'Sin conexión con la base. Reintentando…'; emit(ev); }
  }
  setInterval(() => watching.forEach(refresh), 2000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) watching.forEach(refresh); });
  const P = ev => R[ev];
  const fields = p => ({ voto: p.voto, resp: p.resp || {}, completo: !!p.completo, apodo: p.apodo, proyecto: p.proyecto, escenario: p.escenario || null, escenarioLinea: p.escenarioLinea || '' });

  const Remote = {
    modo: 'supabase', error: '', adminError: '',
    get: ev => P(ev),
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    persona: (ev, id) => P(ev).personas.find(p => p.id === id),
    watch(ev) { if (!watching.has(ev)) { watching.add(ev); refresh(ev); } },
    listo: ev => !!loaded[ev],
    // participantes
    yo(ev) { const y = yoP[ev]; return y ? (P(ev).personas.find(p => p.id === y.id) || y) : null; },
    salir(ev) { lsS('fm_token_' + ev, null); yoP[ev] = null; rev[ev] = ''; emit(ev); refresh(ev); },
    async ingresarYo(ev, d) {
      const p = await rpc('match_ingresar', { p_ev: ev, d });
      lsS('fm_token_' + ev, p.token); yoP[ev] = p; merge(ev); emit(ev); refresh(ev); return p;
    },
    sorteoYo(ev, accion) {
      const t = tokenOf(ev), s = P(ev).sorteo, y = yoP[ev], x = y && s.slots.find(x => x.id === y.id && x.estado === 'sorteada'); if (x) x.estado = accion; emit(ev);
      enCola(() => rpc('match_sorteo_yo', { p_token: t, p_accion: accion }));
    },
    guardar(ev, p) {
      const L = P(ev).personas, i = L.findIndex(x => x.id === p.id); if (i >= 0) L[i] = p; emit(ev);
      if (code(ev)) return enCola(() => rpc('match_admin_persona', { p_ev: ev, p_codigo: code(ev), p_op: 'guardar', d: Object.assign({ id: p.id, excluir: !!p.excluir, incluirIgual: !!p.incluirIgual, origen: p.origen }, fields(p)) }));
      const t = tokenOf(ev); if (t && yoP[ev] && yoP[ev].id === p.id) { yoP[ev] = Object.assign({}, yoP[ev], p); return enCola(() => rpc('match_guardar_yo', { p_token: t, d: fields(p) }).then(y => { yoP[ev] = y; })); }
    },
    // panel (con código)
    esAdmin: ev => !!code(ev),
    async admin(ev, c) { await rpc('match_admin', { p_ev: ev, p_codigo: c }); ssSet('fm_code_' + ev, c.trim().toUpperCase()); Remote.adminError = ''; rev[ev] = ''; await refresh(ev); return true; },
    salirAdmin(ev) { ssSet('fm_code_' + ev, null); rev[ev] = ''; refresh(ev); emit(ev); },
    agregar(ev, d) { return enCola(() => rpc('match_admin_persona', { p_ev: ev, p_codigo: code(ev), p_op: 'nuevas', d: [Object.assign({ origen: 'panel' }, d)] }).then(r => r && r[0])); },
    borrar(ev, id) { const s = P(ev); s.personas = s.personas.filter(p => p.id !== id); s.equipos.forEach(e => e.miembros = e.miembros.filter(m => m !== id)); emit(ev); enCola(() => rpc('match_admin_persona', { p_ev: ev, p_codigo: code(ev), p_op: 'borrar', d: { id } })); },
    setEstado(ev, estado) { P(ev).estado = estado; if (estado === 'revelado') P(ev).revelado = Date.now(); emit(ev); enCola(() => rpc('match_admin_evento', { p_ev: ev, p_codigo: code(ev), d: { estado } })); },
    setEquipos(ev, equipos, meta) {
      const s = P(ev); s.equipos = equipos; if (meta) s.meta = meta; const m = {}; equipos.forEach(e => e.miembros.forEach(id => m[id] = e.n)); s.personas.forEach(p => p.equipo = m[p.id] || null); emit(ev);
      const d = { equipos: JSON.parse(JSON.stringify(equipos)) }; if (meta) d.meta = meta;
      enCola(() => rpc('match_admin_evento', { p_ev: ev, p_codigo: code(ev), d }));
    },
    setSorteo(ev, s) { P(ev).sorteo = s; emit(ev); const c = JSON.parse(JSON.stringify(s)); enCola(() => rpc('match_admin_evento', { p_ev: ev, p_codigo: code(ev), d: { sorteo: c } })); },
    resetSorteo(ev) { Remote.setSorteo(ev, sorteoVacio()); },
    reset(ev) { R[ev] = Object.assign(vacioR(), { luma: P(ev).luma }); emit(ev); enCola(() => rpc('match_admin_reset', { p_ev: ev, p_codigo: code(ev) })); },
    sumarFicticias(ev, n, completar) { enCola(() => rpc('match_admin_persona', { p_ev: ev, p_codigo: code(ev), p_op: 'nuevas', d: ficticias(ev, n, completar) })); },
    cargarLuma(ev, lista) { return enCola(() => rpc('match_admin_luma', { p_ev: ev, p_codigo: code(ev), p_lista: lista })).then(() => lista.length); }
  };
  window.MatchStore = Remote;
})();
