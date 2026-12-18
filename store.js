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
    sumarFicticias(ev, n, completar) {
      const C = CFG.eventos[ev], s = db[ev];
      const nomF = ['Ana','Belén','Carla','Dolores','Emilia','Florencia','Guadalupe','Inés','Julieta','Karen','Lara','Mora','Nadia','Olivia','Paula','Renata','Sol','Tamara','Valeria','Zoe','Agustina','Camila','Delfina','Jazmín','Pilar','Rocío','Abril','Bianca','Clara','Elena'];
      const nomM = ['Bruno','Diego','Facundo','Gonzalo','Ignacio','Joaquín','Lautaro','Mateo','Nicolás','Pedro','Santiago','Tobías'];
      const ape = ['Gómez','Ruiz','Díaz','Molina','Vera','Castro','Luna','Rojas','Medina','Suárez','Ríos','Ortiz','Navarro','Herrera','Silva','Méndez'];
      const emp = ['Nube Labs','Ola Pay','Brisa','Faro Health','Kiwi Edu','Mate AI','Pampa Foods','Cumbre','', '', '', '', '', ''];
      for (let i = 0; i < n; i++) {
        const pool = ev === 'pibas' ? nomF : (Math.random() < 0.55 ? nomF : nomM);
        const nombre = pool[Math.floor(Math.random() * pool.length)], apellido = ape[Math.floor(Math.random() * ape.length)];
        const p = { id: uid(), nombre, apellido, apodo: nombre, mail: '', mailAlt: '', proyecto: emp[Math.floor(Math.random() * emp.length)],
          origen: Math.random() < 0.75 ? 'luma' : 'app', tarde: false, ficticia: true, voto: null, resp: {}, completo: false, equipo: null, incluir: true, ts: Date.now() };
        if (C.sorteo && C.sorteo.activo) { const r = Math.random(); p.escenario = r < 0.4 ? 'si' : r < 0.8 ? 'no' : null; if (p.escenario === 'si' && Math.random() < .6) p.escenarioLinea = ['App para ordenar finanzas de pymes', 'Marketplace de diseño local', 'IA para turnos médicos', 'Comunidad de mentoras tech'][Math.floor(Math.random() * 4)]; }
        if (completar) {
          p.voto = Math.random() < 0.55 ? 'parecida' : 'distinta';
          C.preguntas.forEach(q => { p.resp[q.id] = q.tipo === 'barra' ? Math.round(Math.random() * 100) : q.opciones[Math.floor(Math.random() * q.opciones.length)].id; });
          p.completo = true;
        }
        s.personas.push(p);
      }
      save(ev);
    }
  };
  window.MatchStore = Store;
})();
