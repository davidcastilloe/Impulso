/*
 * IMPULSO · Servicio de IA (Planes A y B)
 * Cloudflare Worker que conecta la app con Gemini. La clave de la IA vive aquí, nunca en la app.
 *
 * Rutas:
 *   GET  /         estado del servicio
 *   POST /plan     Plan B: propone día y hora para las tareas pendientes
 *   POST /dividir  Plan A: divide una tarea grande en pasos pequeños
 *   POST /chat     Plan A: asistente de organización conversacional
 *
 * Variables del Worker (Settings → Variables and Secrets):
 *   GEMINI_API_KEY   (Secret)  clave de Google AI Studio (AIza... o el formato nuevo AQ.Ab...)
 *   ALLOWED_ORIGINS  (Text)    https://davidcastilloe.github.io   (separar con comas si hay más)
 *   GEMINI_MODEL     (Text, opcional)  modelo de Gemini; por defecto gemini-flash-latest
 *
 * No guarda ningún dato: recibe, consulta a la IA y responde.
 */

const VERSION = '2.3';
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const HORA = /^\d{2}:\d{2}$/;
const txt = (v, n) => String(v == null ? '' : v).slice(0, n);
const num = (v, a, b, d) => Math.max(a, Math.min(b, Number(v) || d));

export default {
  async fetch(request, env) {
    const allowed = (env.ALLOWED_ORIGINS || 'https://davidcastilloe.github.io').split(',').map((s) => s.trim()).filter(Boolean);
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0],
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    };
    const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);
    const model = env.GEMINI_MODEL || 'gemini-flash-latest';

    if (request.method === 'GET' && url.pathname === '/') {
      return json({ ok: true, servicio: 'impulso-ia', version: VERSION, rutas: ['/plan', '/dividir', '/chat'], modelo: model, claveConfigurada: Boolean(env.GEMINI_API_KEY) });
    }
    const rutas = { '/plan': plan, '/dividir': dividir, '/chat': chat };
    const handler = rutas[url.pathname];
    if (request.method !== 'POST' || !handler) return json({ error: 'Ruta no encontrada' }, 404);
    if (origin && !allowed.includes(origin)) return json({ error: 'Origen no permitido' }, 403);
    if (!env.GEMINI_API_KEY) return json({ error: 'Falta configurar la clave de la IA' }, 500);

    let body;
    try { body = await request.json(); } catch (e) { return json({ error: 'Datos no válidos' }, 400); }
    try {
      const out = await handler(body, (sys, user, schema, temp) => gemini(env, model, sys, user, schema, temp));
      return json(Object.assign(out, { modelo: model }));
    } catch (e) {
      return json({ error: e.message || 'Error de la IA' }, e.status || 502);
    }
  }
};

/* ───────────── Llamada a Gemini ───────────── */
async function gemini(env, model, sistema, usuario, esquema, temperatura) {
  // Acepta claves antiguas (AIza...) y nuevas (AQ.Ab...): encabezado y, si se rechaza, parámetro.
  const peticion = JSON.stringify({
    systemInstruction: { parts: [{ text: sistema }] },
    contents: usuario,
    generationConfig: { temperature: temperatura, responseMimeType: 'application/json', responseSchema: esquema }
  });
  // Si Google está saturado (500/503/504) se reintenta y luego se prueba un modelo de respaldo.
  const modelos = [model, ...String(env.GEMINI_FALLBACK || 'gemini-flash-lite-latest,gemini-2.5-flash').split(',').map((m) => m.trim()).filter((m) => m && m !== model)];
  const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
  let r = null, ultimo = 0;
  for (const m of modelos) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`;
    for (let intento = 0; intento < 2; intento++) {
      try {
        r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY }, body: peticion });
        if (r.status === 401 || r.status === 403) {
          r = await fetch(`${url}?key=${encodeURIComponent(env.GEMINI_API_KEY)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: peticion });
        }
      } catch (e) { r = null; }
      ultimo = r ? r.status : 0;
      if (r && r.ok) break;
      if (r && ![500, 502, 503, 504].includes(r.status)) break;
      await espera(700 * (intento + 1));
    }
    if (r && r.ok) break;
    if (r && [401, 403, 429].includes(r.status)) break;
  }
  if (!r) throw Object.assign(new Error('No se pudo conectar con la IA'), { status: 502 });
  if (!r.ok) {
    const s = ultimo;
    const msg = s === 429 ? 'La IA alcanzó su límite de uso; intenta en unos minutos'
      : (s === 401 || s === 403) ? 'La clave de la IA no fue aceptada (revisa GEMINI_API_KEY)'
      : s === 404 ? 'El modelo de IA no existe; revisa GEMINI_MODEL'
      : [500, 502, 503, 504].includes(s) ? 'La IA está saturada en este momento; intenta de nuevo en un minuto'
      : `La IA respondió con error ${s}`;
    throw Object.assign(new Error(msg), { status: 502 });
  }
  const g = await r.json().catch(() => null);
  const cand = g && g.candidates && g.candidates[0];
  const texto = cand && cand.content && cand.content.parts && cand.content.parts.map((p) => p.text || '').join('');
  try { return JSON.parse(texto); } catch (e) { throw Object.assign(new Error('La IA no devolvió una respuesta válida'), { status: 502 }); }
}

