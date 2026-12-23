/* ============================================================
   Algoritmo de armado de equipos + feedback grupal
   Orden de pesos: reglas duras > dial y cruces busco↔tengo >
   composición > estilos > rompehielos.
   ============================================================ */
(function (root) {
  const norm = s => (s || '').toString().trim().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');

  // ---- Cruces "lo que busco" ↔ "lo que trae / a qué se dedica la otra persona"
  const CRUCES = {
    pibas: { // busco -> trae
      socia: ['producto', 'ventas'],
      inversion: ['capital'],
      ventas: ['clientes', 'contactos'],
      talento: ['contactos', 'producto'],
      mentora: ['producto', 'ventas', 'pregunta'],
      red: ['contactos', 'pregunta']
    },
    juegos: { // busca -> dedica
      inversion: ['invierto'],
      socio: ['emprende', 'tech'],
      clientes: ['empresa', 'marketing'],
      talento: ['tech', 'marketing'],
      contactos: [],
      jugar: []
    }
  };

  // Peso del dial: +1 = todo el mundo quiere gente parecida, -1 = todo distinta
  function dialInfo(personas) {
    let a = 0, b = 0;
    personas.forEach(p => { if (p.voto === 'parecida') a++; else if (p.voto === 'distinta') b++; });
    const total = a + b;
    const pct = total ? Math.round(100 * a / total) : 50;
    return { parecida: a, distinta: b, total, pctParecida: pct, pctDistinta: 100 - pct, w: total ? (2 * a / total - 1) : 0 };
  }

  function cruza(ev, x, y) {
    const r = x.resp || {}, s = y.resp || {};
    if (ev === 'pibas') return !!(r.busco && s.trae && (CRUCES.pibas[r.busco] || []).includes(s.trae));
    return !!(r.busca && s.dedica && (CRUCES.juegos[r.busca] || []).includes(s.dedica));
  }

  // ---- Puntaje de un equipo
  function puntaje(ev, team, ctx) {
    const w = ctx.w; let s = 0; const n = team.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const x = team[i], y = team[j], r = x.resp || {}, q = y.resp || {};
      if (x.proyectoN && x.proyectoN === y.proyectoN) s -= 1000;
      const rubro = ev === 'pibas' ? 'ola' : 'dedica';
      if (r[rubro] && q[rubro] && r[rubro] === q[rubro]) s += 10 * w;
      if (cruza(ev, x, y)) s += 8;
      if (cruza(ev, y, x)) s += 8;
      if (r.infancia && r.infancia === q.infancia) s += 1;
      if (ev === 'pibas' && r.vueltas && r.vueltas === q.vueltas) s += 4;
      if (ev === 'juegos' && r.busca === 'contactos' && q.busca === 'contactos') s += 2;
    }
    const cnt = k => { const m = {}; team.forEach(p => { const v = (p.resp || {})[k]; if (v != null && v !== '') m[v] = (m[v] || 0) + 1; }); return m; };
    const distintos = k => Object.keys(cnt(k)).length;
    if (ev === 'pibas') {
      const roles = cnt('rol');
      if ((roles.invierto || 0) > 1) s -= (ctx.inversoras <= ctx.k ? 12 : 3) * (roles.invierto - 1);
      s += 2 * Math.max(0, distintos('rol') - 1);
      s += 2 * Math.max(0, distintos('etapa') - 1);
      const pv = team.map(p => (p.resp || {}).pitch).filter(v => v != null);
      if (pv.length > 1) {
        if (pv.some(v => v < 40) && pv.some(v => v > 60)) s += 4;
        if (pv.every(v => v < 50) || pv.every(v => v >= 50)) s -= 3;
      }
    } else {
      const modos = cnt('modo');
      Object.entries(modos).forEach(([m, c]) => { if (c > 1) s -= (m === 'trampa' ? 25 : 6) * (c - 1); });
      const gv = team.map(p => (p.resp || {}).ganar).filter(v => v != null);
      if (gv.length > 1) s -= (Math.max(...gv) - Math.min(...gv)) / 8;
      s += 2 * Math.max(0, distintos('poder') - 1);
      s += 1 * Math.max(0, distintos('ultima') - 1);
    }
    return s;
  }

  function tamanos(N, max) {
    if (N <= 0) return [];
    const k = Math.ceil(N / max), base = Math.floor(N / k), extra = N % k;
    return Array.from({ length: k }, (_, i) => base + (i < extra ? 1 : 0));
  }

  function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function rng(seed) { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }

  // ---- Armado: recocido simulado
  function armar(ev, personasIn, opts = {}) {
    const max = opts.max || 4;
    const personas = personasIn.map(p => Object.assign({}, p, { proyectoN: norm(p.proyecto) }));
    const N = personas.length;
    const sizes = tamanos(N, max), k = sizes.length;
    const dial = dialInfo(personas);
    const ctx = { w: dial.w, k, inversoras: personas.filter(p => (p.resp || {}).rol === 'invierto').length };
    if (!N) return { equipos: [], dial, puntaje: 0, azar: 0 };
    const rnd = rng(opts.seed || (Date.now() & 0xffffffff));
    const restarts = opts.restarts || 14, steps = opts.steps || 18000;
    let best = null, bestS = -Infinity;
    for (let r = 0; r < restarts; r++) {
      const order = shuffle(personas.slice(), rnd);
      let teams = [], idx = 0;
      sizes.forEach(sz => { teams.push(order.slice(idx, idx + sz)); idx += sz; });
      let sc = teams.map(t => puntaje(ev, t, ctx));
      let total = sc.reduce((a, b) => a + b, 0), T = 6;
      for (let st = 0; st < steps && k > 1; st++) {
        const a = Math.floor(rnd() * k); let b = Math.floor(rnd() * (k - 1)); if (b >= a) b++;
        const i = Math.floor(rnd() * teams[a].length), j = Math.floor(rnd() * teams[b].length);
        const pa = teams[a][i], pb = teams[b][j];
        teams[a][i] = pb; teams[b][j] = pa;
        const na = puntaje(ev, teams[a], ctx), nb = puntaje(ev, teams[b], ctx);
        const d = na + nb - sc[a] - sc[b];
        if (d >= 0 || rnd() < Math.exp(d / T)) { sc[a] = na; sc[b] = nb; total += d; }
        else { teams[a][i] = pa; teams[b][j] = pb; }
        T *= 0.9996;
      }
      if (total > bestS) { bestS = total; best = teams.map(t => t.slice()); }
    }
    // azar de referencia
    let az = 0; const R = 150;
    for (let r = 0; r < R; r++) {
      const order = shuffle(personas.slice(), rnd); let idx = 0, t = 0;
      sizes.forEach(sz => { t += puntaje(ev, order.slice(idx, idx + sz), ctx); idx += sz; });
      az += t;
    }
    const equipos = best.map((t, i) => ({ n: i + 1, miembros: t.map(p => p.id) }));
    return { equipos, dial, puntaje: Math.round(bestS), azar: Math.round(az / R) };
  }

  // ---- Avisos para el staff
  function avisos(ev, team, max) {
    const out = [];
    if (team.length > max) out.push('Se pasa de ' + max + ' personas');
    const seen = {};
    team.forEach(p => { const n = norm(p.proyecto); if (n) { if (seen[n]) out.push('Misma empresa o proyecto: ' + p.proyecto); seen[n] = 1; } });
    const sin = team.filter(p => !p.completo).length;
    if (sin) out.push(sin === 1 ? '1 persona sin carta completa' : sin + ' personas sin carta completa');
    if (team.length < 3) out.push('Equipo chico (' + team.length + ')');
    return out;
  }

  // ---- Feedback grupal (nunca atribuye una respuesta a una persona)
  function feedback(ev, team, dial, cfg) {
    const preguntas = {}; cfg.preguntas.forEach(q => preguntas[q.id] = q);
    const lab = (qid, v) => { const o = ((preguntas[qid] || {}).opciones || []).find(o => o.id === v); return o ? o.t : ''; };
    const cnt = k => { const m = {}; team.forEach(p => { const v = (p.resp || {})[k]; if (v != null && v !== '') m[v] = (m[v] || 0) + 1; }); return m; };
    const top = k => Object.entries(cnt(k)).sort((a, b) => b[1] - a[1])[0] || [null, 0];
    const n = team.length, L = [];
    const fem = ev === 'pibas';
    const todo = c => c === n ? (fem ? 'A todas' : 'A todo el equipo') : (fem ? 'A ' + c + ' de ' + n : 'A ' + c + ' de ' + n + ' personas');
    let comun = '';

    // 1. Dial
    const rubro = fem ? 'ola' : 'dedica';
    const ganador = dial.pctParecida >= dial.pctDistinta;
    const opt = ganador ? cfg.dial.a : cfg.dial.b;
    const pct = ganador ? dial.pctParecida : dial.pctDistinta;
    const [rv, rc] = top(rubro), dist = Object.keys(cnt(rubro)).length;
    let dl = dial.total ? 'Votaron ' + pct + ' % "' + opt.t + '"' : '';
    if (dial.total) {
      if (ganador && rc >= 2) dl += fem ? ': ' + rc + ' de ' + n + ' surfean la misma ola (' + lab(rubro, rv) + ').' : ': ' + rc + ' de ' + n + ' se dedican a lo mismo (' + lab(rubro, rv).toLowerCase() + ').';
      else if (!ganador && dist >= 3) dl += fem ? ': vienen de ' + dist + ' olas distintas.' : ': vienen de ' + dist + ' mundos distintos.';
      else dl += '.';
      L.push(dl);
    }

    // 2. Cruce busco ↔ tengo
    let cruce = false;
    for (const x of team) for (const y of team) if (x !== y && cruza(ev, x, y)) cruce = true;
    if (cruce) L.push(fem ? 'Lo que una vino a buscar, otra lo trae. Encuéntrenlo conversando.' : 'Hay alguien que busca algo que otra persona del equipo tiene. Encuéntrenlo jugando.');

    if (fem) {
      const [vv, vc] = top('vueltas');
      if (vc >= 3) { L.push(todo(vc) + ' les da vueltas lo mismo: ' + lab('vueltas', vv).toLowerCase() + '.'); comun = 'Les da vueltas: ' + lab('vueltas', vv).toLowerCase(); }
      const et = Object.keys(cnt('etapa')).length;
      if (et >= 3) L.push('Están en etapas distintas del viaje: hay experiencia para compartir.');
      const roles = Object.keys(cnt('rol'));
      if (roles.length >= 3) L.push('Mezcla de miradas: hay ' + roles.map(r => (preguntas.rol.opciones.find(o => o.id === r) || {}).fb).join(', ').replace(/, ([^,]*)$/, ' y $1') + '.');
      const pv = team.map(p => (p.resp || {}).pitch).filter(v => v != null);
      if (pv.some(v => v < 40) && pv.some(v => v > 60)) L.push('Hay quien se tira de cabeza y quien arma el plan: buen equilibrio.');
    } else {
      const modos = Object.keys(cnt('modo'));
      if (modos.length >= 3) L.push(modos.length + ' modos distintos en la misma partida: ' + modos.map(m => lab('modo', m).replace('Modo ', '')).join(', ') + '.');
      const gv = team.map(p => (p.resp || {}).ganar).filter(v => v != null);
      if (gv.length > 1 && Math.max(...gv) - Math.min(...gv) <= 35) {
        const avg = gv.reduce((a, b) => a + b, 0) / gv.length;
        const q = preguntas.ganar, tr = q.tramos[Math.min(q.tramos.length - 1, Math.floor(avg / (100 / q.tramos.length)))];
        L.push('Tienen ganas de competir parecidas: ' + tr + '.'); comun = 'Ganas de competir: ' + tr;
      }
      const pod = Object.keys(cnt('poder'));
      if (pod.length >= 3) L.push('Superpoderes combinados: ' + pod.map(x => lab('poder', x).toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' y $1') + '.');
    }

    // 3. Infancia: solo si coinciden 3 o más
    const [iv, ic] = top('infancia');
    if (ic >= 3 && (preguntas.infancia.opciones || []).some(o => o.id === iv)) {
      const o = (preguntas.infancia.opciones || []).find(o => o.id === iv);
      L.push((ic === n ? (fem ? 'Y todas' : 'Y todo el equipo') : 'Y ' + ic + ' de ' + n) + (fem ? ' a los 8 estaban ' : ' en su infancia estaban ') + o.frase + '.');
      if (!comun) comun = (fem ? 'A los 8, ' : 'En la infancia, ') + o.frase;
    }
    if (!comun) comun = fem ? 'Ganas de conocerse' : 'Ganas de jugar';
    // Texto final: un solo párrafo corto con hilo (propósito → cruce → gancho → cierre)
    let base;
    if (dial.total && ganador && rc >= 2) base = fem ? (rc === n ? 'Todas surfean' : rc + ' de ' + n + ' surfean') + ' la misma ola (' + lab(rubro, rv) + ')' : (rc === n ? 'Todo el equipo se dedica' : rc + ' de ' + n + ' se dedican') + ' a lo mismo (' + lab(rubro, rv).toLowerCase() + ')';
    else if (dist >= 3) base = fem ? 'Vienen de ' + dist + ' playas distintas' : 'Vienen de ' + dist + ' mundos distintos';
    else base = fem ? 'Las juntó el algoritmo' : 'Los juntó el algoritmo';
    const txt = base + (cruce ? (fem ? ', y lo que una vino a buscar, otra lo trae.' : ', y alguien busca justo lo que otra persona del equipo tiene.') : '.');
    const infO = ic >= 3 && ((preguntas.infancia || {}).opciones || []).find(o => o.id === iv);
    let gancho = '';
    if (fem) {
      const [vv, vc] = top('vueltas');
      const pv = team.map(p => (p.resp || {}).pitch).filter(v => v != null);
      if (vc >= 3) gancho = 'Además, a ' + (vc === n ? 'todas' : vc + ' de ' + n) + ' les da vueltas lo mismo: ' + lab('vueltas', vv).toLowerCase() + '.';
      else if (infO) gancho = 'Y ' + (ic === n ? 'todas' : ic + ' de ' + n) + ' a los 8 estaban ' + infO.frase + '.';
      else if (pv.some(v => v < 40) && pv.some(v => v > 60)) gancho = 'Hay quien se tira de cabeza y quien arma el plan.';
    } else {
      const gv = team.map(p => (p.resp || {}).ganar).filter(v => v != null);
      if (gv.length > 1 && Math.max(...gv) - Math.min(...gv) <= 35) {
        const avg = gv.reduce((a, b) => a + b, 0) / gv.length, q = preguntas.ganar;
        gancho = 'Encima compiten con las mismas ganas: ' + q.tramos[Math.min(q.tramos.length - 1, Math.floor(avg / (100 / q.tramos.length)))] + '.';
      } else if (infO) gancho = 'Y ' + (ic === n ? 'todo el equipo' : ic + ' de ' + n) + ' en su infancia estaba ' + infO.frase + '.';
      else if (Object.keys(cnt('modo')).length >= 3) gancho = 'Cada quien juega en su modo, y eso suma.';
    }
    const cierre = cruce ? (fem ? 'Descúbranlo conversando.' : 'Encuéntrenlo jugando.') : (fem ? 'Dense una oportunidad.' : 'A jugar.');
    return { comun, lineas: [[txt, gancho, cierre].filter(Boolean).join(' ')] };
  }

  const api = { armar, puntaje, feedback, avisos, dialInfo, tamanos, norm, CRUCES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MatchAlgo = api;
})(typeof window !== 'undefined' ? window : globalThis);
