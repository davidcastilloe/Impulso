/*
 * IMPULSO · versión 2.0.1
 * Organización personal y entrenamiento de la autodisciplina.
 * © 2026 IMPULSO. Todos los derechos reservados. · Versión 2.0.1 · La Paz, Bolivia
 *
 * Todo se guarda en el propio dispositivo (localStorage). No hay servidor.
 */
'use strict';
(function () {

  /* ───────────────────────── Constantes ───────────────────────── */
  const APP_VERSION = '2.0.1';
  // Dirección del servicio de IA (Cloudflare Worker). Se puede cambiar en Ajustes.
  const AI_ENDPOINT_DEFAULT = 'https://impulso-ia.castillodavid.workers.dev';
  const KEY = 'impulso.v1';
  const MAX_AREAS = 8;
  const AREA_COLORS = ['#7A4BC2', '#FF9338', '#E8B500', '#5E9753', '#4A90D9', '#E0457F', '#B48CDB', '#7A7290'];
  const SUGERENCIAS = [
    'Universidad o estudios', 'Trabajo o actividad profesional', 'Casa y tareas domésticas',
    'Familia y cuidado de otras personas', 'Proyectos propios o emprendimientos', 'Metas personales',
    'Salud y actividad física', 'Recreación, hobbies o vida social', 'Religión o actividades comunitarias',
    'Estudio individual o formación complementaria'
  ];
  const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const DIAS_C = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const PRIOR = { alta: { l: 'Alta', w: 3 }, media: { l: 'Media', w: 2 }, baja: { l: 'Baja', w: 1 } };
  const ESTADOS = { pendiente: 'Pendiente', parcial: 'Parcialmente realizada', completada: 'Completada', cancelada: 'Cancelada' };
  const DURACIONES = [5, 10, 15, 25, 30, 45, 60, 90, 120, 180];
  const MOODS = [
    { k: 'ganas', e: '💪', l: 'Con ganas' },
    { k: 'tranquilo', e: '🙂', l: 'Tranquilo' },
    { k: 'cansado', e: '😴', l: 'Cansado' },
    { k: 'aburrido', e: '😐', l: 'Aburrido' },
    { k: 'ansioso', e: '😟', l: 'Ansioso' },
    { k: 'abrumado', e: '😵', l: 'Abrumado' }
  ];
  const MOODS_EVITACION = ['cansado', 'aburrido', 'ansioso', 'abrumado'];
  const ARRANQUES = [
    'Abre el material y lee solo el primer párrafo.',
    'Escribe en una línea qué es lo primero que harías.',
    'Prepara tu espacio: celular lejos y material abierto.',
    'Haz la parte más fácil de la tarea durante 5 minutos.',
    'Escribe el título y tres ideas sueltas, sin corregir.'
  ];
  const USO_CATS = ['Redes sociales', 'Comunicación', 'Estudio y productividad', 'Entretenimiento', 'Otra'];
  const USO_COLORS = { 'Redes sociales': '#E0457F', 'Comunicación': '#4A90D9', 'Estudio y productividad': '#5E9753', 'Entretenimiento': '#FF9338', 'Otra': '#7A7290' };
  const APPS_SUG = { TikTok: 'Redes sociales', Facebook: 'Redes sociales', Instagram: 'Redes sociales', WhatsApp: 'Comunicación', YouTube: 'Entretenimiento', Navegador: 'Otra', Word: 'Estudio y productividad', Moodle: 'Estudio y productividad', 'X (Twitter)': 'Redes sociales', Netflix: 'Entretenimiento' };

  /* ───────────────────────── Íconos ───────────────────────── */
  const sv = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    hoy: sv('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>'),
    cal: sv('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'),
    areas: sv('<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>'),
    prog: sv('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    mas: sv('<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'),
    check: sv('<path d="M5 12l5 5 9-10"/>'),
    left: sv('<path d="M15 6l-6 6 6 6"/>'),
    right: sv('<path d="M9 6l6 6-6 6"/>'),
    rev: sv('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>'),
    uso: sv('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'),
    ajustes: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
    meta: sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
    chat: sv('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>'),
    ia: sv('<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>')
  };

  /* ───────────────────────── Utilidades ───────────────────────── */
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  const today = () => iso(new Date());
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const dow = (s) => (parse(s).getDay() + 6) % 7; // 0 = lunes
  const weekStart = (s) => addDays(s, -dow(s));
  const monthOf = (s) => s.slice(0, 7);
  const fmtLong = (s) => { const d = parse(s); return `${DIAS[dow(s)].toLowerCase()} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
  const fmtShort = (s) => { const d = parse(s); return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; };
  const fmtMonth = (s) => { const d = parse(s.length === 7 ? s + '-01' : s); return `${MESES[d.getMonth()]} ${d.getFullYear()}`; };
  const toMin = (t) => { if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const fmtDur = (m) => { m = Math.round(m || 0); if (m < 60) return m + ' min'; const h = Math.floor(m / 60), r = m % 60; return r ? `${h} h ${r} min` : `${h} h`; };
  const fmtH = (m) => (Math.round((m / 60) * 10) / 10).toString().replace('.', ',') + ' h';
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const pct = (a, b) => (b ? Math.round((a * 100) / b) : null);
  const nowHM = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

  /* ───────────────────────── Almacenamiento ───────────────────────── */
  function defaultState() {
    return {
      v: 1,
      profile: null,
      settings: { notif: false, lead: 15, hours: [4, 4, 4, 4, 4, 3, 2], lastDaily: null, aiEndpoint: '', aiConsent: false, franja: 'tarde' },
      plan: { start: monthOf(today()), months: 1 },
      areas: [], goals: [], tasks: [], usage: [], moods: [], reviews: [], misses: [], chat: [], compromisos: [], notified: {}
    };
  }
  let memoria = null; // respaldo si el navegador bloquea el almacenamiento
  function load() {
    let data = null;
    try { const raw = localStorage.getItem(KEY); if (raw) data = JSON.parse(raw); } catch (e) { data = memoria; }
    const base = defaultState();
    if (!data) return base;
    const s = Object.assign(base, data);
    s.settings = Object.assign(defaultState().settings, data.settings || {});
    s.plan = Object.assign(defaultState().plan, data.plan || {});
    return s;
  }
  function save() {
    memoria = S;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sin almacenamiento: se mantiene en memoria */ }
  }
  let S = load();

  /* ───────────────────────── Dominio ───────────────────────── */
  const areaById = (id) => S.areas.find((a) => a.id === id);
  const goalById = (id) => S.goals.find((g) => g.id === id);
  const taskById = (id) => S.tasks.find((t) => t.id === id);
  const activeAreas = () => S.areas.filter((a) => !a.archived);
  const isDone = (t) => t.status === 'completada';
  const isOpen = (t) => t.status === 'pendiente' || t.status === 'parcial';
  const isOverdue = (t) => isOpen(t) && t.date && t.date < today();
  const byTime = (a, b) => ((toMin(a.start) ?? 9999) - (toMin(b.start) ?? 9999)) || (PRIOR[b.priority].w - PRIOR[a.priority].w);
  const tasksOn = (d) => S.tasks.filter((t) => t.date === d && t.status !== 'cancelada').sort(byTime);
  const plannedMin = (d) => tasksOn(d).reduce((s, t) => s + (Number(t.est) || 0), 0);
  const availMin = (d) => (Number(S.settings.hours[dow(d)]) || 0) * 60;

  function planRange() {
    const start = S.plan.start + '-01';
    const d = parse(start);
    d.setMonth(d.getMonth() + Number(S.plan.months));
    d.setDate(0);
    return [start, iso(d)];
  }

  function overlaps(d, extra) {
    const list = tasksOn(d).filter((t) => t.start && (!extra || t.id !== extra.id));
    if (extra && extra.start && extra.date === d) list.push(extra);
    list.sort((a, b) => toMin(a.start) - toMin(b.start));
    const pairs = [];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const endI = toMin(list[i].start) + (Number(list[i].est) || 0);
        if (endI > toMin(list[j].start)) pairs.push([list[i], list[j]]);
      }
    }
    return pairs;
  }

  // Una tarea vencida que se mueve a otra fecha cuenta como no cumplida en su día original,
  // para que el cumplimiento de esa semana no se infle al reprogramar.
  function recordMove(t) {
    if (t.date && t.date < today() && isOpen(t)) S.misses.push({ id: uid(), date: t.date, areaId: t.areaId, taskId: t.id });
  }

  function goalAchieved(g) {
    if (g.done) return true;
    const ts = S.tasks.filter((t) => t.goalId === g.id && t.status !== 'cancelada');
    return ts.length > 0 && ts.every(isDone);
  }

  function stats(from, to, areaId) {
    const all = S.tasks.filter((t) => t.date && t.date >= from && t.date <= to && (!areaId || t.areaId === areaId));
    const prog = all.filter((t) => t.status !== 'cancelada');
    const done = prog.filter(isDone);
    const miss = (S.misses || []).filter((m) => m.date >= from && m.date <= to && (!areaId || m.areaId === areaId)).length;
    let est = 0, real = 0, nEff = 0;
    done.forEach((t) => { if (t.est && t.real) { est += Number(t.est); real += Number(t.real); nEff++; } });
    const hasta = to < today() ? to : today();
    let diasActivos = 0, diasTot = 0;
    for (let d = from; d <= hasta; d = addDays(d, 1)) {
      diasTot++;
      if (S.tasks.some((t) => t.completedOn === d && (!areaId || t.areaId === areaId))) diasActivos++;
    }
    const goals = S.goals.filter((g) => (!areaId || g.areaId === areaId) && areaById(g.areaId) && !areaById(g.areaId).archived);
    const goalsHit = goals.filter(goalAchieved).length;
    return {
      total: prog.length + miss,
      done: done.length,
      pct: pct(done.length, prog.length + miss),
      pend: prog.filter((t) => isOpen(t) && !isOverdue(t)).length,
      venc: prog.filter(isOverdue).length,
      parcial: prog.filter((t) => t.status === 'parcial').length,
      reprog: miss,
      cancel: all.length - prog.length,
      est, real, nEff,
      diasActivos, diasTot,
      goals: goals.length, goalsHit,
      doneMin: done.reduce((s, t) => s + (Number(t.real) || Number(t.est) || 0), 0)
    };
  }

  function streak() {
    let d = today();
    if (!S.tasks.some((t) => t.completedOn === d)) d = addDays(d, -1);
    let n = 0;
    while (S.tasks.some((t) => t.completedOn === d)) { n++; d = addDays(d, -1); }
    return n;
  }

  function weekStats(ws) { return stats(ws, addDays(ws, 6)); }

  // Propuesta de distribución por reglas (sin IA): fechas límite primero, luego prioridad, respetando disponibilidad.
  function proposeSchedule(items, days) {
    const ids = new Set(items.map((i) => i.taskId));
    const load = {};
    days.forEach((d) => { load[d] = tasksOn(d).filter((t) => !ids.has(t.id)).reduce((s, t) => s + (Number(t.est) || 30), 0); });
    const sorted = [...items].sort((a, b) => {
      const da = a.due || '9999-12-31', db = b.due || '9999-12-31';
      if (da !== db) return da < db ? -1 : 1;
      return PRIOR[b.priority].w - PRIOR[a.priority].w;
    });
    const out = {};
    for (const it of sorted) {
      const est = Number(it.est) || 30;
      let pool = days.filter((d) => !it.due || d <= it.due);
      if (!pool.length) pool = days;
      let best = pool.find((d) => load[d] + est <= availMin(d));
      if (!best) best = pool.reduce((a, b) => ((load[a] - availMin(a)) <= (load[b] - availMin(b)) ? a : b));
      out[it.key] = best;
      load[best] += est;
    }
    return out;
  }

  /* ───────────────────────── UI: modal, aviso, descarga ───────────────────────── */
  let modalCleanup = null;
  function openModal(title, body, opts = {}) {
    closeModal();
    $('#modal-root').innerHTML = `<div class="modal-back" data-a="backdrop"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="m-title">
      <div class="modal-head"><h2 id="m-title">${title}</h2><button class="x" data-a="closeModal" aria-label="Cerrar">×</button></div>
      <div id="m-body">${body}</div></div></div>`;
    modalCleanup = opts.onClose || null;
    const f = $('#modal-root input:not([type=hidden]), #modal-root select, #modal-root textarea, #modal-root button.btn');
    if (f && !opts.noFocus) setTimeout(() => f.focus(), 30);
  }
  function setModalBody(html) { const b = $('#m-body'); if (b) b.innerHTML = html; }
  function closeModal() {
    if (modalCleanup) { const fn = modalCleanup; modalCleanup = null; fn(); }
    $('#modal-root').innerHTML = '';
  }
  let askFn = null;
  function ask(msg, yes, fn, danger) {
    openModal('Confirmar', `<p>${esc(msg)}</p><div class="btn-row"><button class="btn ${danger ? 'danger' : 'dark'}" data-a="askYes">${esc(yes)}</button><button class="btn ghost" data-a="closeModal">Cancelar</button></div>`);
    askFn = fn;
  }

  function toast(msg, kind) {
    const el = document.createElement('div');
    el.className = 'toast' + (kind ? ' ' + kind : '');
    el.textContent = msg;
    $('#toast-root').innerHTML = '';
    $('#toast-root').appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }
  function download(name, text, type) {
    try {
      const blob = new Blob([text], { type });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    } catch (e) { toast('Este navegador no permite descargar archivos.'); }
  }

  /* ───────────────────────── Componentes ───────────────────────── */
  function nav(tab) {
    const items = [['hoy', 'Hoy', I.hoy], ['calendario', 'Calendario', I.cal], ['areas', 'Áreas', I.areas], ['asistente', 'Asistente', I.chat], ['progreso', 'Progreso', I.prog], ['mas', 'Más', I.mas]];
    return `<nav class="nav" aria-label="Secciones"><ul>${items.map(([k, l, ic]) =>
      `<li><a href="#${k}" class="${tab === k ? 'on' : ''}" ${tab === k ? 'aria-current="page"' : ''}>${ic}<span>${l}</span></a></li>`).join('')}</ul></nav>`;
  }

  function header(title, sub, opts = {}) {
    return `<header class="top"><div class="row">
      <div>${opts.back ? `<button class="back" data-a="back" aria-label="Volver">← Volver</button>` : `<div class="brand"><img src="icons/icon-192.png" alt="">IMPULSO</div>`}
      <h1 style="margin-top:8px">${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>
      ${opts.right || ''}</div></header>`;
  }

  function ring(p) {
    const r = 34, c = 2 * Math.PI * r, v = p == null ? 0 : p;
    return `<div class="ring" aria-label="Avance semanal ${p == null ? 'sin tareas' : p + ' por ciento'}"><svg width="84" height="84" viewBox="0 0 84 84">
      <circle cx="42" cy="42" r="${r}" stroke="rgba(255,255,255,.2)" stroke-width="9" fill="none"/>
      <circle cx="42" cy="42" r="${r}" stroke="#FF9338" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - v / 100)}"/>
      </svg><div class="lbl">${p == null ? '–' : p + '%'}</div></div>`;
  }

  function bar(p, cls = '') { return `<div class="bar ${cls}"><span style="width:${p || 0}%"></span></div>`; }

  function taskItem(t, o = {}) {
    const a = areaById(t.areaId) || { color: '#C1C0C0', name: 'Sin área' };
    const g = t.goalId && goalById(t.goalId);
    const done = isDone(t);
    const tags = [`<span class="tag ${t.priority}">${PRIOR[t.priority].l}</span>`];
    if (isOverdue(t)) tags.push('<span class="tag vencida">Vencida</span>');
    if (t.resched > 0) tags.push('<span class="tag reprog">Reprogramada</span>');
    if (t.status === 'parcial') tags.push('<span class="tag parcial">Parcial</span>');
    if (t.status === 'cancelada') tags.push('<span class="tag">Cancelada</span>');
    const when = [];
    if (o.showDate && t.date) when.push(fmtShort(t.date));
    if (o.showDate && !t.date) when.push('Sin fecha');
    if (t.start) when.push(t.start);
    if (t.est) when.push(fmtDur(t.est));
    return `<li class="task ${t.status}" id="t-${t.id}" style="--c:${a.color}">
      <button class="check ${done ? 'on' : ''} ${t.status === 'parcial' ? 'parcial' : ''}" data-a="toggle" data-id="${t.id}" aria-pressed="${done}" aria-label="${done ? 'Marcar como pendiente' : 'Marcar como completada'}: ${esc(t.title)}">${I.check}</button>
      <div><button class="title" data-a="editTask" data-id="${t.id}">${esc(t.title)}</button>
        <div class="meta">${o.hideArea ? '' : `<span><span class="dot" style="background:${a.color}"></span> ${esc(a.name)}</span>`}${g && !o.hideGoal ? `<span>Meta: ${esc(g.title)}</span>` : ''}${when.length ? `<span>${when.join(' · ')}</span>` : ''}${tags.join(' ')}</div>
      </div>
      ${isOpen(t) && !o.noStart ? `<button class="btn small ghost" data-a="start" data-id="${t.id}">Empezar</button>` : '<span></span>'}
    </li>`;
  }

  function areaBars(from, to) {
    const rows = activeAreas().map((a) => ({ a, s: stats(from, to, a.id) })).filter((r) => r.s.total > 0);
    if (!rows.length) return '<p class="muted small">Aún no hay tareas programadas en este periodo.</p>';
    return rows.map(({ a, s }) => `<div class="area-row"><div class="name"><span class="dot" style="background:${a.color}"></span>${esc(a.name)}</div>
      <div class="small"><b>${s.pct}%</b> <span class="muted">(${s.done}/${s.total})</span></div>${bar(s.pct)}</div>`).join('');
  }

  function lectura(s, from, to) {
    if (!s.total) return 'Todavía no hay tareas programadas en este periodo.';
    const rows = activeAreas().map((a) => ({ a, s: stats(from, to, a.id) })).filter((r) => r.s.total > 0).sort((x, y) => y.s.pct - x.s.pct);
    let txt = `Completaste ${s.done} de ${s.total} tareas (${s.pct} %).`;
    if (rows.length > 1) {
      const hi = rows[0], lo = rows[rows.length - 1];
      txt += ` El área ${hi.a.name} presenta ${hi.s.pct} % de cumplimiento y ${lo.a.name} ${lo.s.pct} %.`;
    }
    const abiertas = s.pend + s.venc;
    if (abiertas) txt += ` Tienes ${abiertas} ${abiertas === 1 ? 'tarea pendiente que puedes' : 'tareas pendientes que puedes'} revisar y reprogramar.`;
    return txt;
  }

  /* ───────────────────────── Vistas ───────────────────────── */
  function vBienvenida() {
    return `<section class="welcome">
      <img class="logo" src="icons/icon-512.png" alt="Logotipo de IMPULSO">
      <div><h1>IMPULSO</h1><p class="lema">Organiza lo que importa. Cumple lo que te propones.</p></div>
      <p style="color:#E6DAF5">Convierte tus intenciones en acciones: organiza tus responsabilidades, distribúyelas en la semana, registra lo que cumples y reorganiza cada domingo.</p>
      <div class="steps-dots" aria-hidden="true"><span class="on"></span><span></span><span></span></div>
      <form class="card form" data-f="perfil">
        <h2>Crea tu perfil</h2>
        <label class="f">¿Cómo te llamas?<input type="text" name="name" required maxlength="40" autocomplete="given-name" placeholder="Tu nombre"></label>
        <label class="f">Correo <span class="hint">(opcional)</span><input type="email" name="email" maxlength="80" autocomplete="email" placeholder="nombre@correo.com"></label>
        <p class="small muted">Tus datos se guardan solo en este dispositivo.</p>
        <button class="btn dark block" type="submit">Continuar</button>
      </form>
      ${isStandalone() ? '' : '<button class="btn light block" data-a="instalar">Instalar IMPULSO en este dispositivo</button>'}
      <p class="small" style="color:#E6DAF5;text-align:center">Versión 2.0.1 · © 2026 IMPULSO. Todos los derechos reservados.</p>
    </section>`;
  }

  function vConfigAreas() {
    const sel = activeAreas();
    const names = sel.map((a) => a.name.toLowerCase());
    return `${header('Tus áreas de responsabilidad', `Elige o escribe hasta ${MAX_AREAS}. Llevas ${sel.length}.`)}
    <div class="content">
      <div class="card"><h3>Sugerencias</h3><p class="small muted">Tócalas para agregarlas o quitarlas. Luego puedes cambiarles el nombre.</p>
        <div class="chips">${SUGERENCIAS.map((s) => {
          const on = names.includes(s.toLowerCase());
          return `<button class="chip ${on ? 'on' : ''}" data-a="sugArea" data-name="${esc(s)}" aria-pressed="${on}">${on ? '✓ ' : '+ '}${esc(s)}</button>`;
        }).join('')}</div></div>
      <form class="card form" data-f="areaNueva"><h3>Escribe tu propia área</h3>
        <div class="grid2" style="grid-template-columns:1fr auto"><input type="text" name="name" maxlength="40" placeholder="Ej.: Iglesia, Música, Tesis" aria-label="Nombre del área"><button class="btn" ${sel.length >= MAX_AREAS ? 'disabled' : ''}>Agregar</button></div></form>
      ${sel.length ? `<div class="card"><h3>Tus áreas</h3><ul class="tasks">${sel.map((a) => `<li class="task" style="--c:${a.color};grid-template-columns:1fr auto"><div><b>${esc(a.name)}</b></div><button class="link" data-a="quitarArea" data-id="${a.id}">Quitar</button></li>`).join('')}</ul></div>` : ''}
      <button class="btn dark block" data-a="go" data-to="#config-plan" ${sel.length ? '' : 'disabled'}>Continuar</button>
    </div>`;
  }

  function vConfigPlan() {
    const h = S.settings.hours;
    return `${header('Tu periodo de planificación', 'Mínimo un mes, máximo tres.')}
    <div class="content"><form class="card form" data-f="planInicial">
      <label class="f">Mes de inicio<input type="month" name="start" value="${S.plan.start}" required></label>
      <div class="f"><b class="small">Duración</b><div class="seg" role="radiogroup" aria-label="Duración del plan">${[1, 2, 3].map((n) => `<button type="button" role="radio" aria-checked="${S.plan.months == n}" class="${S.plan.months == n ? 'on' : ''}" data-a="setMonths" data-n="${n}">${n} ${n === 1 ? 'mes' : 'meses'}</button>`).join('')}</div></div>
      <div><b class="small">¿Cuántas horas tienes libres para tus tareas cada día?</b><p class="small muted">Sirve para avisarte si un día se sobrecarga.</p>
        <div class="grid3" style="grid-template-columns:repeat(4,1fr)">${DIAS.map((d, i) => `<label class="f small">${d.slice(0, 3)}<input type="number" name="h${i}" min="0" max="16" step="0.5" value="${h[i]}"></label>`).join('')}</div></div>
      <button class="btn dark block" type="submit">Empezar a usar IMPULSO</button>
    </form>
    <div class="banner info"><span class="small">¿Es para una demostración? Puedes cargar datos de ejemplo y borrarlos después en Ajustes.</span><button class="btn small" data-a="demo">Cargar ejemplo</button></div></div>`;
  }

  function vHoy() {
    const t = today();
    const ws = weekStart(t);
    const sw = weekStats(ws);
    const list = tasksOn(t);
    const venc = S.tasks.filter(isOverdue);
    const over = plannedMin(t) > availMin(t);
    const ov = overlaps(t);
    const esDomingo = dow(t) === 6;
    const revisada = S.reviews.some((r) => r.week === ws);
    const greet = new Date().getHours() < 12 ? 'Buenos días' : new Date().getHours() < 19 ? 'Buenas tardes' : 'Buenas noches';
    return `${header(`${greet}, ${esc(S.profile.name)}`, fmtLong(t).replace(/^./, (c) => c.toUpperCase()), { right: ring(sw.pct) })}
    <div class="content">
      ${installBanner()}
      ${esDomingo && !revisada ? `<div class="banner info"><div><b>Es domingo: revisa tu semana</b><div class="small">Mira lo que cumpliste y reorganiza lo pendiente.</div></div><a class="btn small dark" href="#revision">Revisar</a></div>` : ''}
      ${venc.length ? `<div class="banner aviso"><div><b>${venc.length} ${venc.length === 1 ? 'tarea vencida' : 'tareas vencidas'}</b><div class="small">Puedes reprogramarlas sin culpa: el plan se ajusta.</div></div><a class="btn small light" href="#revision">Reorganizar</a></div>` : ''}
      <section class="card" aria-labelledby="h-hoy">
        <div class="card-head"><h2 id="h-hoy">Para hoy</h2><span class="small muted">${list.filter(isDone).length}/${list.length} hechas · ${fmtDur(plannedMin(t))} de ${fmtDur(availMin(t))}</span></div>
        ${over ? `<p class="warn">⚠ Hoy tienes programado más tiempo del que dijiste tener libre.</p>` : ''}
        ${ov.length ? `<p class="warn">⚠ Hay tareas que se superponen en horario.</p>` : ''}
        ${list.length ? `<ul class="tasks">${list.map((x) => taskItem(x)).join('')}</ul>` : `<div class="empty">No tienes tareas para hoy.<br><button class="link" data-a="newTask" data-date="${t}">Agregar una tarea</button></div>`}
      </section>
      ${compromisoCard(ws, true)}
      <section class="card"><div class="card-head"><h2>Esta semana</h2><a class="link" href="#progreso">Ver progreso</a></div>
        <p class="small">${sw.total ? `Completaste <b>${sw.done} de ${sw.total}</b> tareas programadas.` : 'Aún no programaste tareas esta semana.'}</p>
        ${bar(sw.pct, 'verde')}
        <div style="margin-top:10px">${areaBars(ws, addDays(ws, 6))}</div>
      </section>
      <a class="banner info" href="#asistente" style="text-decoration:none"><div><b>✦ ¿No sabes por dónde empezar?</b><div class="small">Pregúntale al asistente de IMPULSO.</div></div><span class="btn small dark">Preguntar</span></a>
      ${orgPendCount() ? `<div class="banner info"><div><b>✦ Organiza tu semana</b><div class="small">Tienes ${orgPendCount()} ${orgPendCount() === 1 ? 'tarea sin día u hora' : 'tareas sin día u hora'}. La IA te propone un horario.</div></div><a class="btn small dark" href="#organizar">Organizar</a></div>` : ''}
      ${proximas(t)}
    </div>`;
  }

  function orgPendCount() { return orgCandidates(orgDays(dow(today()) >= 5 ? 'proxima' : 'resto')).length; }

  function proximas(t) {
    const next = S.tasks.filter((x) => isOpen(x) && x.date && x.date > t && x.date <= addDays(t, 3)).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : byTime(a, b))).slice(0, 5);
    if (!next.length) return '';
    return `<section class="card"><div class="card-head"><h2>Próximos días</h2><a class="link" href="#calendario-semana-${t}">Ver semana</a></div><ul class="tasks">${next.map((x) => taskItem(x, { showDate: true, noStart: true })).join('')}</ul></section>`;
  }

  function vCalendario(view, d) {
    view = ['mes', 'semana', 'dia'].includes(view) ? view : 'semana';
    d = /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d : today();
    let title, prev, next, body;
    if (view === 'mes') {
      const first = d.slice(0, 7) + '-01';
      const pd = parse(first); pd.setMonth(pd.getMonth() - 1); prev = iso(pd);
      const nd = parse(first); nd.setMonth(nd.getMonth() + 1); next = iso(nd);
      title = cap(fmtMonth(first));
      body = calMes(first);
    } else if (view === 'semana') {
      const ws = weekStart(d);
      prev = addDays(ws, -7); next = addDays(ws, 7);
      title = `${fmtShort(ws)} – ${fmtShort(addDays(ws, 6))}`;
      body = calSemana(ws);
    } else {
      prev = addDays(d, -1); next = addDays(d, 1);
      title = cap(fmtLong(d));
      body = calDia(d);
    }
    return `${header('Calendario', 'Distribuye tus tareas en la semana.')}
    <div class="content">
      <div class="seg" role="tablist" aria-label="Vista del calendario">${[['mes', 'Mes'], ['semana', 'Semana'], ['dia', 'Día']].map(([k, l]) => `<button role="tab" aria-selected="${view === k}" class="${view === k ? 'on' : ''}" data-a="go" data-to="#calendario-${k}-${d}">${l}</button>`).join('')}</div>
      <div class="cal-nav"><button class="icon-btn" data-a="go" data-to="#calendario-${view}-${prev}" aria-label="Anterior">${I.left}</button>
        <div class="t">${title}</div>
        <button class="icon-btn" data-a="go" data-to="#calendario-${view}-${next}" aria-label="Siguiente">${I.right}</button></div>
      <div class="btn-row"><button class="btn small ghost" data-a="go" data-to="#calendario-${view}-${today()}">Hoy</button><a class="btn small dark" href="#organizar">✦ Organizar con IA</a></div>
      ${body}
      ${sinFecha()}
    </div>`;
  }

  function calMes(first) {
    const start = weekStart(first);
    const m = first.slice(0, 7);
    let cells = DIAS_C.map((x) => `<div class="dow">${x}</div>`).join('');
    for (let i = 0; i < 42; i++) {
      const d = addDays(start, i);
      if (i >= 35 && d.slice(0, 7) !== m) break;
      const ts = tasksOn(d);
      const areas = [...new Set(ts.map((t) => t.areaId))].slice(0, 6);
      const over = ts.length && plannedMin(d) > availMin(d);
      cells += `<button class="day ${d.slice(0, 7) !== m ? 'out' : ''} ${d === today() ? 'hoy' : ''} ${over ? 'over' : ''}" data-a="go" data-to="#calendario-dia-${d}" aria-label="${fmtLong(d)}: ${ts.length} tareas">
        <span class="n">${parse(d).getDate()}</span><span class="dots">${areas.map((id) => `<span class="dot" style="background:${(areaById(id) || {}).color || '#C1C0C0'}"></span>`).join('')}</span>
        ${ts.length ? `<span class="cnt">${ts.filter(isDone).length}/${ts.length}</span>` : ''}</button>`;
    }
    return `<div class="card"><div class="month">${cells}</div><p class="small muted" style="margin-top:8px">Los puntos indican las áreas con tareas ese día; el fondo naranja, un día sobrecargado.</p></div>`;
  }

  function loadBar(d) {
    const ts = tasksOn(d);
    const avail = availMin(d);
    const total = Math.max(avail, plannedMin(d), 1);
    const byArea = {};
    ts.forEach((t) => { byArea[t.areaId] = (byArea[t.areaId] || 0) + (Number(t.est) || 0); });
    return `<div class="load" role="img" aria-label="Carga del día: ${fmtDur(plannedMin(d))} de ${fmtDur(avail)} libres">${Object.entries(byArea).map(([id, m]) => `<span style="width:${(m * 100) / total}%;background:${(areaById(id) || {}).color || '#C1C0C0'}"></span>`).join('')}</div>`;
  }

  function calSemana(ws) {
    const days = [...Array(7)].map((_, i) => addDays(ws, i));
    const s = weekStats(ws);
    return `<div class="card"><div class="card-head"><h3>Carga de la semana</h3><span class="small muted">${s.done}/${s.total} hechas</span></div>
      ${areaBars(ws, addDays(ws, 6))}</div>
      ${days.map((d) => {
        const ts = tasksOn(d);
        const over = plannedMin(d) > availMin(d);
        const ov = overlaps(d);
        return `<section class="card week-day ${d === today() ? 'hoy' : ''}">
          <h3><span>${cap(fmtLong(d))}</span><span class="small muted">${fmtDur(plannedMin(d))} / ${fmtDur(availMin(d))}</span></h3>
          ${loadBar(d)}
          ${over ? `<p class="warn">⚠ Más tiempo del disponible.</p>` : ''}${ov.length ? `<p class="warn">⚠ Tareas superpuestas.</p>` : ''}
          ${ts.length ? `<ul class="tasks">${ts.map((t) => taskItem(t, { noStart: d !== today() })).join('')}</ul>` : '<p class="small muted">Sin tareas.</p>'}
          <button class="link" style="margin-top:8px" data-a="newTask" data-date="${d}">+ Agregar tarea</button>
        </section>`;
      }).join('')}`;
  }

  function calDia(d) {
    const ts = tasksOn(d);
    const ov = overlaps(d);
    const ovIds = new Set(ov.flat().map((t) => t.id));
    return `<section class="card"><div class="card-head"><h3>${fmtDur(plannedMin(d))} programados</h3><span class="small muted">${fmtDur(availMin(d))} libres</span></div>
      ${loadBar(d)}
      ${plannedMin(d) > availMin(d) ? `<p class="warn">⚠ Programaste más tiempo del disponible. Tú decides si lo mantienes.</p>` : ''}
      ${ov.length ? `<p class="warn">⚠ ${ov.map(([a, b]) => `“${esc(a.title)}” se cruza con “${esc(b.title)}”`).join('; ')}.</p>` : ''}
      ${ts.length ? `<ul class="tasks">${ts.map((t) => taskItem(t, { noStart: d !== today() }).replace('class="task', ovIds.has(t.id) ? 'class="task overlap' : 'class="task')).join('')}</ul>` : '<div class="empty">No hay tareas este día.</div>'}
      <button class="btn small" style="margin-top:12px" data-a="newTask" data-date="${d}">+ Agregar tarea</button></section>`;
  }

  function sinFecha() {
    const ts = S.tasks.filter((t) => isOpen(t) && !t.date);
    if (!ts.length) return '';
    return `<section class="card"><div class="card-head"><h3>Tareas sin fecha</h3><span class="small muted">${ts.length}</span></div>
      <p class="small muted">Asígnales un día para distribuirlas en el calendario.</p>
      <ul class="tasks">${ts.map((t) => `${taskItem(t, { noStart: true })}<li style="display:flex;gap:8px;align-items:center;margin:-2px 0 6px 16px"><label class="small" for="sf-${t.id}">Asignar a:</label><input id="sf-${t.id}" type="date" style="max-width:180px" data-ch="asignarFecha" data-id="${t.id}"></li>`).join('')}</ul></section>`;
  }

  function vAreas() {
    const [from, to] = planRange();
    const list = activeAreas();
    return `${header('Áreas', `Plan: ${fmtMonth(from)} – ${fmtMonth(to)}`)}
    <div class="content">
      ${list.map((a) => {
        const s = stats(from, to, a.id);
        const goals = S.goals.filter((g) => g.areaId === a.id);
        return `<a class="card" href="#area-${a.id}" style="text-decoration:none;color:inherit;border-left:6px solid ${a.color}">
          <div class="card-head"><h3>${esc(a.name)}</h3><span class="small muted">${s.total ? s.pct + ' %' : 'Sin tareas'}</span></div>
          <p class="small muted">${goals.length} ${goals.length === 1 ? 'meta' : 'metas'} · ${s.total} tareas en el plan · ${s.pend + s.venc} ${s.pend + s.venc === 1 ? 'pendiente' : 'pendientes'}</p>
          ${bar(s.pct)}</a>`;
      }).join('')}
      ${list.length < MAX_AREAS ? `<form class="card form" data-f="areaNueva"><h3>Nueva área</h3><div class="grid2" style="grid-template-columns:1fr auto"><input type="text" name="name" maxlength="40" required placeholder="Nombre del área" aria-label="Nombre del área"><button class="btn">Agregar</button></div>
        <p class="small muted">Puedes tener hasta ${MAX_AREAS} áreas activas (tienes ${list.length}).</p></form>` : `<p class="small muted">Tienes ${MAX_AREAS} áreas activas, el máximo. Archiva una para agregar otra.</p>`}
      ${S.areas.some((a) => a.archived) ? `<div class="card"><h3>Archivadas</h3>${S.areas.filter((a) => a.archived).map((a) => `<div class="area-row"><div class="name"><span class="dot" style="background:${a.color}"></span>${esc(a.name)}</div><button class="link" data-a="desarchivar" data-id="${a.id}">Reactivar</button></div>`).join('')}</div>` : ''}
    </div>`;
  }

  function vArea(id) {
    const a = areaById(id);
    if (!a) return vAreas();
    const [from, to] = planRange();
    const s = stats(from, to, a.id);
    const goals = S.goals.filter((g) => g.areaId === a.id);
    const wsA = weekStart(today());
    const sueltasAll = S.tasks.filter((t) => t.areaId === a.id && !t.goalId && t.status !== 'cancelada');
    const sueltas = sueltasAll.filter((t) => !isDone(t) || (t.date || '') >= wsA).sort((x, y) => (x.date || '9') < (y.date || '9') ? -1 : 1);
    const anteriores = sueltasAll.length - sueltas.length;
    return `${header(esc(a.name), `${s.total ? s.pct + ' % de cumplimiento en el plan' : 'Sin tareas programadas'}`, { back: true })}
    <div class="content">
      <div class="btn-row"><button class="btn" data-a="newGoal" data-area="${a.id}">+ Nueva meta</button><button class="btn ghost" data-a="newTask" data-area="${a.id}">+ Tarea suelta</button><button class="btn ghost" data-a="editArea" data-id="${a.id}">Editar área</button></div>
      <p class="small muted"><span class="tag meta">META</span> es el resultado que quieres lograr. <span class="tag tarea">TAREA</span> es una acción concreta que te acerca a ella.</p>
      ${goals.length ? goals.map((g) => {
        const ts = S.tasks.filter((t) => t.goalId === g.id && t.status !== 'cancelada').sort((x, y) => (x.date || '9') < (y.date || '9') ? -1 : 1);
        const done = ts.filter(isDone).length;
        const ok = goalAchieved(g);
        return `<section class="card goal" style="border-left:5px solid ${a.color}">
          <div class="goal-head"><div><span class="tag meta">META</span> <span class="goal-title">${esc(g.title)}</span>${g.due ? `<div class="small muted">Para el ${fmtShort(g.due)}</div>` : ''}</div>
          <button class="link" data-a="editGoal" data-id="${g.id}">Editar</button></div>
          ${ok ? '<div class="banner ok small" style="padding:8px 12px">✓ Meta alcanzada</div>' : ''}
          <div class="small muted">${done} de ${ts.length} tareas completadas</div>${bar(pct(done, ts.length), 'verde')}
          ${ts.length ? `<ul class="tasks">${ts.map((t) => taskItem(t, { showDate: true, hideArea: true, hideGoal: true, noStart: t.date !== today() })).join('')}</ul>` : '<p class="small muted">Divide esta meta en tareas concretas.</p>'}
          <button class="link" data-a="newTask" data-area="${a.id}" data-goal="${g.id}">+ Tarea para esta meta</button>
        </section>`;
      }).join('') : '<div class="card empty">Todavía no hay metas en esta área.<br>Ejemplo: “Preparar la exposición de Psicología Social”.</div>'}
      ${sueltas.length || anteriores ? `<section class="card"><h3>Tareas sin meta</h3>${sueltas.length ? `<ul class="tasks">${sueltas.map((t) => taskItem(t, { showDate: true, hideArea: true, noStart: t.date !== today() })).join('')}</ul>` : ''}${anteriores ? `<p class="small muted" style="margin-top:8px">${anteriores} ${anteriores === 1 ? 'tarea completada' : 'tareas completadas'} en semanas anteriores (se cuentan en Progreso).</p>` : ''}</section>` : ''}
    </div>`;
  }

  let progMode = 'semana';
  function vProgreso() {
    const t = today();
    const ws = weekStart(t);
    const [pf, pt] = planRange();
    const [from, to] = progMode === 'semana' ? [ws, addDays(ws, 6)] : [pf, pt];
    const s = stats(from, to);
    const eff = s.nEff ? Math.round((s.est / s.real) * 100) : null;
    const weeks = [...Array(6)].map((_, i) => addDays(ws, -7 * (5 - i)));
    const ws6 = weeks.map((w) => ({ w, s: weekStats(w) }));
    const maxH = 100;
    const moods = S.moods.filter((m) => m.date >= from && m.date <= to);
    const mc = {};
    moods.forEach((m) => { mc[m.mood] = (mc[m.mood] || 0) + 1; });
    return `${header('Progreso', progMode === 'semana' ? `Semana del ${fmtShort(from)} al ${fmtShort(to)}` : `Plan: ${fmtShort(from)} – ${fmtShort(to)}`)}
    <div class="content">
      <div class="seg" role="tablist">${[['semana', 'Esta semana'], ['plan', 'Todo el plan']].map(([k, l]) => `<button role="tab" aria-selected="${progMode === k}" class="${progMode === k ? 'on' : ''}" data-a="progMode" data-m="${k}">${l}</button>`).join('')}</div>
      <div class="banner info small">${esc(lectura(s, from, to))}</div>
      <div class="kpis">
        <div class="kpi"><div class="l">Cumplimiento</div><div class="v">${s.pct == null ? '–' : s.pct + '%'}</div><div class="d">${s.done} completadas de ${s.total} programadas (sin contar canceladas)</div></div>
        <div class="kpi"><div class="l">Eficacia</div><div class="v">${s.goals ? pct(s.goalsHit, s.goals) + '%' : '–'}</div><div class="d">${s.goalsHit} de ${s.goals} metas del plan alcanzadas</div></div>
        <div class="kpi"><div class="l">Eficiencia</div><div class="v">${eff == null ? '–' : eff + '%'}</div><div class="d">${s.nEff ? `Estimaste ${fmtH(s.est)}, usaste ${fmtH(s.real)} (${s.nEff} tareas). Aproximación, no juicio.` : 'Registra la duración real de tus tareas para ver este dato.'}</div></div>
        <div class="kpi"><div class="l">Constancia</div><div class="v">${s.diasActivos}/${s.diasTot}</div><div class="d">días con al menos una tarea cumplida · racha actual: ${streak()} ${streak() === 1 ? 'día' : 'días'}</div></div>
      </div>
      <section class="card"><h3>Estado de las tareas</h3>
        <table class="table"><tbody>
          <tr><td>Completadas</td><td class="pill-n">${s.done}</td><td>Pendientes</td><td class="pill-n">${s.pend}</td></tr>
          <tr><td>Vencidas</td><td class="pill-n">${s.venc}</td><td>Reprogramadas</td><td class="pill-n">${s.reprog}</td></tr>
          <tr><td>Parciales</td><td class="pill-n">${s.parcial}</td><td>Canceladas</td><td class="pill-n">${s.cancel}</td></tr>
        </tbody></table></section>
      <section class="card"><h3>Cumplimiento por área</h3>${areaBars(from, to)}</section>
      <section class="card"><h3>Evolución semanal</h3><p class="small muted">Porcentaje de tareas cumplidas en las últimas 6 semanas.</p>
        <div class="chart-bars" role="img" aria-label="Cumplimiento de las últimas seis semanas: ${ws6.map((x) => x.s.pct == null ? 'sin datos' : x.s.pct + '%').join(', ')}">
          ${ws6.map(({ w, s: x }) => `<div class="col ${w === ws ? 'cur' : ''}"><span class="v">${x.pct == null ? '–' : x.pct + '%'}</span><div class="b" style="height:${((x.pct || 0) / maxH) * 100}px"></div><span class="xl">${fmtShort(w)}</span></div>`).join('')}
        </div></section>
      ${moods.length ? `<section class="card"><h3>Cómo te sentías al empezar</h3><p class="small muted">Registrado con el botón “Empezar”. Reconocer la emoción ayuda a no evitar la tarea.</p>
        <div class="chips">${MOODS.filter((m) => mc[m.k]).map((m) => `<span class="chip">${m.e} ${m.l}: <b>${mc[m.k]}</b></span>`).join('')}</div></section>` : ''}
      <p class="small muted">Estos indicadores describen tus registros en el periodo indicado. No son una evaluación psicológica.</p>
    </div>`;
  }

  /* Revisión semanal */
  let RD = null; // borrador de la revisión
  function reviewTargets() {
    const t = today();
    const fin = dow(t) >= 5;
    const ws = weekStart(t);
    const days = fin ? [...Array(7)].map((_, i) => addDays(ws, 7 + i)) : [...Array(7 - dow(t))].map((_, i) => addDays(t, i));
    const cutoff = fin ? addDays(ws, 6) : addDays(t, -1);
    const pend = S.tasks.filter((x) => isOpen(x) && x.date && x.date <= cutoff).sort((a, b) => (a.date < b.date ? -1 : 1));
    return { ws, days, pend, fin };
  }

  function vRevision() {
    const { ws, days, pend, fin } = reviewTargets();
    const s = weekStats(ws);
    if (!RD) RD = { dec: {}, steps: {}, proposal: null };
    pend.forEach((t) => { if (!RD.dec[t.id]) RD.dec[t.id] = 'reprog'; });
    const rows = activeAreas().map((a) => ({ a, s: weekStats(ws) && stats(ws, addDays(ws, 6), a.id) })).filter((r) => r.s.total).sort((x, y) => y.s.pct - x.s.pct);
    const items = reviewItems(pend);
    return `${header('Revisión semanal', `Semana del ${fmtShort(ws)} al ${fmtShort(addDays(ws, 6))}`, { back: true })}
    <div class="content">
      <p class="small muted">La revisión sirve para ajustar el plan, no para juzgarte. Lo que no se cumplió se reorganiza.</p>
      <section class="card"><div class="step-title"><span class="step-n">1</span><h2>Resumen de la semana</h2></div>
        <div class="kpis" style="grid-template-columns:repeat(3,1fr)">
          <div><div class="pill-n" style="font-size:1.4rem">${s.total}</div><div class="small muted">programadas</div></div>
          <div><div class="pill-n" style="font-size:1.4rem;color:var(--verde)">${s.done}</div><div class="small muted">completadas</div></div>
          <div><div class="pill-n" style="font-size:1.4rem">${s.pend + s.venc}</div><div class="small muted">pendientes o vencidas</div></div>
        </div>
        <p class="small" style="margin-top:8px">Reprogramadas: <b>${s.reprog}</b> · Parciales: <b>${s.parcial}</b> · Cumplimiento: <b>${s.pct == null ? '–' : s.pct + ' %'}</b></p></section>
      <section class="card"><div class="step-title"><span class="step-n">2</span><h2>Tu compromiso</h2></div>
        ${compromisoDe(ws) ? (() => { const c = compromisoDe(ws); const e = compromisoEstado(c); const fin6 = addDays(ws, 6); if (today() < fin6) { const dl = Math.round((parse(fin6) - parse(today())) / 864e5); return `<div class="banner info small"><div><b>Tu compromiso sigue en curso</b><div>Meta: ${c.umbral} % · Vas: ${e.pctAct} %. ${dl === 1 ? 'Queda 1 día' : `Quedan ${dl} días`}: el resultado se define el domingo.</div><div>Si no lo cumples: <b>${esc(c.consecuencia)}</b>.</div></div></div>`; } return `<div class="banner ${e.ok ? 'ok' : 'aviso'} small"><div><b>${e.ok ? '✓ Cumpliste tu compromiso' : 'No alcanzaste tu compromiso esta vez'}</b><div>Meta: ${c.umbral} % · Lograste: ${e.pctAct} %.</div>${e.ok ? '<div>Puedes abrir el sobre del kit y romperlo: la consecuencia no aplica.</div>' : `<div>Consecuencia acordada: <b>${esc(c.consecuencia)}</b>. Cúmplela sin culparte y ajusta el plan de la próxima semana.</div>`}</div></div>`; })() : '<p class="small muted">No registraste un compromiso esta semana. Puedes hacer uno para la próxima desde la pantalla Hoy.</p>'}
      </section>
      <section class="card"><div class="step-title"><span class="step-n">3</span><h2>Pantalla frente a tareas</h2></div>${pantallaVsTareas(ws)}</section>
      <section class="card"><div class="step-title"><span class="step-n">4</span><h2>Áreas</h2></div>
        ${rows.length ? `<p class="small">Mayor cumplimiento: <b>${esc(rows[0].a.name)}</b> (${rows[0].s.pct} %).${rows.length > 1 ? ` Menor cumplimiento: <b>${esc(rows[rows.length - 1].a.name)}</b> (${rows[rows.length - 1].s.pct} %).` : ''}</p>${areaBars(ws, addDays(ws, 6))}` : '<p class="small muted">No hubo tareas programadas esta semana.</p>'}</section>
      <section class="card"><div class="step-title"><span class="step-n">5</span><h2>Decide qué hacer con lo pendiente</h2></div>
        ${pend.length ? pend.map((t) => {
          const a = areaById(t.areaId) || {};
          const d = RD.dec[t.id];
          return `<div class="decision" style="border-left:5px solid ${a.color || '#C1C0C0'}">
            <div><b>${esc(t.title)}</b><div class="small muted">${esc(a.name || '')} · era para el ${fmtShort(t.date)}${t.est ? ' · ' + fmtDur(t.est) : ''}</div></div>
            <div class="seg" role="radiogroup" aria-label="Decisión para ${esc(t.title)}">${[['reprog', 'Reprogramar'], ['dividir', 'Dividir'], ['sinfecha', 'Sin fecha'], ['cancelar', 'Cancelar']].map(([k, l]) => `<button type="button" role="radio" aria-checked="${d === k}" class="${d === k ? 'on' : ''}" data-a="decide" data-id="${t.id}" data-d="${k}">${l}</button>`).join('')}</div>
            ${d === 'dividir' ? `<label class="f small">Escribe un paso pequeño por línea (de 5 a 25 minutos)<textarea data-ch="pasos" data-id="${t.id}" placeholder="Buscar dos fuentes&#10;Hacer el esquema&#10;Escribir la introducción">${esc(RD.steps[t.id] || '')}</textarea></label>` : ''}
          </div>`;
        }).join('') : '<div class="banner ok small">No tienes tareas pendientes de la semana. ¡Bien hecho!</div>'}
      </section>
      <section class="card"><div class="step-title"><span class="step-n">6</span><h2>Propuesta para ${fin ? 'la próxima semana' : 'el resto de la semana'}</h2></div>
        ${items.length ? `<p class="small muted">IMPULSO reparte lo pendiente según fechas límite, prioridad y tus horas libres. Puedes cambiar cualquier fecha.</p>
          <button class="btn" data-a="proponer">${RD.proposal ? 'Volver a proponer' : 'Proponer distribución'}</button>
          ${RD.proposal ? `<table class="table" style="margin-top:10px"><thead><tr><th>Tarea</th><th>Día propuesto</th></tr></thead><tbody>
            ${items.map((it) => `<tr><td>${esc(it.title)}${it.sub ? ' <span class="tag">paso</span>' : ''}<div class="small muted">${PRIOR[it.priority].l}${it.due ? ' · límite ' + fmtShort(it.due) : ''} · ${fmtDur(it.est || 30)}</div></td>
              <td><input type="date" value="${RD.proposal[it.key] || ''}" min="${today()}" data-ch="propDate" data-key="${it.key}" aria-label="Día para ${esc(it.title)}"></td></tr>`).join('')}
          </tbody></table>
          <div style="margin-top:10px">${days.map((d) => { const m = items.filter((it) => RD.proposal[it.key] === d).reduce((x, it) => x + (Number(it.est) || 30), 0) + tasksOn(d).filter((x) => !pend.some((p) => p.id === x.id)).reduce((x, t) => x + (Number(t.est) || 0), 0); return `<div class="small" style="display:flex;justify-content:space-between"><span>${cap(fmtLong(d))}</span><span class="${m > availMin(d) ? 'warn' : 'muted'}">${fmtDur(m)} / ${fmtDur(availMin(d))}</span></div>`; }).join('')}</div>` : ''}`
          : '<p class="small muted">No hay tareas para reprogramar.</p>'}
      </section>
      <section class="card"><div class="step-title"><span class="step-n">7</span><h2>Confirmar</h2></div>
        <p class="small muted">Nada cambia en tu calendario hasta que confirmes.</p>
        <button class="btn dark block" data-a="confirmarRevision" ${items.length && !RD.proposal ? 'disabled' : ''}>Confirmar y guardar cambios</button></section>
    </div>`;
  }

  function reviewItems(pend) {
    const items = [];
    pend.forEach((t) => {
      const d = RD.dec[t.id];
      if (d === 'reprog') items.push({ key: t.id, taskId: t.id, title: t.title, est: t.est, priority: t.priority, due: t.due });
      if (d === 'dividir') {
        const steps = (RD.steps[t.id] || '').split('\n').map((x) => x.trim()).filter(Boolean);
        steps.forEach((st, i) => items.push({ key: `${t.id}#${i}`, taskId: t.id, title: st, sub: true, est: Math.max(5, Math.min(25, Math.round((Number(t.est) || 30) / steps.length))), priority: t.priority, due: t.due }));
      }
    });
    return items;
  }

  /* ───────────────────────── Compromiso semanal (Cialdini, 2001; kit: sobre sellado) ───────────────────────── */
  const compromisoDe = (ws) => (S.compromisos || []).find((c) => c.week === ws);
  function compromisoEstado(c) {
    const st = weekStats(c.week);
    const pctAct = st.pct == null ? 0 : st.pct;
    return { st, pctAct, ok: st.total > 0 && pctAct >= c.umbral };
  }
  function compromisoCard(ws, enHoy) {
    const c = compromisoDe(ws);
    if (!c) {
      return enHoy ? `<section class="card compromiso"><div class="card-head"><h2>Mi compromiso de la semana</h2></div>
        <p class="small">Comprométete con una meta y una consecuencia. Un compromiso explícito, mejor si alguien lo conoce, aumenta la probabilidad de cumplir.</p>
        <button class="btn dark" data-a="nuevoCompromiso">Hacer mi compromiso</button></section>` : '';
    }
    const { st, pctAct, ok } = compromisoEstado(c);
    const faltan = Math.max(0, Math.ceil((c.umbral / 100) * st.total) - st.done);
    return `<section class="card compromiso"><div class="card-head"><h2>Mi compromiso de la semana</h2>${enHoy ? `<button class="link" data-a="editCompromiso">Editar</button>` : ''}</div>
      <p><b>Cumplir al menos el ${c.umbral} % de mis tareas</b> (${fmtShort(c.week)} al ${fmtShort(addDays(c.week, 6))}).</p>
      <div class="bar ${ok ? 'verde' : ''}" style="position:relative"><span style="width:${Math.min(100, pctAct)}%"></span></div>
      <div class="small" style="display:flex;justify-content:space-between;margin-top:4px"><span>Vas ${pctAct} % (${st.done} de ${st.total})</span><span>Meta ${c.umbral} %</span></div>
      <p class="small" style="margin-top:8px">Si no cumplo: <b>${esc(c.consecuencia)}</b>${c.testigo ? ` · Testigo: <b>${esc(c.testigo)}</b>` : ''}</p>
      <p class="small muted">${ok ? '✓ Por ahora vas cumpliendo tu compromiso.' : faltan ? `Te ${faltan === 1 ? 'falta 1 tarea' : `faltan ${faltan} tareas`} para cumplirlo.` : 'Programa tus tareas de la semana para medir el compromiso.'} Registrado el ${fmtShort(new Date(c.createdAt).toISOString().slice(0, 10))}${c.sobre ? ' · sobre del kit sellado' : ''}.</p>
      ${enHoy ? `<div class="btn-row"><button class="btn small ghost" data-a="compartirCompromiso">Contárselo a mi testigo</button></div>` : ''}
    </section>`;
  }
  function compromisoForm(c) {
    return `<form class="form" data-f="compromiso">
      <p class="small muted">Compromiso para la semana del ${fmtShort(weekStart(today()))} al ${fmtShort(addDays(weekStart(today()), 6))}. La app lo recordará en tus avisos diarios y lo evaluará el domingo.</p>
      <label class="f">Me comprometo a completar al menos<select name="umbral">${[50, 60, 70, 80, 90, 100].map((u) => `<option value="${u}" ${(c ? c.umbral : 80) === u ? 'selected' : ''}>el ${u} % de mis tareas</option>`).join('')}</select></label>
      <label class="f">Si no lo cumplo, mi consecuencia será<input type="text" name="consecuencia" required maxlength="120" value="${esc(c ? c.consecuencia : '')}" placeholder="Ej.: no veré series el sábado"></label>
      <p class="small muted" style="margin-top:-6px">Elige algo leve y que puedas cumplir, como renunciar a un gusto o donar 10 Bs. Nunca algo que te haga daño.</p>
      <label class="f">Testigo <span class="hint">(opcional: alguien que conocerá tu compromiso)</span><input type="text" name="testigo" maxlength="40" value="${esc(c ? c.testigo || '' : '')}" placeholder="Ej.: mi hermana Ana"></label>
      <label style="display:flex;gap:10px;align-items:center" class="small"><input type="checkbox" name="sobre" ${c && c.sobre ? 'checked' : ''} style="width:20px;height:20px"> Escribí esta consecuencia en el sobre del kit y lo sellé</label>
      <div class="btn-row"><button class="btn dark">${c ? 'Guardar cambios' : 'Registrar compromiso'}</button>${c ? '<button type="button" class="btn danger" data-a="borrarCompromiso">Quitar compromiso</button>' : ''}</div>
    </form>`;
  }

  /* Uso de pantalla frente a tiempo en tareas (registro manual) */
  function pantallaVsTareas(ws) {
    const entries = S.usage.filter((u) => u.week === ws);
    const total = entries.reduce((x, u) => x + u.minutes, 0);
    const redes = entries.filter((u) => u.category === 'Redes sociales' || u.category === 'Entretenimiento').reduce((x, u) => x + u.minutes, 0);
    const tareas = weekStats(ws).doneMin;
    if (!entries.length) return `<p class="small">Aún no registraste tu tiempo de pantalla de esta semana.</p><a class="btn small dark" href="#uso">Registrar ahora</a><p class="small muted" style="margin-top:8px">Cópialo de Bienestar digital (Android) o Tiempo en pantalla (iPhone).</p>`;
    const max = Math.max(total, tareas, 1);
    return `<div class="area-row"><div class="name"><span class="dot" style="background:#E0457F"></span>Tiempo de pantalla registrado</div><div class="small"><b>${fmtH(total)}</b></div><div class="bar"><span style="width:${(total / max) * 100}%;background:#E0457F"></span></div></div>
      <div class="area-row"><div class="name"><span class="dot" style="background:#E0457F;opacity:.6"></span>· de eso, redes y entretenimiento</div><div class="small"><b>${fmtH(redes)}</b></div><div class="bar"><span style="width:${(redes / max) * 100}%;background:#F59BC0"></span></div></div>
      <div class="area-row"><div class="name"><span class="dot" style="background:var(--verde)"></span>Horas en tareas completadas</div><div class="small"><b>${fmtH(tareas)}</b></div><div class="bar verde"><span style="width:${(tareas / max) * 100}%"></span></div></div>
      <p class="small muted" style="margin-top:6px">${tareas ? `Por cada hora en tareas hubo ${(Math.round((redes / tareas) * 10) / 10).toString().replace('.', ',')} h de redes y entretenimiento.` : 'Esta semana aún no hay tiempo registrado en tareas completadas.'} Datos copiados por ti del celular; no es una medición automática.</p>`;
  }

  /* ───────────────────────── Plan B: organizar la semana (IA o reglas) ───────────────────────── */
  const FRANJAS = { manana: { l: 'Mañana', r: [7 * 60, 12 * 60] }, tarde: { l: 'Tarde', r: [14 * 60, 19 * 60] }, noche: { l: 'Noche', r: [19 * 60, 22 * 60 + 30] }, indistinto: { l: 'Cualquier hora', r: [8 * 60, 21 * 60] } };
  const hm = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  const aiEndpoint = () => (S.settings.aiEndpoint || AI_ENDPOINT_DEFAULT || '').trim().replace(/\/+$/, '');
  let ORG = null;

  function orgDays(rango) {
    const t = today();
    if (rango === 'proxima') { const ws = addDays(weekStart(t), 7); return [...Array(7)].map((_, i) => addDays(ws, i)); }
    const desde = nowHM() > 20 * 60 && dow(t) < 6 ? addDays(t, 1) : t; // de noche, empieza mañana
    return [...Array(7 - dow(desde))].map((_, i) => addDays(desde, i));
  }
  function orgCandidates(days) {
    return S.tasks.filter((t) => isOpen(t) && (!t.date || t.date < today() || (days.includes(t.date) && !t.start)))
      .sort((a, b) => (PRIOR[b.priority].w - PRIOR[a.priority].w) || ((a.due || '9') < (b.due || '9') ? -1 : 1));
  }
  function busyFor(d, skipIds) {
    return tasksOn(d).filter((t) => t.start && !skipIds.has(t.id)).map((t) => [toMin(t.start), toMin(t.start) + (Number(t.est) || 30)]);
  }
  function findSlot(est, franja, busy) {
    const order = [...new Set([franja, 'tarde', 'manana', 'noche'])];
    for (const k of order) {
      const [a, b] = FRANJAS[k].r;
      for (let m = a; m + est <= b; m += 15) {
        if (!busy.some(([x, y]) => m < y && m + est > x)) return m;
      }
    }
    return null;
  }
  // Organizador sin IA: reparte por fecha límite, prioridad y horas libres, y busca hora libre en la franja preferida.
  function rulesProposal(cands, days, franja) {
    const items = cands.map((t) => ({ key: t.id, taskId: t.id, est: t.est, priority: t.priority, due: t.due }));
    const dates = proposeSchedule(items, days);
    const skip = new Set(cands.map((t) => t.id));
    const busy = {};
    days.forEach((d) => { busy[d] = busyFor(d, skip); });
    return cands.map((t) => {
      const d = dates[t.id];
      const est = Number(t.est) || 30;
      let m = findSlot(est, franja, busy[d]);
      if (d === today() && m != null && m < nowHM()) {
        const later = busy[d].concat([[0, nowHM() + 15]]);
        m = findSlot(est, franja, later);
      }
      if (m != null) busy[d].push([m, m + est]);
      return { id: t.id, date: d, start: m == null ? '' : hm(m), reason: t.due ? `Antes de su fecha límite (${fmtShort(t.due)}).` : (t.priority === 'alta' ? 'Prioridad alta: va primero.' : 'Ubicada donde tienes tiempo libre.') };
    });
  }

  function vOrganizar() {
    if (!ORG) ORG = { rango: dow(today()) >= 5 ? 'proxima' : 'resto', franja: S.settings.franja || 'tarde', excl: {}, prop: null, loading: false, error: '', resumen: '', fuente: '' };
    const days = orgDays(ORG.rango);
    const cands = orgCandidates(days);
    const incl = cands.filter((t) => !ORG.excl[t.id]);
    const ep = aiEndpoint();
    const propById = {};
    (ORG.prop || []).forEach((p) => { propById[p.id] = p; });
    return `${header('Organizar mi semana', 'La IA propone; tú decides.', { back: true })}
    <div class="content">
      <section class="card form">
        <div class="f"><b class="small">¿Qué días organizar?</b><div class="seg" role="radiogroup">${[['resto', 'Resto de esta semana'], ['proxima', 'Próxima semana']].map(([k, l]) => `<button type="button" role="radio" aria-checked="${ORG.rango === k}" class="${ORG.rango === k ? 'on' : ''}" data-a="orgRango" data-r="${k}">${l}</button>`).join('')}</div></div>
        <div class="f"><b class="small">¿En qué momento del día prefieres trabajar?</b><div class="seg" role="radiogroup">${Object.entries(FRANJAS).map(([k, f]) => `<button type="button" role="radio" aria-checked="${ORG.franja === k}" class="${ORG.franja === k ? 'on' : ''}" data-a="orgFranja" data-f="${k}">${f.l}</button>`).join('')}</div></div>
        <p class="small muted">Días: ${fmtShort(days[0])} al ${fmtShort(days[days.length - 1])} · horas libres: ${fmtDur(days.reduce((x, d) => x + availMin(d), 0))} (se cambian en Ajustes).</p>
      </section>
      <section class="card"><div class="card-head"><h3>Tareas por organizar</h3><span class="small muted">${incl.length} de ${cands.length}</span></div>
        <p class="small muted">Tareas sin fecha, vencidas o sin hora en esos días. Desmarca las que no quieras mover.</p>
        ${cands.length ? cands.map((t) => {
          const a = areaById(t.areaId) || {};
          return `<label class="decision" style="grid-template-columns:auto 1fr;display:grid;align-items:center;border-left:5px solid ${a.color || '#C1C0C0'}"><input type="checkbox" ${ORG.excl[t.id] ? '' : 'checked'} data-ch="orgIncl" data-id="${t.id}" style="width:20px;height:20px">
            <span><b>${esc(t.title)}</b><span class="small muted" style="display:block">${esc(a.name || '')} · ${PRIOR[t.priority].l} · ${fmtDur(t.est || 30)}${t.due ? ' · límite ' + fmtShort(t.due) : ''}${t.date ? (t.date < today() ? ' · vencida' : ' · sin hora') : ' · sin fecha'}</span></span></label>`;
        }).join('') : '<div class="banner ok small">No hay tareas pendientes por organizar en esos días.</div>'}
      </section>
      ${incl.length ? `<section class="card">
        <div class="btn-row"><button class="btn dark" data-a="orgIA" ${ORG.loading ? 'disabled' : ''}>${ORG.loading ? 'Pensando…' : '✦ Proponer con IA'}</button><button class="btn ghost" data-a="orgReglas" ${ORG.loading ? 'disabled' : ''}>Proponer sin IA</button></div>
        ${!ep ? '<p class="small muted" style="margin-top:8px">El asistente de IA aún no está conectado. Mientras tanto puedes usar el organizador sin IA.</p>' : '<p class="small muted" style="margin-top:8px">Se envían solo títulos, duraciones, prioridades, fechas límite y tus horas libres. No se envía tu nombre ni tu correo, y el servicio no guarda nada.</p>'}
        ${ORG.error ? `<div class="banner aviso small" style="margin-top:8px">${esc(ORG.error)}</div>` : ''}
      </section>` : ''}
      ${ORG.prop ? `<section class="card"><div class="card-head"><h3>Propuesta ${ORG.fuente === 'ia' ? 'de la IA' : 'por reglas'}</h3><span class="tag ${ORG.fuente === 'ia' ? 'tarea' : ''}">${ORG.fuente === 'ia' ? 'IA' : 'Sin IA'}</span></div>
        ${ORG.resumen ? `<p class="small">${esc(ORG.resumen)}</p>` : ''}
        <div style="display:grid;gap:8px">
        ${ORG.prop.filter((p) => taskById(p.id)).map((p) => { const t = taskById(p.id); const a = areaById(t.areaId) || {}; return `<div class="decision" style="border-left:5px solid ${a.color || '#C1C0C0'}">
          <div><b>${esc(t.title)}</b><div class="small muted">${esc(p.reason || '')}</div></div>
          <div class="grid2"><select data-ch="orgDate" data-id="${p.id}" aria-label="Día para ${esc(t.title)}">${days.map((d) => `<option value="${d}" ${p.date === d ? 'selected' : ''}>${DIAS[dow(d)]} ${parse(d).getDate()}</option>`).join('')}</select>
          <input type="time" value="${p.start || ''}" data-ch="orgTime" data-id="${p.id}" aria-label="Hora para ${esc(t.title)}"></div></div>`; }).join('')}
        </div>
        <div style="margin-top:10px">${days.map((d) => { const extra = ORG.prop.filter((p) => p.date === d).reduce((x, p) => x + (Number((taskById(p.id) || {}).est) || 30), 0); const base = tasksOn(d).filter((t) => !propById[t.id]).reduce((x, t) => x + (Number(t.est) || 0), 0); const m = base + extra; return `<div class="small" style="display:flex;justify-content:space-between"><span>${cap(fmtLong(d))}</span><span class="${m > availMin(d) ? 'warn' : 'muted'}">${fmtDur(m)} / ${fmtDur(availMin(d))}</span></div>`; }).join('')}</div>
        <p class="small muted" style="margin-top:8px">Nada cambia en tu calendario hasta que aceptes. Puedes ajustar cualquier día u hora.</p>
        <div class="btn-row"><button class="btn verde" data-a="orgAceptar">Aceptar propuesta</button><button class="btn ghost" data-a="orgDescartar">Descartar</button></div>
      </section>` : ''}
    </div>`;
  }

  async function pedirIA() {
    const ep = aiEndpoint();
    const days = orgDays(ORG.rango);
    const cands = orgCandidates(days).filter((t) => !ORG.excl[t.id]);
    const skip = new Set(cands.map((t) => t.id));
    const payload = {
      hoy: today(), ahora: hm(nowHM()), franja: ORG.franja,
      dias: days.map((d) => ({ fecha: d, dia: DIAS[dow(d)], minutosLibres: Math.max(0, availMin(d) - tasksOn(d).filter((t) => !skip.has(t.id)).reduce((x, t) => x + (Number(t.est) || 0), 0)) })),
      fijos: days.flatMap((d) => tasksOn(d).filter((t) => t.start && !skip.has(t.id)).map((t) => ({ fecha: d, hora: t.start, minutos: Number(t.est) || 30 }))),
      tareas: cands.slice(0, 40).map((t) => ({ id: t.id, titulo: t.title.slice(0, 80), area: ((areaById(t.areaId) || {}).name || '').slice(0, 40), minutos: Number(t.est) || 30, prioridad: t.priority, limite: t.due || null }))
    };
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), 30000);
    try {
      const res = await fetch(ep + '/plan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.propuesta)) throw new Error(data.error || ('HTTP ' + res.status));
      const ok = new Set(payload.tareas.map((t) => t.id));
      const rules = rulesProposal(cands, days, ORG.franja);
      const byId = {};
      data.propuesta.forEach((p) => {
        if (!ok.has(p.id) || !days.includes(p.fecha)) return;
        byId[p.id] = { id: p.id, date: p.fecha, start: /^\d{2}:\d{2}$/.test(p.hora || '') ? p.hora : '', reason: String(p.motivo || '').slice(0, 160) };
      });
      ORG.prop = rules.map((r) => byId[r.id] || Object.assign(r, { reason: r.reason + ' (completada por reglas)' }));
      // Control de calidad: si la IA dejó dos tareas cruzadas o en una hora ya pasada, se mueve a la siguiente hora libre
      const busy = {};
      days.forEach((d) => { busy[d] = busyFor(d, skip); });
      ORG.prop.forEach((p) => {
        const est = Number((taskById(p.id) || {}).est) || 30;
        let m = p.start ? toMin(p.start) : null;
        const pasada = m != null && p.date === today() && m < nowHM();
        if (m == null || pasada || busy[p.date].some(([x, y]) => m < y && m + est > x)) {
          const extra = p.date === today() ? [[0, nowHM() + 15]] : [];
          const n = findSlot(est, ORG.franja, busy[p.date].concat(extra));
          m = n; p.start = n == null ? '' : hm(n);
        }
        if (m != null) busy[p.date].push([m, m + est]);
      });
      ORG.resumen = String(data.resumen || '').slice(0, 400);
      ORG.fuente = 'ia';
      ORG.error = '';
    } catch (e) {
      ORG.prop = rulesProposal(cands, days, ORG.franja);
      ORG.fuente = 'reglas';
      ORG.resumen = '';
      ORG.error = 'No se pudo conectar con la IA (' + (e.name === 'AbortError' ? 'tardó demasiado' : (e.message || 'sin conexión')) + '). Te mostramos la propuesta sin IA.';
    } finally {
      clearTimeout(to);
      ORG.loading = false;
      if (route().name === 'organizar') render();
    }
  }

  /* ───────────────────────── IA compartida (Planes A y B) ───────────────────────── */
  async function aiCall(path, payload) {
    const ep = aiEndpoint();
    if (!ep) throw new Error('El asistente de IA no está conectado (falta su dirección en Ajustes).');
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), 35000);
    try {
      const r = await fetch(ep + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
      const d = await r.json().catch(() => ({}));
      if (r.status === 404) throw new Error('El servicio de IA necesita actualizarse a la versión 2 (ver ia/LEEME.md).');
      if (!r.ok) throw new Error(d.error || ('Error ' + r.status));
      return d;
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('La IA tardó demasiado. Intenta de nuevo.');
      if (e instanceof TypeError) throw new Error('Sin conexión con el servicio de IA.');
      throw e;
    } finally { clearTimeout(to); }
  }
  function withConsent(fn) {
    if (S.settings.aiConsent) { fn(); return; }
    ask('Para usar la IA, IMPULSO envía al servicio de IA lo que escribes en el asistente y datos básicos de tus tareas (título, área, fecha, duración y prioridad). No se envía tu nombre, tu correo ni tus notas, y el servicio no guarda nada. ¿Aceptas?', 'Acepto', () => { S.settings.aiConsent = true; save(); fn(); });
  }
  const mdLite = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');

  /* Plan A · Dividir una tarea con IA */
  let DIV = null;
  const MIN_PASO = [5, 10, 15, 20, 25];
  const nearest = (m) => MIN_PASO.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a));
  async function dividirFlow(t) {
    DIV = null;
    openModal('✦ Dividir con IA', `<div class="empty">Buscando pasos pequeños para<br><b>${esc(t.title)}</b>…</div>`, { noFocus: true });
    try {
      const g = t.goalId && goalById(t.goalId);
      const d = await aiCall('/dividir', { tarea: { titulo: t.title, area: (areaById(t.areaId) || {}).name || '', minutos: Number(t.est) || 60, limite: t.due || null, meta: g ? g.title : '' } });
      if (!d.pasos || !d.pasos.length) throw new Error('La IA no propuso pasos. Intenta de nuevo.');
      DIV = { taskId: t.id, pasos: d.pasos.map((p) => ({ titulo: p.titulo, minutos: nearest(Number(p.minutos) || 15), on: true })), consejo: d.consejo || '' };
      renderDiv();
    } catch (e) {
      setModalBody(`<div class="banner aviso small">${esc(e.message)}</div><p class="small muted" style="margin-top:10px">También puedes dividirla a mano en la revisión semanal.</p><button class="btn ghost" data-a="closeModal">Cerrar</button>`);
    }
  }
  function renderDiv() {
    const t = taskById(DIV.taskId);
    if (!t || !$('#m-body')) return;
    const primero = t.date && t.date >= today() ? fmtShort(t.date) : 'hoy';
    setModalBody(`<p><b>${esc(t.title)}</b> <span class="small muted">· ${fmtDur(t.est || 60)}</span></p>
      ${DIV.consejo ? `<div class="banner info small" style="margin-bottom:10px">${esc(DIV.consejo)}</div>` : ''}
      <form class="form" data-f="dividir"><div style="display:grid;gap:8px">${DIV.pasos.map((p, i) => `<div class="decision" style="display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:8px">
        <input type="checkbox" name="on${i}" ${p.on ? 'checked' : ''} style="width:20px;height:20px" aria-label="Incluir el paso ${i + 1}">
        <textarea name="t${i}" maxlength="80" rows="2" style="min-height:48px" aria-label="Paso ${i + 1}">${esc(p.titulo)}</textarea>
        <span class="small muted" style="text-align:right">Paso ${i + 1}</span>
        <select name="m${i}" style="max-width:140px" aria-label="Minutos del paso ${i + 1}">${MIN_PASO.map((m) => `<option value="${m}" ${m === p.minutos ? 'selected' : ''}>${m} min</option>`).join('')}</select></div>`).join('')}</div>
        <p class="small muted">${t.goalId ? 'Los pasos quedarán dentro de la misma meta.' : 'La tarea se convertirá en una meta y los pasos en sus tareas.'} El primer paso queda para ${primero}; los demás quedan sin fecha para que los ubiques con “Organizar mi semana”.</p>
        <div class="btn-row"><button class="btn dark">Crear pasos</button><button type="button" class="btn ghost" data-a="closeModal">Cancelar</button></div></form>`);
  }

  /* Plan A · Asistente conversacional */
  let CHAT = { loading: false, error: '' };
  const SUGERIDAS = ['¿Qué hago primero hoy?', 'No tengo ganas de empezar', 'Tengo un examen el viernes, ¿cómo me organizo?', 'Me atrasé con todo esta semana'];
  function chatContext() {
    const t = today();
    const s = weekStats(weekStart(t));
    const abiertas = S.tasks.filter(isOpen).sort((a, b) => ((a.date || '9') < (b.date || '9') ? -1 : (a.date || '9') > (b.date || '9') ? 1 : byTime(a, b))).slice(0, 30);
    return {
      hoy: t, ahora: hm(nowHM()), diaSemana: DIAS[dow(t)],
      areas: activeAreas().map((a) => a.name),
      semana: { programadas: s.total, completadas: s.done, vencidas: s.venc },
      horasLibres: [...Array(7)].map((_, i) => { const d = addDays(t, i); return { fecha: d, dia: DIAS[dow(d)], minutosLibres: Math.max(0, availMin(d) - plannedMin(d)) }; }),
      tareas: abiertas.map((x) => ({ id: x.id, titulo: x.title, area: (areaById(x.areaId) || {}).name || '', fecha: x.date, hora: x.start, minutos: Number(x.est) || 30, prioridad: x.priority, estado: isOverdue(x) ? 'vencida' : x.status }))
    };
  }
  function accionCard(a, mi, ai) {
    const estado = a.estado || 'pendiente';
    let txt;
    if (a.tipo === 'crear_tarea') txt = `<b>Crear tarea:</b> ${esc(a.titulo)}<div class="small muted">${esc(a.area)} · ${fmtShort(a.fecha)}${a.hora ? ' · ' + a.hora : ''} · ${fmtDur(a.minutos)} · ${PRIOR[a.prioridad] ? PRIOR[a.prioridad].l : 'Media'}</div>`;
    else { const t = taskById(a.id); txt = `<b>Mover:</b> ${esc(t ? t.title : 'tarea')}<div class="small muted">al ${fmtLong(a.fecha)}${a.hora ? ' · ' + a.hora : ''}</div>`; }
    return `<div class="accion ${estado}"><div>${txt}</div>${estado === 'pendiente' ? `<div class="btn-row"><button class="btn small verde" data-a="chatAplicar" data-m="${mi}" data-i="${ai}">Aplicar</button><button class="btn small ghost" data-a="chatDescartar" data-m="${mi}" data-i="${ai}">No</button></div>` : `<span class="small ${estado === 'aplicada' ? '' : 'muted'}">${estado === 'aplicada' ? '✓ Aplicada' : 'Descartada'}</span>`}</div>`;
  }
  function vAsistente() {
    const msgs = S.chat || [];
    const ep = aiEndpoint();
    return `${header('Asistente', 'Organízate conversando. Tú decides qué se aplica.', { right: msgs.length ? '<button class="back" data-a="chatBorrar">Borrar</button>' : '' })}
    <div class="content">
      ${!ep ? '<div class="banner aviso small">El asistente de IA no está conectado. Revisa la dirección del servicio en Ajustes.</div>' : ''}
      ${!msgs.length ? `<div class="card"><h3>✦ Hola, ${esc(S.profile.name)}</h3><p class="small">Puedo ayudarte a decidir qué hacer primero, dividir algo que te abruma, reorganizar lo atrasado o crear tareas en tu calendario. Conozco tus tareas pendientes y tus horas libres.</p>
        <div class="chips">${SUGERIDAS.map((q) => `<button class="chip" data-a="chatSugerida" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>` : ''}
      <div class="chat" id="chat">${msgs.map((m, mi) => `<div class="msg ${m.rol}">${mdLite(m.texto)}${(m.acciones || []).length ? `<div class="acciones">${m.acciones.map((a, ai) => accionCard(a, mi, ai)).join('')}</div>` : ''}</div>`).join('')}
        ${CHAT.loading ? '<div class="msg asistente typing" aria-label="El asistente está escribiendo"><span></span><span></span><span></span></div>' : ''}</div>
      ${CHAT.error ? `<div class="banner aviso small"><div>${esc(CHAT.error)}</div><button class="btn small light" data-a="chatReintentar">Reintentar</button></div>` : ''}
      <form class="composer" data-f="chat"><label class="sr-only" for="chat-in">Escribe tu mensaje</label>
        <textarea id="chat-in" name="q" rows="1" maxlength="1000" placeholder="Escribe tu mensaje…" ${CHAT.loading ? 'disabled' : ''}></textarea>
        <button class="btn dark" ${CHAT.loading ? 'disabled' : ''} aria-label="Enviar">Enviar</button></form>
      <p class="small muted" style="text-align:center">El asistente organiza; no hace tus trabajos ni reemplaza la ayuda profesional.</p>
    </div>`;
  }
  async function chatEnviar(texto) {
    if (!texto || CHAT.loading) return;
    S.chat = (S.chat || []).concat([{ rol: 'usuario', texto, at: Date.now() }]).slice(-60);
    save();
    await chatPedir();
  }
  async function chatPedir() {
    CHAT.loading = true; CHAT.error = ''; render();
    try {
      const d = await aiCall('/chat', { mensajes: S.chat.slice(-12).map((m) => ({ rol: m.rol, texto: m.texto })), contexto: chatContext() });
      S.chat.push({ rol: 'asistente', texto: d.respuesta || '…', acciones: (d.acciones || []).map((a) => Object.assign({ estado: 'pendiente' }, a)), at: Date.now() });
      S.chat = S.chat.slice(-60); save();
    } catch (e) {
      CHAT.error = e.message;
    } finally {
      CHAT.loading = false;
      if (route().name === 'asistente') { render(); const i = $('#chat-in'); if (i && !CHAT.error) i.focus(); }
    }
  }
  function aplicarAccion(a) {
    if (a.tipo === 'crear_tarea') {
      const area = activeAreas().find((x) => x.name === a.area) || activeAreas()[0];
      if (!area) return false;
      S.tasks.push({ id: uid(), areaId: area.id, goalId: null, title: a.titulo, date: a.fecha, start: a.hora || null, est: a.minutos || 30, due: null, priority: a.prioridad || 'media', status: 'pendiente', notes: 'Creada con el asistente', reminder: true, resched: 0, real: null, completedOn: null });
      return true;
    }
    const t = taskById(a.id);
    if (!t || !isOpen(t)) return false;
    if (t.date !== a.fecha) { recordMove(t); if (t.date) t.resched = (t.resched || 0) + 1; t.date = a.fecha; }
    t.start = a.hora || t.start || null;
    return true;
  }

  /* Uso de aplicaciones (registro manual) */
  let usoWeek = null;
  function vUso() {
    const ws = usoWeek || weekStart(today());
    const entries = S.usage.filter((u) => u.week === ws);
    const total = entries.reduce((s, u) => s + u.minutes, 0);
    const byCat = {};
    entries.forEach((u) => { byCat[u.category] = (byCat[u.category] || 0) + u.minutes; });
    const st = weekStats(ws);
    const redes = byCat['Redes sociales'] || 0;
    return `${header('Uso de aplicaciones', 'Compara tu tiempo en el celular con tu tiempo en tareas.', { back: true })}
    <div class="content">
      <div class="cal-nav"><button class="icon-btn" data-a="usoWeek" data-w="${addDays(ws, -7)}" aria-label="Semana anterior">${I.left}</button>
        <div class="t">Semana del ${fmtShort(ws)} al ${fmtShort(addDays(ws, 6))}</div>
        <button class="icon-btn" data-a="usoWeek" data-w="${addDays(ws, 7)}" aria-label="Semana siguiente">${I.right}</button></div>
      <details class="help"><summary>¿De dónde saco estos datos?</summary>
        <p style="margin-top:8px">Una app instalada desde el navegador no puede leer el uso de otras aplicaciones. Copia los datos de tu celular:</p>
        <p><b>Android:</b> Ajustes → Bienestar digital y controles parentales → toca el gráfico para ver cada app.</p>
        <p><b>iPhone:</b> Ajustes → Tiempo en pantalla → Ver toda la actividad → Semana.</p>
        <p>La revisión del domingo muestra esta comparación junto con tu cumplimiento.</p></details>
      <section class="card"><h3>Resumen</h3>
        ${entries.length ? `<p class="small">Registraste <b>${fmtH(total)}</b> en ${entries.length} ${entries.length === 1 ? 'aplicación' : 'aplicaciones'} y <b>${fmtH(st.doneMin)}</b> en tareas completadas.</p>
          ${USO_CATS.filter((c) => byCat[c]).map((c) => `<div class="area-row"><div class="name"><span class="dot" style="background:${USO_COLORS[c]}"></span>${c}</div><div class="small"><b>${fmtH(byCat[c])}</b> <span class="muted">(${pct(byCat[c], total)} %)</span></div><div class="bar"><span style="width:${pct(byCat[c], total)}%;background:${USO_COLORS[c]}"></span></div></div>`).join('')}
          <div class="area-row"><div class="name"><span class="dot" style="background:var(--azul-oscuro)"></span>Tareas completadas en IMPULSO</div><div class="small"><b>${fmtH(st.doneMin)}</b></div></div>
          ${redes && st.doneMin ? `<p class="small muted" style="margin-top:8px">Por cada hora en tareas registraste ${(Math.round((redes / st.doneMin) * 10) / 10).toString().replace('.', ',')} h en redes sociales. Usar redes no siempre es procrastinar: también sirven para estudiar, trabajar o comunicarte.</p>` : ''}`
          : '<p class="small muted">Aún no registraste el uso de esta semana.</p>'}
      </section>
      <form class="card form" data-f="uso"><h3>Agregar aplicación</h3>
        <label class="f">Aplicación<input type="text" name="app" list="apps-sug" required maxlength="30" placeholder="Ej.: TikTok" data-ch="appSug"></label>
        <datalist id="apps-sug">${Object.keys(APPS_SUG).map((a) => `<option value="${a}">`).join('')}</datalist>
        <label class="f">Categoría<select name="category">${USO_CATS.map((c) => `<option>${c}</option>`).join('')}</select></label>
        <div class="grid2"><label class="f">Horas en la semana<input type="number" name="h" min="0" max="168" value="0"></label><label class="f">Minutos<input type="number" name="m" min="0" max="59" value="0"></label></div>
        <button class="btn">Agregar</button></form>
      ${entries.length ? `<section class="card"><h3>Registrado</h3><table class="table"><thead><tr><th>App</th><th>Categoría</th><th>Tiempo</th><th></th></tr></thead><tbody>
        ${entries.sort((a, b) => b.minutes - a.minutes).map((u) => `<tr><td>${esc(u.app)}</td><td><select data-ch="usoCat" data-id="${u.id}" aria-label="Categoría de ${esc(u.app)}">${USO_CATS.map((c) => `<option ${c === u.category ? 'selected' : ''}>${c}</option>`).join('')}</select></td><td>${fmtDur(u.minutes)}</td><td><button class="link" data-a="usoDel" data-id="${u.id}" aria-label="Eliminar ${esc(u.app)}">✕</button></td></tr>`).join('')}
      </tbody></table></section>` : ''}
    </div>`;
  }

  function vMas() {
    const items = [
      ['#asistente', I.chat, 'Asistente', 'Organízate conversando con la IA'],
      ['#organizar', I.ia, 'Organizar mi semana', 'La IA propone un horario; tú decides'],
      ['#revision', I.rev, 'Revisión semanal', 'Reorganiza lo pendiente cada domingo'],
      ['#uso', I.uso, 'Uso de aplicaciones', 'Tiempo en redes frente a tiempo en tareas'],
      ['#ajustes', I.ajustes, 'Ajustes', 'Perfil, horas libres, recordatorios y datos'],
      ['#acerca', I.info, 'Acerca de IMPULSO', 'Versión 2.0.1 · Derechos reservados']
    ];
    return `${header('Más', '')}<div class="content">${isStandalone() ? '' : '<button class="btn dark block" data-a="instalar">Instalar IMPULSO en este dispositivo</button>'}<div class="card"><ul class="menu">${items.map(([h, ic, t, d]) => `<li><a href="${h}"><span class="ic">${ic}</span><span><b>${t}</b><span class="small muted">${d}</span></span></a></li>`).join('')}</ul></div></div>`;
  }

  function vAjustes() {
    const st = S.settings;
    const notifOk = 'Notification' in window;
    const perm = notifOk ? Notification.permission : 'unsupported';
    return `${header('Ajustes', '', { back: true })}
    <div class="content">
      <form class="card form" data-f="perfilEdit"><h3>Perfil</h3>
        <label class="f">Nombre<input type="text" name="name" value="${esc(S.profile.name)}" maxlength="40" required></label>
        <label class="f">Correo <span class="hint">(opcional)</span><input type="email" name="email" value="${esc(S.profile.email || '')}" maxlength="80"></label>
        <button class="btn">Guardar perfil</button></form>
      <form class="card form" data-f="plan"><h3>Periodo de planificación</h3>
        <div class="grid2"><label class="f">Mes de inicio<input type="month" name="start" value="${S.plan.start}" required></label>
        <label class="f">Duración<select name="months">${[1, 2, 3].map((n) => `<option value="${n}" ${S.plan.months == n ? 'selected' : ''}>${n} ${n === 1 ? 'mes' : 'meses'}</option>`).join('')}</select></label></div>
        <b class="small">Horas libres por día</b>
        <div class="grid3" style="grid-template-columns:repeat(4,1fr)">${DIAS.map((d, i) => `<label class="f small">${d.slice(0, 3)}<input type="number" name="h${i}" min="0" max="16" step="0.5" value="${st.hours[i]}"></label>`).join('')}</div>
        <button class="btn">Guardar plan</button></form>
      <form class="card form" data-f="notif"><h3>Recordatorios</h3>
        <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" name="on" ${st.notif ? 'checked' : ''} style="width:22px;height:22px"> Activar recordatorios de tareas con hora</label>
        <label class="f">Avisarme antes<select name="lead">${[0, 5, 10, 15, 30, 60].map((m) => `<option value="${m}" ${st.lead == m ? 'selected' : ''}>${m ? m + ' minutos antes' : 'A la hora de inicio'}</option>`).join('')}</select></label>
        <p class="small muted">${!notifOk ? 'Este navegador no admite notificaciones; verás los avisos dentro de la app.' : perm === 'denied' ? 'Las notificaciones están bloqueadas en el navegador. Actívalas en los permisos del sitio.' : 'Los avisos funcionan mientras IMPULSO está abierta o en segundo plano. Para recibirlos siempre, usa “Agregar a mi calendario” en cada tarea.'}</p>
        <button class="btn">Guardar recordatorios</button></form>
      <form class="card form" data-f="ia"><h3>Asistente de IA</h3>
        <p class="small muted">Dirección del servicio que conecta IMPULSO con la IA (la entrega el equipo de IMPULSO).</p>
        <label class="f">Dirección del servicio<input type="url" name="endpoint" value="${esc(S.settings.aiEndpoint || AI_ENDPOINT_DEFAULT)}" placeholder="https://impulso-ia.tu-cuenta.workers.dev"></label>
        <label style="display:flex;gap:10px;align-items:center" class="small"><input type="checkbox" name="consent" ${S.settings.aiConsent ? 'checked' : ''} style="width:20px;height:20px"> Acepto enviar títulos y duraciones de mis tareas para recibir propuestas</label>
        <div class="btn-row"><button class="btn">Guardar</button><button type="button" class="btn ghost" data-a="probarIA">Probar conexión</button></div>
        <p class="small" id="ia-test"></p></form>
      <section class="card form"><h3>Tus datos</h3>
        <p class="small muted">Todo se guarda solo en este dispositivo. Exporta una copia para pasarla a otro celular.</p>
        <div class="btn-row"><button class="btn ghost" data-a="exportar">Exportar copia</button><label class="btn ghost" style="cursor:pointer">Importar copia<input type="file" accept="application/json" data-ch="importar" class="sr-only"></label>
        <button class="btn ghost" data-a="exportarIcsSemana">Semana al calendario (.ics)</button></div>
        <div class="btn-row"><button class="btn ghost" data-a="demo">Cargar datos de ejemplo</button></div></section>
      <section class="card form reset-card"><h3>Empezar de cero</h3>
        <p class="small muted">Elimina tu perfil, áreas, metas, tareas, historial, compromisos y conversaciones con el asistente, y vuelve a la configuración inicial. Si quieres conservar algo, primero usa “Exportar copia”.</p>
        <button class="btn danger" data-a="borrarTodo">Eliminar todo y empezar de cero</button></section>
      <p class="small muted" style="text-align:center">IMPULSO ${APP_VERSION}</p>
    </div>`;
  }

  function vAcerca() {
    return `${header('Acerca de IMPULSO', '', { back: true })}
    <div class="content">
      <section class="card about">
        <img src="icons/icon-192.png" alt="Ícono de IMPULSO" width="72" height="72">
        <h2>IMPULSO</h2>
        <p class="lema-app">Organiza lo que importa. Cumple lo que te propones.</p>
        <p class="small">Sistema de organización personal y entrenamiento de la autodisciplina. Versión 2.0.1 · La Paz, Bolivia.</p>
        <p class="small muted">Basado en investigación psicológica sobre autodisciplina y procrastinación (Tracy, 2011; Steel, 2007; Sirois y Pychyl, 2013; Gollwitzer, 1999; Wood y Neal, 2007; Cialdini, 2001).</p>
        <p class="small muted">© 2026 IMPULSO. Todos los derechos reservados.</p>
      </section>
      <section class="card"><h3>Cómo te ayuda</h3>
        <ul class="small" style="padding-left:18px;margin:0">
          <li><b>Metas → tareas concretas:</b> planificar con fecha y hora reduce la distancia entre intención y acción (Gollwitzer, 1999).</li>
          <li><b>Botón “Empezar”:</b> nombrar la emoción y comprometerse con 5 minutos ayuda cuando la tarea incomoda (Sirois y Pychyl, 2013).</li>
          <li><b>Calendario y repetición:</b> hacer las tareas en horarios estables favorece el hábito (Wood y Neal, 2007).</li>
          <li><b>Indicadores y revisión dominical:</b> ver el progreso real y reorganizar evita abandonar el plan (Tracy, 2011).</li>
          <li><b>Asistente y Dividir con IA:</b> conversa para organizarte y divide tareas grandes en pasos pequeños; cada cambio necesita tu confirmación (Gollwitzer, 1999).</li>
          <li><b>Organizar con IA:</b> la IA propone en qué día y hora hacer cada tarea; nada cambia sin tu confirmación.</li>
          <li><b>Uso de aplicaciones:</b> hace visible la recompensa inmediata que compite con las metas (Steel, 2007).</li>
        </ul></section>
      <p class="small muted" style="text-align:center">Versión ${APP_VERSION}. Los indicadores no constituyen una evaluación psicológica.</p>
    </div>`;
  }

  /* ───────────────────────── Formularios en modal ───────────────────────── */
  function taskForm(t) {
    const isNew = !t.id;
    const areas = activeAreas();
    const goals = S.goals.filter((g) => g.areaId === t.areaId);
    return `<form class="form" data-f="tarea">
      <input type="hidden" name="id" value="${t.id || ''}"><input type="hidden" name="force" value="0">
      <label class="f">¿Qué vas a hacer?<input type="text" name="title" value="${esc(t.title || '')}" required maxlength="80" placeholder="Ej.: Hacer el esquema de la exposición"></label>
      <div class="grid2">
        <label class="f">Área<select name="areaId" required data-ch="formArea">${areas.map((a) => `<option value="${a.id}" ${a.id === t.areaId ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>
        <label class="f">Meta<select name="goalId" id="f-goal"><option value="">Sin meta</option>${goals.map((g) => `<option value="${g.id}" ${g.id === t.goalId ? 'selected' : ''}>${esc(g.title)}</option>`).join('')}</select></label>
      </div>
      <div class="grid2">
        <label class="f">Fecha<input type="date" name="date" value="${t.date || ''}"></label>
        <label class="f">Hora de inicio <span class="hint">(opcional)</span><input type="time" name="start" value="${t.start || ''}"></label>
      </div>
      <div class="grid2">
        <label class="f">Duración estimada<select name="est">${DURACIONES.map((m) => `<option value="${m}" ${Number(t.est || 30) === m ? 'selected' : ''}>${fmtDur(m)}</option>`).join('')}</select></label>
        <label class="f">Fecha límite <span class="hint">(opcional)</span><input type="date" name="due" value="${t.due || ''}"></label>
      </div>
      <div class="f"><b class="small">Prioridad</b><div class="seg" role="radiogroup" aria-label="Prioridad">${Object.entries(PRIOR).reverse().map(([k, p]) => `<button type="button" role="radio" aria-checked="${(t.priority || 'media') === k}" class="${(t.priority || 'media') === k ? 'on' : ''}" data-a="setPrior" data-p="${k}">${p.l}</button>`).join('')}</div><input type="hidden" name="priority" value="${t.priority || 'media'}"></div>
      <label style="display:flex;gap:10px;align-items:center" class="small"><input type="checkbox" name="reminder" ${t.reminder !== false ? 'checked' : ''} style="width:20px;height:20px"> Recordarme esta tarea</label>
      ${isNew ? '' : `<div class="grid2">
        <label class="f">Estado<select name="status">${Object.entries(ESTADOS).map(([k, l]) => `<option value="${k}" ${t.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="f">Duración real (min) <span class="hint">(opcional)</span><input type="number" name="real" min="1" max="1440" value="${t.real || ''}"></label></div>
        <label class="f">Nota de avance <span class="hint">(opcional)</span><input type="text" name="progressNote" value="${esc(t.progressNote || '')}" maxlength="120"></label>`}
      <label class="f">Notas <span class="hint">(opcional)</span><textarea name="notes" maxlength="500">${esc(t.notes || '')}</textarea></label>
      <div id="f-warn"></div>
      <div class="btn-row"><button class="btn dark" type="submit" id="f-save">${isNew ? 'Guardar tarea' : 'Guardar cambios'}</button>
        ${isNew ? '' : `<button type="button" class="btn ghost" data-a="ics" data-id="${t.id}">Agregar a mi calendario</button>
        ${t.date && isOpen(t) ? `<button type="button" class="btn ghost" data-a="manana" data-id="${t.id}">Pasar a mañana</button>` : ''}
        ${isOpen(t) ? `<button type="button" class="btn ghost" data-a="dividirIA" data-id="${t.id}">✦ Dividir con IA</button>` : ''}
        <button type="button" class="btn danger" data-a="delTask" data-id="${t.id}">Eliminar</button>`}</div>
    </form>`;
  }

  function goalForm(g) {
    return `<form class="form" data-f="meta"><input type="hidden" name="id" value="${g.id || ''}"><input type="hidden" name="areaId" value="${g.areaId}">
      <p class="small muted">Una meta es el resultado que quieres lograr en este periodo. Después la divides en tareas.</p>
      <label class="f">Meta<input type="text" name="title" value="${esc(g.title || '')}" required maxlength="80" placeholder="Ej.: Aprobar el parcial de Estadística"></label>
      <label class="f">¿Para cuándo? <span class="hint">(opcional)</span><input type="date" name="due" value="${g.due || ''}"></label>
      ${g.id ? `<label style="display:flex;gap:10px;align-items:center" class="small"><input type="checkbox" name="done" ${g.done ? 'checked' : ''} style="width:20px;height:20px"> Marcar la meta como alcanzada</label>` : ''}
      <label class="f">Notas <span class="hint">(opcional)</span><textarea name="notes" maxlength="400">${esc(g.notes || '')}</textarea></label>
      <div class="btn-row"><button class="btn dark">${g.id ? 'Guardar' : 'Crear meta'}</button>${g.id ? `<button type="button" class="btn danger" data-a="delGoal" data-id="${g.id}">Eliminar meta</button>` : ''}</div></form>`;
  }

  function areaForm(a) {
    return `<form class="form" data-f="areaEdit"><input type="hidden" name="id" value="${a.id}"><input type="hidden" name="color" value="${a.color}">
      <label class="f">Nombre<input type="text" name="name" value="${esc(a.name)}" required maxlength="40"></label>
      <div class="f"><b class="small">Color</b><div class="colors">${AREA_COLORS.map((c) => `<button type="button" class="${c === a.color ? 'on' : ''}" style="background:${c}" data-a="pickColor" data-c="${c}" aria-label="Color ${c}"></button>`).join('')}</div></div>
      <div class="btn-row"><button class="btn dark">Guardar</button><button type="button" class="btn ghost" data-a="archivar" data-id="${a.id}">Archivar área</button></div></form>`;
  }

  /* Empezar: emoción + arranque mínimo + temporizador */
  let timer = null;
  function startFlow(t) {
    openModal('Antes de empezar', `<p><b>${esc(t.title)}</b></p><p class="small muted">¿Cómo te sientes con esta tarea ahora?</p>
      <div class="moods">${MOODS.map((m) => `<button data-a="mood" data-id="${t.id}" data-m="${m.k}"><span>${m.e}</span>${m.l}</button>`).join('')}</div>
      <p class="small muted" style="margin-top:10px">Ponerle nombre a la emoción ayuda a no evitar la tarea.</p>`, { onClose: stopTimer, noFocus: true });
  }

  function afterMood(t, mood) {
    S.moods.push({ id: uid(), taskId: t.id, mood, date: today(), at: Date.now() });
    save();
    if (MOODS_EVITACION.includes(mood)) {
      const tip = ARRANQUES[(t.title.length + S.moods.length) % ARRANQUES.length];
      setModalBody(`<p>Cuando una tarea incomoda, lo natural es querer evitarla. No necesitas tener ganas para empezar.</p>
        <div class="banner info"><div><b>Solo 5 minutos</b><div class="small">${tip}</div></div></div>
        <p class="small muted">Deja el celular lejos o en “No molestar”. Si al terminar quieres seguir, sigue.</p>
        <div class="btn-row"><button class="btn dark" data-a="timer" data-id="${t.id}" data-min="5">Empezar 5 minutos</button><button class="btn ghost" data-a="closeModal">Ahora no</button></div>
        ${aiEndpoint() && (mood === 'abrumado' || Number(t.est) >= 45) ? `<p class="small muted" style="margin-top:12px">¿Se siente demasiado grande?</p><button class="btn ghost" data-a="dividirIA" data-id="${t.id}">✦ Dividirla en pasos con IA</button>` : ''}`);
    } else {
      const est = Math.min(Number(t.est) || 25, 25);
      setModalBody(`<p>Bien. Elige un bloque de enfoque:</p>
        <div class="chips">${[...new Set([5, 15, est, 25])].sort((a, b) => a - b).map((m) => `<button class="chip" data-a="timer" data-id="${t.id}" data-min="${m}">${m} minutos</button>`).join('')}</div>
        <p class="small muted" style="margin-top:10px">Una sola tarea a la vez. Deja el celular en “No molestar”.</p>`);
    }
  }

  function runTimer(t, minutes) {
    stopTimer();
    const startAt = Date.now();
    let total = minutes * 60;
    let paused = false, pausedAt = 0, pausedMs = 0;
    timer = { id: t.id, startAt, get elapsed() { return Math.round(((paused ? pausedAt : Date.now()) - startAt - pausedMs) / 1000); } };
    setModalBody(`<div class="timer"><p><b>${esc(t.title)}</b></p><div class="clock" id="clock">${pad(minutes)}:00</div>
      <div class="bar" style="width:100%"><span id="clock-bar" style="width:0%"></span></div>
      <div class="btn-row" style="justify-content:center"><button class="btn ghost" id="pause-btn" data-a="pause">Pausar</button><button class="btn verde" data-a="timerDone" data-id="${t.id}">Terminé la tarea</button></div>
      <button class="link" data-a="timerPartial" data-id="${t.id}">Avancé una parte</button>
      <p class="small muted" id="clock-msg">Concéntrate solo en esto.</p></div>`);
    timer.pause = () => {
      if (!paused) { paused = true; pausedAt = Date.now(); $('#pause-btn').textContent = 'Seguir'; }
      else { paused = false; pausedMs += Date.now() - pausedAt; $('#pause-btn').textContent = 'Pausar'; }
    };
    timer.addFive = () => { total += 300; const m = $('#clock-msg'); if (m) m.textContent = 'Cinco minutos más.'; };
    timer.iv = setInterval(() => {
      if (paused) return;
      const left = total - timer.elapsed;
      const c = $('#clock');
      if (!c) { stopTimer(); return; }
      const l = Math.max(0, left);
      c.textContent = `${pad(Math.floor(l / 60))}:${pad(l % 60)}`;
      $('#clock-bar').style.width = `${Math.min(100, (timer.elapsed / total) * 100)}%`;
      if (left <= 0 && !timer.rang) {
        timer.rang = true;
        try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { /* sin vibración */ }
        const m = $('#clock-msg');
        if (m) m.innerHTML = '¡Tiempo cumplido! Ya empezaste, que era lo más difícil. <button class="link" data-a="plus5">Seguir 5 minutos más</button>';
        notify('Bloque de enfoque terminado', t.title, `#hoy`);
      }
      if (left <= 0 && timer.rang && left > -1) { /* espera la decisión del usuario */ }
    }, 250);
  }
  function stopTimer() { if (timer && timer.iv) clearInterval(timer.iv); timer = null; }

  /* ───────────────────────── Instalar la app ───────────────────────── */
  let installEvt = null;
  const isStandalone = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (S.profile) render(); });
  window.addEventListener('appinstalled', () => { installEvt = null; S.settings.installed = true; save(); toast('¡IMPULSO quedó instalada! Búscala en tu pantalla de inicio.', 'ok'); render(); });
  function installBanner() {
    if (isStandalone() || S.settings.installed || S.settings.hideInstall) return '';
    return `<div class="banner info"><div><b>Instala IMPULSO en tu celular</b><div class="small">Con su propio ícono y funciona sin internet.</div></div><div class="btn-row" style="flex-wrap:nowrap"><button class="btn small dark" data-a="instalar">Instalar</button><button class="x" data-a="ocultarInstalar" aria-label="Ocultar aviso de instalación" style="width:32px;height:32px;font-size:16px">×</button></div></div>`;
  }
  async function doInstall() {
    if (installEvt) {
      installEvt.prompt();
      try { const r = await installEvt.userChoice; if (r && r.outcome === 'accepted') { S.settings.installed = true; save(); } } catch (e) { /* sin respuesta */ }
      installEvt = null; render(); return;
    }
    const ios = isIOS();
    openModal('Instalar IMPULSO', ios
      ? `<p>En iPhone se instala desde <b>Safari</b> en dos pasos:</p>
         <ol style="padding-left:20px;display:grid;gap:10px"><li>Toca el botón <b>Compartir</b> <span aria-hidden="true" style="display:inline-grid;place-items:center;width:28px;height:28px;border:1.5px solid var(--borde);border-radius:8px;vertical-align:middle">⬆︎</span> en la barra de Safari.</li>
         <li>Desliza y toca <b>Agregar a pantalla de inicio</b> → <b>Agregar</b>.</li></ol>
         <p class="small muted">Si abriste IMPULSO desde otra app (WhatsApp, Instagram), primero ábrela en Safari.</p>`
      : `<p>Tu navegador todavía no ofreció la instalación directa. Puedes hacerlo así:</p>
         <ol style="padding-left:20px;display:grid;gap:10px"><li>Abre el menú <b>⋮</b> del navegador (arriba a la derecha).</li><li>Toca <b>Instalar aplicación</b> o <b>Agregar a pantalla principal</b>.</li></ol>
         <p class="small muted">Funciona en Chrome, Edge y Samsung Internet. Si abriste IMPULSO desde WhatsApp, ábrela primero en Chrome.</p>`);
  }

  /* ───────────────────────── Recordatorios ───────────────────────── */
  async function notify(title, body, url) {
    if (!S.settings.notif || !('Notification' in window) || Notification.permission !== 'granted') { toast(`${title}: ${body}`); return; }
    try {
      const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
      if (reg) reg.showNotification(title, { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url } });
      else new Notification(title, { body, icon: 'icons/icon-192.png' });
    } catch (e) { toast(`${title}: ${body}`); }
  }

  function checkReminders() {
    if (!S.profile) return;
    const t = today();
    if (S.settings.notif && S.settings.lastDaily !== t) {
      const n = tasksOn(t).filter(isOpen).length;
      S.settings.lastDaily = t; save();
      const cmp = compromisoDe(weekStart(t));
      const extra = cmp ? ` Tu compromiso: ${cmp.umbral} % de tus tareas (vas ${compromisoEstado(cmp).pctAct} %).` : '';
      if (n || cmp) notify('IMPULSO · Tu día', `Hoy tienes ${n} ${n === 1 ? 'tarea programada' : 'tareas programadas'}.${extra}`, '#hoy');
    }
    const now = nowHM();
    tasksOn(t).forEach((x) => {
      if (!isOpen(x) || !x.start || x.reminder === false) return;
      const key = `${x.id}@${t}@${x.start}`;
      if (S.notified[key]) return;
      const st = toMin(x.start);
      if (now >= st - Number(S.settings.lead) && now <= st + (Number(x.est) || 30)) {
        S.notified[key] = 1; save();
        const a = areaById(x.areaId);
        notify(x.title, `${a ? a.name + ' · ' : ''}${x.start}${x.est ? ' · ' + fmtDur(x.est) : ''}`, `#tarea-${x.id}`);
      }
    });
  }

  function icsFor(tasks) {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//IMPULSO//2.0.1//ES', 'CALSCALE:GREGORIAN'];
    const icsEsc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
    tasks.forEach((t) => {
      if (!t.date) return;
      const a = areaById(t.areaId);
      const d = t.date.replace(/-/g, '');
      lines.push('BEGIN:VEVENT', `UID:${t.id}@impulso`, `DTSTAMP:${stamp}`);
      if (t.start) {
        const s = toMin(t.start), e = s + (Number(t.est) || 30);
        const hm = (m) => `${pad(Math.floor(m / 60) % 24)}${pad(m % 60)}00`;
        lines.push(`DTSTART:${d}T${hm(s)}`, `DTEND:${e >= 1440 ? d + 'T235900' : d + 'T' + hm(e)}`);
      } else {
        lines.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${addDays(t.date, 1).replace(/-/g, '')}`);
      }
      lines.push(`SUMMARY:${icsEsc(t.title)}`, `DESCRIPTION:${icsEsc((a ? 'Área: ' + a.name + '. ' : '') + (t.notes || ''))}`,
        'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(t.title)}`, `TRIGGER:-PT${Number(S.settings.lead) || 0}M`, 'END:VALARM', 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  /* ───────────────────────── Datos de ejemplo ───────────────────────── */
  function loadDemo() {
    const t = today();
    const ws = weekStart(t);
    const keepProfile = S.profile || { name: 'Valeria', email: '', createdAt: Date.now() };
    S = defaultState();
    S.profile = keepProfile;
    S.plan = { start: monthOf(addDays(ws, -35)), months: 3 };
    S.settings.hours = [4, 4, 4, 4, 4, 3, 2];
    const mk = (name, color) => { const a = { id: uid(), name, color, archived: false }; S.areas.push(a); return a; };
    const U = mk('Universidad', '#7A4BC2'), T = mk('Trabajo', '#FF9338'), C = mk('Casa', '#E8B500'), F = mk('Familia', '#5E9753'), H = mk('Salud y actividad física', '#E0457F');
    const goal = (a, title, due) => { const g = { id: uid(), areaId: a.id, title, due: due || null, done: false, notes: '' }; S.goals.push(g); return g; };
    const gExpo = goal(U, 'Preparar la exposición de Psicología Social', addDays(ws, 4));
    const gEst = goal(U, 'Aprobar el parcial de Estadística', addDays(ws, 10));
    const gInf = goal(T, 'Entregar el informe mensual', addDays(ws, 5));
    const gMed = goal(F, 'Llevar a mamá a su control médico', addDays(ws, 3));
    const gRun = goal(H, 'Caminar 30 minutos tres veces por semana');
    let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const task = (o) => {
      const x = Object.assign({ id: uid(), goalId: null, start: null, est: 30, priority: 'media', status: 'pendiente', notes: '', reminder: true, resched: 0, due: null, real: null, completedOn: null }, o);
      if (x.status === 'completada') { x.completedOn = x.completedOn || x.date; x.real = x.real || Math.round(x.est * (0.8 + rnd() * 0.6)); }
      S.tasks.push(x); return x;
    };
    // Semanas anteriores: el cumplimiento mejora poco a poco
    const rates = [0.5, 0.55, 0.62, 0.7, 0.78];
    rates.forEach((r, wi) => {
      const w = addDays(ws, -7 * (5 - wi));
      const plan = [[U, 'Leer el capítulo asignado', 45], [U, 'Repasar apuntes', 30], [T, 'Responder correos pendientes', 25], [C, 'Limpiar el cuarto', 30], [F, 'Hacer compras de la semana', 60], [H, 'Caminar 30 minutos', 30], [U, 'Avanzar el trabajo grupal', 60], [C, 'Lavar ropa', 45], [H, 'Caminar 30 minutos', 30], [T, 'Ordenar archivos del trabajo', 30]];
      plan.forEach(([a, title, est], i) => {
        const d = addDays(w, i % 7);
        const ok = rnd() < r;
        if (!ok && wi < 4) { S.misses.push({ id: uid(), date: d, areaId: a.id, taskId: null }); return; }
        task({ areaId: a.id, title, est, date: d, priority: i % 3 === 0 ? 'alta' : 'media', status: ok ? 'completada' : (rnd() < 0.3 ? 'cancelada' : 'pendiente'), goalId: a === H ? gRun.id : null });
      });
    });
    // Tareas antiguas pendientes que sí deben revisarse: se marcan como completadas o canceladas para no saturar
    // Semana actual
    const day = (i) => addDays(ws, i);
    const cur = [
      { areaId: U.id, goalId: gExpo.id, title: 'Buscar bibliografía para la exposición', date: day(0), start: '18:00', est: 45, priority: 'alta' },
      { areaId: U.id, goalId: gExpo.id, title: 'Elaborar el esquema', date: day(1), start: '19:00', est: 30, priority: 'alta' },
      { areaId: U.id, goalId: gExpo.id, title: 'Preparar diapositivas', date: day(2), start: '19:00', est: 90, priority: 'alta' },
      { areaId: U.id, goalId: gExpo.id, title: 'Practicar la presentación', date: day(3), start: '20:00', est: 25, priority: 'media' },
      { areaId: U.id, goalId: gEst.id, title: 'Resolver la guía de ejercicios 1', date: day(2), start: '16:00', est: 60, priority: 'media' },
      { areaId: U.id, goalId: gEst.id, title: 'Ver el video de probabilidad', date: day(4), est: 25, priority: 'baja' },
      { areaId: T.id, goalId: gInf.id, title: 'Reunir datos del informe', date: day(1), start: '09:00', est: 60, priority: 'alta' },
      { areaId: T.id, goalId: gInf.id, title: 'Redactar el informe mensual', date: day(3), start: '10:00', est: 90, priority: 'alta' },
      { areaId: C.id, title: 'Pagar servicios (luz y agua)', date: day(0), est: 15, priority: 'alta' },
      { areaId: C.id, title: 'Cocinar para la semana', date: day(5), start: '11:00', est: 90, priority: 'media' },
      { areaId: F.id, goalId: gMed.id, title: 'Solicitar la cita médica', date: day(0), est: 10, priority: 'alta' },
      { areaId: F.id, goalId: gMed.id, title: 'Acompañar a mamá al médico', date: day(3), start: '15:00', est: 120, priority: 'alta' },
      { areaId: H.id, goalId: gRun.id, title: 'Caminar 30 minutos', date: day(1), start: '07:00', est: 30, priority: 'media' },
      { areaId: H.id, goalId: gRun.id, title: 'Caminar 30 minutos', date: day(3), start: '07:00', est: 30, priority: 'media' },
      { areaId: H.id, goalId: gRun.id, title: 'Caminar 30 minutos', date: day(5), start: '08:00', est: 30, priority: 'media' }
    ];
    cur.forEach((o, i) => {
      const past = o.date < t;
      const st = past ? ([1, 8].includes(i) ? 'pendiente' : 'completada') : 'pendiente';
      task(Object.assign({}, o, { status: st }));
    });
    task({ areaId: U.id, goalId: gEst.id, title: 'Hacer un resumen del tema 3', date: null, est: 45, priority: 'media' });
    // Uso de aplicaciones (registrado a mano desde Bienestar digital)
    [[ws, [['TikTok', 'Redes sociales', 410], ['WhatsApp', 'Comunicación', 320], ['Facebook', 'Redes sociales', 150], ['YouTube', 'Entretenimiento', 200], ['Word', 'Estudio y productividad', 180]]],
     [addDays(ws, -7), [['TikTok', 'Redes sociales', 520], ['WhatsApp', 'Comunicación', 300], ['Facebook', 'Redes sociales', 190], ['YouTube', 'Entretenimiento', 240], ['Word', 'Estudio y productividad', 120]]]]
      .forEach(([w, list]) => list.forEach(([app, category, minutes]) => S.usage.push({ id: uid(), week: w, app, category, minutes })));
    S.moods.push({ id: uid(), taskId: S.tasks[S.tasks.length - 3].id, mood: 'ansioso', date: day(0), at: Date.now() }, { id: uid(), taskId: S.tasks[S.tasks.length - 4].id, mood: 'aburrido', date: day(1), at: Date.now() });
    save();
  }

  /* ───────────────────────── Acciones ───────────────────────── */
  const A = {
    instalar() { doInstall(); },
    ocultarInstalar() { S.settings.hideInstall = true; save(); render(); },
    askYes() { const fn = askFn; askFn = null; closeModal(); if (fn) fn(); },
    backdrop(el, e) { if (e.target === el) closeModal(); },
    closeModal() { closeModal(); },
    back() { if (history.length > 1) history.back(); else location.hash = '#hoy'; },
    go(el) { location.hash = el.dataset.to; },
    sugArea(el) {
      const name = el.dataset.name;
      const ex = S.areas.find((a) => !a.archived && a.name.toLowerCase() === name.toLowerCase());
      if (ex) S.areas = S.areas.filter((a) => a !== ex);
      else {
        if (activeAreas().length >= MAX_AREAS) { toast(`Puedes tener hasta ${MAX_AREAS} áreas activas.`); return; }
        S.areas.push({ id: uid(), name, color: AREA_COLORS[S.areas.length % AREA_COLORS.length], archived: false });
      }
      save(); render();
    },
    quitarArea(el) {
      const id = el.dataset.id;
      const quitar = () => {
        S.areas = S.areas.filter((a) => a.id !== id); S.goals = S.goals.filter((g) => g.areaId !== id); S.tasks = S.tasks.filter((t) => t.areaId !== id);
        save(); render();
      };
      if (S.tasks.some((t) => t.areaId === id)) ask('Esta área tiene tareas. Si la quitas, se eliminarán sus metas y tareas.', 'Quitar área', quitar, true);
      else quitar();
    },
    setMonths(el) { S.plan.months = Number(el.dataset.n); save(); render(); },
    demo() {
      const cargar = () => { loadDemo(); closeModal(); location.hash = '#hoy'; render(); toast('Datos de ejemplo cargados.'); };
      if (S.tasks.length) ask('Se reemplazarán tus áreas, metas y tareas por datos de ejemplo.', 'Cargar ejemplo', cargar);
      else cargar();
    },
    newTask(el) {
      const areaId = el.dataset.area || (activeAreas()[0] || {}).id;
      if (!areaId) { toast('Primero crea un área.'); location.hash = '#areas'; return; }
      openModal('Nueva tarea', taskForm({ areaId, goalId: el.dataset.goal || null, date: el.dataset.date || (el.dataset.goal || el.dataset.area ? '' : today()), priority: 'media', est: 30 }));
    },
    editTask(el) { const t = taskById(el.dataset.id); if (t) openModal('Tarea', taskForm(t)); },
    setPrior(el) {
      const f = el.closest('form');
      f.querySelectorAll('[data-a=setPrior]').forEach((b) => { b.classList.toggle('on', b === el); b.setAttribute('aria-checked', b === el); });
      f.priority.value = el.dataset.p;
    },
    toggle(el) {
      const t = taskById(el.dataset.id);
      if (!t) return;
      if (isDone(t)) { t.status = 'pendiente'; t.completedOn = null; save(); render(); return; }
      t.status = 'completada'; t.completedOn = today(); t.completedAt = Date.now();
      save(); render();
      const li = document.getElementById('t-' + t.id);
      if (li) li.classList.add('just-done');
      const s = weekStats(weekStart(today()));
      const g = t.goalId && goalById(t.goalId);
      toast(g && goalAchieved(g) ? `¡Meta alcanzada: ${g.title}!` : `Tarea completada. Semana: ${s.done} de ${s.total} (${s.pct} %).`, 'ok');
    },
    delTask(el) {
      const id = el.dataset.id;
      ask('¿Eliminar esta tarea? No se puede deshacer.', 'Eliminar', () => { S.tasks = S.tasks.filter((t) => t.id !== id); save(); render(); }, true);
    },
    manana(el) {
      const t = taskById(el.dataset.id);
      recordMove(t);
      t.date = addDays(t.date < today() ? today() : t.date, 1); t.resched = (t.resched || 0) + 1;
      save(); closeModal(); render(); toast(`Reprogramada para el ${fmtLong(t.date)}.`);
    },
    ics(el) { const t = taskById(el.dataset.id); if (!t.date) { toast('Asigna una fecha a la tarea primero.'); return; } download(`impulso-${t.title.slice(0, 30).replace(/[^\wáéíóúñ ]/gi, '').trim().replace(/\s+/g, '-') || 'tarea'}.ics`, icsFor([t]), 'text/calendar'); },
    exportarIcsSemana() {
      const ws = weekStart(today());
      const ts = S.tasks.filter((t) => isOpen(t) && t.date >= ws && t.date <= addDays(ws, 6));
      if (!ts.length) { toast('No hay tareas pendientes esta semana.'); return; }
      download(`impulso-semana-${ws}.ics`, icsFor(ts), 'text/calendar');
    },
    newGoal(el) { openModal('Nueva meta', goalForm({ areaId: el.dataset.area })); },
    editGoal(el) { const g = goalById(el.dataset.id); if (g) openModal('Editar meta', goalForm(g)); },
    delGoal(el) {
      const id = el.dataset.id;
      ask('¿Eliminar la meta? Sus tareas quedarán como tareas sin meta.', 'Eliminar meta', () => {
        S.goals = S.goals.filter((g) => g.id !== id);
        S.tasks.forEach((t) => { if (t.goalId === id) t.goalId = null; });
        save(); render();
      }, true);
    },
    editArea(el) { const a = areaById(el.dataset.id); openModal('Editar área', areaForm(a)); },
    pickColor(el) {
      const f = el.closest('form');
      f.querySelectorAll('[data-a=pickColor]').forEach((b) => b.classList.toggle('on', b === el));
      f.color.value = el.dataset.c;
    },
    archivar(el) {
      const id = el.dataset.id;
      ask('¿Archivar esta área? Sus tareas se conservan, pero dejará de mostrarse.', 'Archivar', () => { areaById(id).archived = true; save(); location.hash = '#areas'; });
    },
    desarchivar(el) {
      if (activeAreas().length >= MAX_AREAS) { toast(`Ya tienes ${MAX_AREAS} áreas activas.`); return; }
      areaById(el.dataset.id).archived = false; save(); render();
    },
    start(el) { const t = taskById(el.dataset.id); if (t) startFlow(t); },
    mood(el) { afterMood(taskById(el.dataset.id), el.dataset.m); },
    timer(el) { runTimer(taskById(el.dataset.id), Number(el.dataset.min)); },
    pause() { if (timer) timer.pause(); },
    plus5() { if (timer) { timer.rang = false; timer.addFive(); } },
    timerDone(el) {
      const t = taskById(el.dataset.id);
      const mins = timer ? Math.max(1, Math.round(timer.elapsed / 60)) : null;
      t.status = 'completada'; t.completedOn = today(); t.completedAt = Date.now();
      if (mins) t.real = (Number(t.real) || 0) + mins;
      save(); closeModal(); render();
      toast(`¡Tarea completada en ${fmtDur(mins || 0)}!`, 'ok');
    },
    timerPartial(el) {
      const t = taskById(el.dataset.id);
      const mins = timer ? Math.max(1, Math.round(timer.elapsed / 60)) : 0;
      stopTimer();
      setModalBody(`<form class="form" data-f="parcial"><input type="hidden" name="id" value="${t.id}"><input type="hidden" name="mins" value="${mins}">
        <p>Avanzaste ${fmtDur(mins)}. Eso cuenta.</p>
        <label class="f">¿Qué lograste? <span class="hint">(opcional)</span><input type="text" name="note" maxlength="120" placeholder="Ej.: terminé la introducción"></label>
        <button class="btn dark">Guardar avance</button></form>`);
    },
    progMode(el) { progMode = el.dataset.m; render(); },
    decide(el) { RD.dec[el.dataset.id] = el.dataset.d; RD.proposal = null; render(); },
    proponer() {
      const { days, pend } = reviewTargets();
      const items = reviewItems(pend);
      if (RD.proposal === null) RD.proposal = {};
      RD.proposal = proposeSchedule(items, days);
      render();
    },
    confirmarRevision() {
      const { ws, pend } = reviewTargets();
      const items = reviewItems(pend);
      let n = 0;
      pend.forEach((t) => {
        const d = RD.dec[t.id];
        if (d === 'reprog') { const nd = RD.proposal && RD.proposal[t.id]; if (nd && nd !== t.date) { recordMove(t); t.date = nd; t.resched = (t.resched || 0) + 1; n++; } }
        if (d === 'sinfecha') { recordMove(t); t.date = null; t.resched = (t.resched || 0) + 1; n++; }
        if (d === 'cancelar') { t.status = 'cancelada'; n++; }
        if (d === 'dividir') {
          const subs = items.filter((it) => it.taskId === t.id && it.sub);
          if (!subs.length) return;
          recordMove(t);
          subs.forEach((it) => S.tasks.push({ id: uid(), areaId: t.areaId, goalId: t.goalId, title: it.title, date: (RD.proposal && RD.proposal[it.key]) || null, start: null, est: it.est, priority: t.priority, status: 'pendiente', notes: `Paso de: ${t.title}`, reminder: true, resched: 0, due: t.due || null, real: null, completedOn: null }));
          t.status = 'cancelada'; t.progressNote = `Dividida en ${subs.length} pasos`; n++;
        }
      });
      const comp = compromisoDe(ws);
      if (comp && today() >= addDays(ws, 6)) comp.resultado = compromisoEstado(comp).ok ? 'cumplido' : 'no cumplido';
      S.reviews.push({ week: ws, at: Date.now() });
      RD = null; save();
      location.hash = '#progreso';
      toast(n ? `Revisión guardada: ${n} ${n === 1 ? 'cambio' : 'cambios'} en tu calendario.` : 'Revisión guardada.', 'ok');
    },
    orgRango(el) { ORG.rango = el.dataset.r; ORG.prop = null; ORG.error = ''; render(); },
    orgFranja(el) { ORG.franja = el.dataset.f; S.settings.franja = ORG.franja; save(); ORG.prop = null; render(); },
    orgReglas() {
      const days = orgDays(ORG.rango);
      ORG.prop = rulesProposal(orgCandidates(days).filter((t) => !ORG.excl[t.id]), days, ORG.franja);
      ORG.fuente = 'reglas'; ORG.resumen = ''; ORG.error = '';
      render();
    },
    orgIA() {
      if (!aiEndpoint()) { ORG.error = 'El asistente de IA todavía no está conectado (falta su dirección en Ajustes). Usa “Proponer sin IA”.'; render(); return; }
      const go = () => { ORG.loading = true; ORG.error = ''; render(); pedirIA(); };
      if (!S.settings.aiConsent) {
        ask('Para proponerte un horario, IMPULSO enviará al servicio de IA los títulos de las tareas seleccionadas, su área, duración, prioridad, fecha límite y tus horas libres. No se envía tu nombre ni tu correo, y el servicio no guarda los datos. ¿Aceptas?', 'Acepto', () => { S.settings.aiConsent = true; save(); go(); });
        return;
      }
      go();
    },
    orgDescartar() { ORG.prop = null; ORG.error = ''; render(); },
    orgAceptar() {
      let n = 0;
      (ORG.prop || []).forEach((p) => {
        const t = taskById(p.id);
        if (!t || !isOpen(t) || !p.date) return;
        if (t.date !== p.date) { recordMove(t); if (t.date) t.resched = (t.resched || 0) + 1; t.date = p.date; }
        t.start = p.start || null;
        n++;
      });
      const first = (ORG.prop || [])[0];
      ORG = null; save();
      location.hash = first ? `#calendario-semana-${first.date}` : '#hoy';
      toast(`Listo: ${n} ${n === 1 ? 'tarea organizada' : 'tareas organizadas'} en tu calendario.`, 'ok');
    },
    dividirIA(el) { const t = taskById(el.dataset.id); if (t) withConsent(() => dividirFlow(t)); },
    chatSugerida(el) { withConsent(() => chatEnviar(el.dataset.q)); },
    chatReintentar() { chatPedir(); },
    chatBorrar() { ask('¿Borrar la conversación con el asistente?', 'Borrar', () => { S.chat = []; CHAT.error = ''; save(); render(); }, true); },
    chatAplicar(el) {
      const a = S.chat[el.dataset.m].acciones[el.dataset.i];
      if (aplicarAccion(a)) { a.estado = 'aplicada'; save(); render(); toast(a.tipo === 'crear_tarea' ? 'Tarea creada en tu calendario.' : 'Tarea movida.', 'ok'); }
      else { a.estado = 'descartada'; save(); render(); toast('No se pudo aplicar: la tarea ya no está pendiente.'); }
    },
    chatDescartar(el) { S.chat[el.dataset.m].acciones[el.dataset.i].estado = 'descartada'; save(); render(); },
    nuevoCompromiso() { openModal('Mi compromiso de la semana', compromisoForm(null)); },
    editCompromiso() { openModal('Mi compromiso de la semana', compromisoForm(compromisoDe(weekStart(today())))); },
    borrarCompromiso() { const ws = weekStart(today()); S.compromisos = (S.compromisos || []).filter((c) => c.week !== ws); save(); closeModal(); render(); },
    compartirCompromiso() {
      const c = compromisoDe(weekStart(today()));
      if (!c) return;
      const texto = `Esta semana me comprometo a cumplir al menos el ${c.umbral} % de mis tareas. Si no lo logro: ${c.consecuencia}. ¿Me ayudas a cumplirlo? (IMPULSO)`;
      const url = 'https://wa.me/?text=' + encodeURIComponent(texto);
      const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    },
    usoWeek(el) { usoWeek = el.dataset.w; render(); },
    usoDel(el) { S.usage = S.usage.filter((u) => u.id !== el.dataset.id); save(); render(); },
    async probarIA() {
      const out = $('#ia-test');
      const ep = ($('form[data-f=ia] input[name=endpoint]') || {}).value || aiEndpoint();
      if (!ep) { out.textContent = 'Escribe primero la dirección del servicio.'; return; }
      out.textContent = 'Probando…';
      try {
        const r = await fetch(ep.trim().replace(/\/+$/, '') + '/', { method: 'GET' });
        const d = await r.json();
        out.textContent = d && d.ok ? `✓ Conectado (${d.modelo || 'IA'}).` : 'El servicio respondió, pero no como se esperaba.';
      } catch (e) { out.textContent = 'No se pudo conectar. Revisa la dirección.'; }
    },
    exportar() { download(`impulso-copia-${today()}.json`, JSON.stringify(S, null, 2), 'application/json'); },
    borrarTodo() {
      ask('¿Eliminar todos tus datos de IMPULSO en este dispositivo y empezar de cero? Se borrarán tu perfil, áreas, metas, tareas e historial. No se puede deshacer.', 'Eliminar todo', () => {
        try { localStorage.removeItem(KEY); } catch (e) { /* sin almacenamiento */ }
        S = defaultState(); save();
        location.hash = '#bienvenida';
        setTimeout(() => location.reload(), 50); // reinicia también los avisos programados
      }, true);
    }
  };

  const F = {
    perfil(f) {
      S.profile = { name: f.name.value.trim(), email: f.email.value.trim(), createdAt: Date.now() };
      save(); location.hash = '#config-areas';
    },
    areaNueva(f) {
      const name = f.name.value.trim();
      if (!name) return;
      if (activeAreas().length >= MAX_AREAS) { toast(`Puedes tener hasta ${MAX_AREAS} áreas activas.`); return; }
      if (activeAreas().some((a) => a.name.toLowerCase() === name.toLowerCase())) { toast('Ya tienes un área con ese nombre.'); return; }
      S.areas.push({ id: uid(), name, color: AREA_COLORS[S.areas.length % AREA_COLORS.length], archived: false });
      save(); render();
    },
    planInicial(f) {
      S.plan.start = f.start.value || monthOf(today());
      S.settings.hours = DIAS.map((_, i) => Math.max(0, Number(f['h' + i].value) || 0));
      save(); location.hash = '#hoy';
      toast('¡Listo! Ahora crea tus metas en cada área.', 'ok');
    },
    plan(f) {
      S.plan.start = f.start.value; S.plan.months = Number(f.months.value);
      S.settings.hours = DIAS.map((_, i) => Math.max(0, Number(f['h' + i].value) || 0));
      save(); toast('Plan guardado.', 'ok'); render();
    },
    compromiso(f) {
      const ws = weekStart(today());
      const prev = compromisoDe(ws);
      const data = { umbral: Number(f.umbral.value), consecuencia: f.consecuencia.value.trim(), testigo: f.testigo.value.trim(), sobre: f.sobre.checked };
      if (!data.consecuencia) return;
      if (prev) Object.assign(prev, data);
      else (S.compromisos = S.compromisos || []).push(Object.assign({ id: uid(), week: ws, createdAt: Date.now(), resultado: null }, data));
      save(); closeModal(); render();
      toast(prev ? 'Compromiso actualizado.' : 'Compromiso registrado. Lo recordaremos cada día.', 'ok');
    },
    chat(f) {
      const q = f.q.value.trim();
      if (!q) return;
      withConsent(() => chatEnviar(q));
    },
    dividir(f) {
      const t = taskById(DIV.taskId);
      const pasos = DIV.pasos.map((p, i) => ({ titulo: (f['t' + i].value || '').trim(), minutos: Number(f['m' + i].value) || 15, on: f['on' + i].checked })).filter((p) => p.on && p.titulo);
      if (!pasos.length) { toast('Elige al menos un paso.'); return; }
      let goalId = t.goalId;
      if (!goalId) { const g = { id: uid(), areaId: t.areaId, title: t.title, due: t.due || null, done: false, notes: 'Creada al dividir una tarea con IA' }; S.goals.push(g); goalId = g.id; }
      const primero = t.date && t.date >= today() ? t.date : today();
      if (isOverdue(t)) recordMove(t);
      pasos.forEach((p, i) => S.tasks.push({ id: uid(), areaId: t.areaId, goalId, title: p.titulo, date: i === 0 ? primero : null, start: i === 0 ? t.start : null, est: p.minutos, due: t.due || null, priority: t.priority, status: 'pendiente', notes: `Paso ${i + 1} de: ${t.title}`, reminder: true, resched: 0, real: null, completedOn: null }));
      t.status = 'cancelada'; t.progressNote = `Dividida en ${pasos.length} pasos`;
      DIV = null; save(); closeModal();
      location.hash = '#area-' + t.areaId;
      render();
      toast(`Se crearon ${pasos.length} pasos. Ubica los demás con “Organizar mi semana”.`, 'ok');
    },
    ia(f) {
      S.settings.aiEndpoint = f.endpoint.value.trim();
      S.settings.aiConsent = f.consent.checked;
      save(); toast('Asistente guardado.', 'ok');
    },
    perfilEdit(f) { S.profile.name = f.name.value.trim(); S.profile.email = f.email.value.trim(); save(); toast('Perfil guardado.', 'ok'); render(); },
    async notif(f) {
      S.settings.lead = Number(f.lead.value);
      S.settings.notif = f.on.checked;
      if (f.on.checked && 'Notification' in window && Notification.permission === 'default') {
        try { await Notification.requestPermission(); } catch (e) { /* sin permiso */ }
      }
      save(); render();
      toast(S.settings.notif ? 'Recordatorios activados.' : 'Recordatorios desactivados.', 'ok');
    },
    tarea(f) {
      const id = f.id.value;
      const prev = id ? taskById(id) : null;
      const data = {
        title: f.title.value.trim(), areaId: f.areaId.value, goalId: f.goalId.value || null,
        date: f.date.value || null, start: f.start.value || null, est: Number(f.est.value) || 30,
        due: f.due.value || null, priority: f.priority.value, reminder: f.reminder.checked, notes: f.notes.value.trim()
      };
      if (prev) {
        data.status = f.status.value;
        data.real = f.real.value ? Number(f.real.value) : null;
        data.progressNote = f.progressNote.value.trim();
      }
      if (!data.title) return;
      // Avisos de sobrecarga y superposición: informan, no impiden
      if (data.date && f.force.value !== '1' && (!prev || prev.date !== data.date || prev.start !== data.start || prev.est !== data.est)) {
        const probe = Object.assign({ id: id || '__nuevo' }, data);
        const ov = overlaps(data.date, probe).filter(([a, b]) => a.id === probe.id || b.id === probe.id);
        const carga = tasksOn(data.date).filter((t) => t.id !== id).reduce((s, t) => s + (Number(t.est) || 0), 0) + data.est;
        const msgs = [];
        if (ov.length) msgs.push(`Se cruza en horario con: ${ov.map(([a, b]) => '“' + esc(a.id === probe.id ? b.title : a.title) + '”').join(', ')}.`);
        if (carga > availMin(data.date)) msgs.push(`Ese día tendrías ${fmtDur(carga)} programados y dijiste tener ${fmtDur(availMin(data.date))} libres.`);
        if (msgs.length) {
          $('#f-warn').innerHTML = `<div class="banner aviso small"><div><b>Antes de guardar</b><div>${msgs.join(' ')}</div><div>Puedes cambiar la fecha u hora, o guardar igual.</div></div></div>`;
          f.force.value = '1';
          $('#f-save').textContent = 'Guardar de todos modos';
          return;
        }
      }
      if (prev) {
        if (prev.date && data.date && prev.date !== data.date && isOpen(prev)) { recordMove(prev); data.resched = (prev.resched || 0) + 1; }
        if (data.status === 'completada' && !isDone(prev)) data.completedOn = today();
        if (data.status !== 'completada') data.completedOn = null;
        Object.assign(prev, data);
      } else {
        S.tasks.push(Object.assign({ id: uid(), status: 'pendiente', resched: 0, real: null, completedOn: null }, data));
      }
      save(); closeModal(); render();
      toast(prev ? 'Cambios guardados.' : 'Tarea creada.', 'ok');
    },
    meta(f) {
      const id = f.id.value;
      const data = { title: f.title.value.trim(), due: f.due.value || null, notes: f.notes.value.trim(), areaId: f.areaId.value };
      if (id) { const g = goalById(id); Object.assign(g, data, { done: f.done ? f.done.checked : g.done }); }
      else S.goals.push(Object.assign({ id: uid(), done: false }, data));
      save(); closeModal(); render();
      if (!id) toast('Meta creada. Ahora divídela en tareas concretas.', 'ok');
    },
    areaEdit(f) {
      const a = areaById(f.id.value);
      a.name = f.name.value.trim() || a.name; a.color = f.color.value;
      save(); closeModal(); render();
    },
    parcial(f) {
      const t = taskById(f.id.value);
      t.status = 'parcial'; t.real = (Number(t.real) || 0) + Number(f.mins.value || 0);
      if (f.note.value.trim()) t.progressNote = f.note.value.trim();
      save(); closeModal(); render(); toast('Avance guardado.', 'ok');
    },
    uso(f) {
      const minutes = (Number(f.h.value) || 0) * 60 + (Number(f.m.value) || 0);
      if (!minutes) { toast('Escribe cuánto tiempo usaste la aplicación.'); return; }
      S.usage.push({ id: uid(), week: usoWeek || weekStart(today()), app: f.app.value.trim(), category: f.category.value, minutes });
      save(); render();
    }
  };

  const CH = {
    formArea(el) {
      const sel = $('#f-goal');
      sel.innerHTML = '<option value="">Sin meta</option>' + S.goals.filter((g) => g.areaId === el.value).map((g) => `<option value="${g.id}">${esc(g.title)}</option>`).join('');
    },
    asignarFecha(el) { const t = taskById(el.dataset.id); if (el.value) { recordMove(t); t.date = el.value; save(); render(); toast(`Asignada al ${fmtLong(t.date)}.`, 'ok'); } },
    pasos(el) { RD.steps[el.dataset.id] = el.value; RD.proposal = null; },
    propDate(el) { if (RD && RD.proposal) RD.proposal[el.dataset.key] = el.value; },
    appSug(el) { const c = APPS_SUG[el.value]; if (c) el.form.category.value = c; },
    orgIncl(el) { ORG.excl[el.dataset.id] = !el.checked; ORG.prop = null; render(); },
    orgDate(el) { const p = ORG.prop.find((x) => x.id === el.dataset.id); if (p) { p.date = el.value; render(); } },
    orgTime(el) { const p = ORG.prop.find((x) => x.id === el.dataset.id); if (p) p.start = el.value; },
    usoCat(el) { const u = S.usage.find((x) => x.id === el.dataset.id); u.category = el.value; save(); render(); },
    importar(el) {
      const file = el.files && el.files[0];
      if (!file) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const data = JSON.parse(r.result);
          if (!data || !Array.isArray(data.tasks) || !Array.isArray(data.areas)) throw new Error('formato');
          ask('Se reemplazarán los datos actuales por los de la copia.', 'Importar', () => {
            try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { memoria = data; }
            S = load(); save(); location.hash = '#hoy'; render(); toast('Copia importada.', 'ok');
          });
        } catch (e) { toast('El archivo no es una copia válida de IMPULSO.'); }
      };
      r.readAsText(file);
    }
  };

  /* ───────────────────────── Enrutador ───────────────────────── */
  function route() {
    // Rutas simples (#hoy, #area-ID, #calendario-semana-2026-12-09) para que funcionen en cualquier visor
    const h = (location.hash || '#hoy').replace(/^#\/?/, '').replace(/\//g, '-');
    const i = h.indexOf('-');
    const name = i < 0 ? h : h.slice(0, i);
    const rest = i < 0 ? '' : h.slice(i + 1);
    if (name === 'calendario') { const j = rest.indexOf('-'); return { name, a: j < 0 ? rest : rest.slice(0, j), b: j < 0 ? '' : rest.slice(j + 1) }; }
    return { name: name || 'hoy', a: rest, b: '' };
  }

  let lastRoute = '';
  function render() {
    const r = route();
    let html, tab = r.name, withNav = true, fab = false;
    if (!S.profile) { html = vBienvenida(); withNav = false; }
    else if (r.name === 'config' && r.a === 'plan') { html = vConfigPlan(); withNav = false; }
    else if (!activeAreas().length || (r.name === 'config' && r.a === 'areas')) { html = vConfigAreas(); withNav = false; }
    else {
      switch (r.name) {
        case 'calendario': html = vCalendario(r.a, r.b); fab = true; break;
        case 'areas': html = vAreas(); break;
        case 'area': html = vArea(r.a); tab = 'areas'; break;
        case 'progreso': html = vProgreso(); break;
        case 'revision': html = vRevision(); tab = 'mas'; break;
        case 'uso': html = vUso(); tab = 'mas'; break;
        case 'ajustes': html = vAjustes(); tab = 'mas'; break;
        case 'acerca': html = vAcerca(); tab = 'mas'; break;
        case 'mas': html = vMas(); break;
        case 'organizar': html = vOrganizar(); tab = 'calendario'; break;
        case 'asistente': html = vAsistente(); break;
        case 'tarea': {
          html = vHoy(); tab = 'hoy'; fab = true;
          const t = taskById(r.a);
          if (t) setTimeout(() => { openModal('Tarea', taskForm(t)); history.replaceState(null, '', '#hoy'); }, 0);
          break;
        }
        default: html = vHoy(); tab = 'hoy'; fab = true;
      }
    }
    if (r.name !== 'revision') RD = null;
    if (r.name !== 'organizar') ORG = null;
    $('#app').innerHTML = html + (withNav ? nav(tab) : '') + (withNav && fab ? `<button class="fab" data-a="newTask" ${r.name === 'calendario' && r.b ? `data-date="${r.b}"` : ''} aria-label="Agregar tarea">+</button>` : '');
    const rk = route(); const key = rk.name + (rk.name === 'area' ? rk.a : '');
    if (key !== lastRoute) { window.scrollTo(0, 0); lastRoute = key; }
    if (r.name === 'asistente' && (S.chat || []).length) window.scrollTo(0, document.body.scrollHeight);
  }

  /* ───────────────────────── Arranque ───────────────────────── */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]');
    if (!el) return;
    const fn = A[el.dataset.a];
    if (!fn) return;
    if (el.dataset.a !== 'backdrop') e.preventDefault();
    fn(el, e);
  });
  document.addEventListener('submit', (e) => {
    const fn = F[e.target.dataset.f];
    if (fn) { e.preventDefault(); fn(e.target); }
  });
  document.addEventListener('change', (e) => {
    const fn = CH[e.target.dataset.ch];
    if (fn && e.target.dataset.ch !== 'pasos') fn(e.target);
  });
  document.addEventListener('input', (e) => {
    if (e.target.dataset.ch === 'pasos') CH.pasos(e.target);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#modal-root').innerHTML) closeModal();
    if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'chat-in') { e.preventDefault(); e.target.form.requestSubmit(); }
  });
  window.addEventListener('hashchange', () => { closeModal(); render(); });
  window.addEventListener('storage', (e) => { if (e.key === KEY) { S = load(); render(); } });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* vista previa sin service worker */ }); });
  }

  render();
  checkReminders();
  setInterval(checkReminders, 30000);
  // Al volver a la app (por ejemplo, después de medianoche) se actualiza la vista
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkReminders(); if (!$('#modal-root').innerHTML) render(); } });

  // Acceso para pruebas automáticas
  window.IMPULSO = { get state() { return S; }, loadDemo: () => { loadDemo(); render(); }, version: APP_VERSION };
})();