const userMsg = (t) => [{ role: 'user', parts: [{ text: t }] }];

/* ───────────── Plan B: proponer horario ───────────── */
async function plan(body, ia) {
  const dias = (Array.isArray(body.dias) ? body.dias : []).slice(0, 7).filter((d) => FECHA.test(d.fecha))
    .map((d) => ({ fecha: d.fecha, dia: txt(d.dia, 12), minutosLibres: num(d.minutosLibres, 0, 1440, 0) }));
  const tareas = (Array.isArray(body.tareas) ? body.tareas : []).slice(0, 40).map((t) => ({
    id: txt(t.id, 40), titulo: txt(t.titulo, 80), area: txt(t.area, 40), minutos: num(t.minutos, 5, 600, 30),
    prioridad: ['alta', 'media', 'baja'].includes(t.prioridad) ? t.prioridad : 'media', limite: FECHA.test(t.limite || '') ? t.limite : null
  })).filter((t) => t.id && t.titulo);
  const fijos = (Array.isArray(body.fijos) ? body.fijos : []).slice(0, 80).filter((f) => FECHA.test(f.fecha) && HORA.test(f.hora))
    .map((f) => ({ fecha: f.fecha, hora: f.hora, minutos: num(f.minutos, 5, 600, 30) }));
  const franjas = { manana: 'mañana (7:00 a 12:00)', tarde: 'tarde (14:00 a 19:00)', noche: 'noche (19:00 a 22:30)', indistinto: 'cualquier hora entre 8:00 y 21:00' };
  const franja = franjas[body.franja] || franjas.tarde;
  if (!dias.length || !tareas.length) throw Object.assign(new Error('No hay días o tareas para organizar'), { status: 400 });

  const sistema = `Eres el organizador semanal de IMPULSO, una app que ayuda a estudiantes a vencer la procrastinación.
Asigna cada tarea a un día y una hora de inicio, siguiendo estas reglas:
1. Usa solo las fechas de la lista "dias".
2. No superes los minutosLibres de cada día; si es imposible, reparte lo más equilibrado posible y dilo en el resumen.
3. Respeta la fecha límite: la tarea debe quedar en esa fecha o antes.
4. Primero las tareas de prioridad alta y las de fecha límite más cercana.
5. No superpongas tareas entre sí ni con los compromisos "fijos" (fecha, hora y minutos).
6. Prefiere la franja ${franja}. Si hoy es uno de los días, no uses horas anteriores a ${txt(body.ahora, 5) || '00:00'}.
7. Las tareas largas van en días con más tiempo libre; alterna áreas para no saturar un mismo día con un solo tipo de tarea.
8. Deja al menos 10 minutos de descanso entre tareas seguidas.
El "motivo" es una frase breve y amable en español (máximo 15 palabras), sin culpar al usuario.
El "resumen" son una o dos frases en español sobre cómo quedó la semana.
Responde solo con el JSON pedido.`;
  const esquema = {
    type: 'OBJECT',
    properties: {
      propuesta: { type: 'ARRAY', items: { type: 'OBJECT', properties: { id: { type: 'STRING' }, fecha: { type: 'STRING' }, hora: { type: 'STRING' }, motivo: { type: 'STRING' } }, required: ['id', 'fecha', 'hora', 'motivo'] } },
      resumen: { type: 'STRING' }
    },
    required: ['propuesta', 'resumen']
  };
  const salida = await ia(sistema, userMsg(JSON.stringify({ hoy: body.hoy, dias, fijos, tareas })), esquema, 0.3);
  const ids = new Set(tareas.map((t) => t.id));
  const fechas = new Set(dias.map((d) => d.fecha));
  const propuesta = (Array.isArray(salida.propuesta) ? salida.propuesta : [])
    .filter((p) => ids.has(p.id) && fechas.has(p.fecha))
    .map((p) => ({ id: p.id, fecha: p.fecha, hora: HORA.test(p.hora) ? p.hora : '', motivo: txt(p.motivo, 160) }));
  return { propuesta, resumen: txt(salida.resumen, 400) };
}

/* ───────────── Plan A: dividir una tarea ───────────── */
async function dividir(body, ia) {
  const t = body.tarea || {};
  const tarea = { titulo: txt(t.titulo, 120), area: txt(t.area, 40), minutos: num(t.minutos, 5, 1440, 60), limite: FECHA.test(t.limite || '') ? t.limite : null, meta: txt(t.meta, 120) };
  if (!tarea.titulo) throw Object.assign(new Error('Falta el título de la tarea'), { status: 400 });
  const sistema = `Eres el asistente de IMPULSO, una app que ayuda a estudiantes a vencer la procrastinación.
Divide la tarea en entre 3 y 8 pasos concretos y observables, en el orden en que conviene hacerlos.
Reglas:
- Cada paso empieza con un verbo en infinitivo ("Buscar", "Escribir", "Revisar") y tiene como máximo 10 palabras.
- Cada paso dura entre 5 y 25 minutos (nunca más de 25); si la tarea es larga, usa más pasos. La suma debe acercarse a la duración total indicada.
- El primer paso debe ser muy fácil de empezar (5 a 10 minutos) para vencer la resistencia inicial.
- No hagas la tarea por el usuario: solo organiza cómo hacerla.
- "consejo" es una frase breve y amable en español para empezar hoy, sin culpar.
Responde solo con el JSON pedido.`;
  const esquema = {
    type: 'OBJECT',
    properties: {
      pasos: { type: 'ARRAY', items: { type: 'OBJECT', properties: { titulo: { type: 'STRING' }, minutos: { type: 'INTEGER' } }, required: ['titulo', 'minutos'] } },
      consejo: { type: 'STRING' }
    },
    required: ['pasos', 'consejo']
  };
  const salida = await ia(sistema, userMsg(JSON.stringify(tarea)), esquema, 0.4);
  const pasos = (Array.isArray(salida.pasos) ? salida.pasos : []).slice(0, 8)
    .map((p) => ({ titulo: txt(p.titulo, 80).trim(), minutos: num(p.minutos, 5, 25, 15) })).filter((p) => p.titulo);
  return { pasos, consejo: txt(salida.consejo, 240) };
}

/* ───────────── Plan A: chat de organización ───────────── */
async function chat(body, ia) {
  const c = body.contexto || {};
  const contexto = {
    hoy: FECHA.test(c.hoy || '') ? c.hoy : '', ahora: HORA.test(c.ahora || '') ? c.ahora : '', diaSemana: txt(c.diaSemana, 12),
    areas: (Array.isArray(c.areas) ? c.areas : []).slice(0, 8).map((a) => txt(a, 40)),
    semana: c.semana && typeof c.semana === 'object' ? { programadas: num(c.semana.programadas, 0, 999, 0), completadas: num(c.semana.completadas, 0, 999, 0), vencidas: num(c.semana.vencidas, 0, 999, 0) } : {},
    horasLibres: (Array.isArray(c.horasLibres) ? c.horasLibres : []).slice(0, 7).filter((d) => FECHA.test(d.fecha)).map((d) => ({ fecha: d.fecha, dia: txt(d.dia, 12), minutosLibres: num(d.minutosLibres, 0, 1440, 0) })),
    tareas: (Array.isArray(c.tareas) ? c.tareas : []).slice(0, 30).map((t) => ({
      id: txt(t.id, 40), titulo: txt(t.titulo, 80), area: txt(t.area, 40), fecha: FECHA.test(t.fecha || '') ? t.fecha : null, hora: HORA.test(t.hora || '') ? t.hora : null,
      minutos: num(t.minutos, 5, 600, 30), prioridad: ['alta', 'media', 'baja'].includes(t.prioridad) ? t.prioridad : 'media', estado: txt(t.estado, 12)
    }))
  };
  const mensajes = (Array.isArray(body.mensajes) ? body.mensajes : []).slice(-12)
    .map((m) => ({ role: m.rol === 'asistente' ? 'model' : 'user', parts: [{ text: txt(m.texto, 1200) }] }))
    .filter((m) => m.parts[0].text.trim());
  if (!mensajes.length || mensajes[mensajes.length - 1].role !== 'user') throw Object.assign(new Error('Falta el mensaje del usuario'), { status: 400 });

  const sistema = `Eres el asistente de organización de IMPULSO, una app creada en La Paz, Bolivia, para fortalecer la autodisciplina y reducir la procrastinación.
Tu trabajo, siempre vinculado a las tareas y metas de su planificación:
- Organizar tareas y proponer una distribución realista según su disponibilidad.
- Descomponer metas grandes en pasos de 5 a 25 minutos.
- Ayudar a ejecutar: ofrecer ideas, esquemas, estructuras, métodos de estudio y explicaciones breves de conceptos relacionados con una tarea registrada (por ejemplo, la estructura de una exposición o un método para estudiar un tema).
- Resolver bloqueos de inicio: proponer una primera acción sencilla que pueda empezar de inmediato.
- Reorganizar lo pendiente sin sobrecargar los días y aclarar prioridades (urgente, importante, puede esperar).
Estilo: español sencillo, cálido y breve (máximo 120 palabras; hasta 220 si entregas un esquema o método), sin tecnicismos y sin culpar. Tutea. Termina con una acción concreta y pequeña que pueda hacer ahora.
Bases que puedes usar con naturalidad: decidir cuándo y dónde se hará algo (intenciones de implementación), empezar por 5 minutos, hacer primero lo importante ("la cena antes del postre"), nombrar la emoción que provoca la tarea.
Contexto real de la persona (úsalo, no lo inventes): ${JSON.stringify(contexto)}
Acciones: si conviene crear o mover tareas, proponlas en "acciones" (la app pedirá confirmación al usuario, nunca se aplican solas):
- {"tipo":"crear_tarea","titulo","area" (una de las áreas del contexto),"fecha" (AAAA-MM-DD, hoy o después),"hora" (HH:MM o vacío),"minutos","prioridad"}
- {"tipo":"mover_tarea","id" (de la lista de tareas),"fecha","hora"}
Propón como máximo 5 acciones y solo si la persona las pidió o claramente las necesita. Si no hacen falta, deja "acciones" vacío.
Límites: no redactes por la persona trabajos completos para entregar (ensayos, informes, monografías ni respuestas de exámenes); en esos casos ofrece el esquema, las ideas guía y el primer paso, para que el trabajo siga siendo suyo. No des diagnósticos ni terapia. Si la persona expresa angustia intensa, ideas de hacerse daño o de no querer vivir, responde con calidez, anímala a hablar ahora con alguien de confianza y a buscar ayuda profesional o los servicios de emergencia de su localidad, y no propongas acciones. Si te piden algo ajeno a la organización personal, explícalo con amabilidad y vuelve al tema.`;
  const esquema = {
    type: 'OBJECT',
    properties: {
      respuesta: { type: 'STRING' },
      acciones: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            tipo: { type: 'STRING', enum: ['crear_tarea', 'mover_tarea'] }, id: { type: 'STRING' }, titulo: { type: 'STRING' }, area: { type: 'STRING' },
            fecha: { type: 'STRING' }, hora: { type: 'STRING' }, minutos: { type: 'INTEGER' }, prioridad: { type: 'STRING', enum: ['alta', 'media', 'baja'] }
          },
          required: ['tipo']
        }
      }
    },
    required: ['respuesta', 'acciones']
  };
  const salida = await ia(sistema, mensajes, esquema, 0.6);
  const ids = new Set(contexto.tareas.map((t) => t.id));
  const areas = new Set(contexto.areas);
  const acciones = (Array.isArray(salida.acciones) ? salida.acciones : []).slice(0, 5).map((a) => {
    if (a.tipo === 'crear_tarea' && txt(a.titulo, 80).trim() && FECHA.test(a.fecha || '')) {
      return { tipo: 'crear_tarea', titulo: txt(a.titulo, 80).trim(), area: areas.has(a.area) ? a.area : (contexto.areas[0] || ''), fecha: a.fecha, hora: HORA.test(a.hora || '') ? a.hora : '', minutos: num(a.minutos, 5, 600, 30), prioridad: ['alta', 'media', 'baja'].includes(a.prioridad) ? a.prioridad : 'media' };
    }
    if (a.tipo === 'mover_tarea' && ids.has(a.id) && FECHA.test(a.fecha || '')) {
      return { tipo: 'mover_tarea', id: a.id, fecha: a.fecha, hora: HORA.test(a.hora || '') ? a.hora : '' };
    }
    return null;
  }).filter(Boolean);
  return { respuesta: txt(salida.respuesta, 2500), acciones };
}
