/*
 * IMPULSO · Servicio de IA (Plan B)
 * Cloudflare Worker que recibe las tareas pendientes desde la app y pide a Gemini
 * una propuesta de horario semanal. La clave de la IA vive aquí, nunca en la app.
 *
 * Variables del Worker (Settings → Variables and Secrets):
 *   GEMINI_API_KEY   (Secret)  clave de Google AI Studio (AIza... o el formato nuevo AQ.Ab...)
 *   ALLOWED_ORIGINS  (Text)    https://davidcastilloe.github.io   (separar con comas si hay más)
 *   GEMINI_MODEL     (Text, opcional)  modelo de Gemini; por defecto gemini-flash-latest
 *
 * No guarda ningún dato: recibe, consulta a la IA y responde.
 */

const MAX_TAREAS = 40;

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
      return json({ ok: true, servicio: 'impulso-ia', version: '1.0', modelo: model, claveConfigurada: Boolean(env.GEMINI_API_KEY) });
    }
    if (request.method !== 'POST' || url.pathname !== '/plan') return json({ error: 'Ruta no encontrada' }, 404);
    if (origin && !allowed.includes(origin)) return json({ error: 'Origen no permitido' }, 403);
    if (!env.GEMINI_API_KEY) return json({ error: 'Falta configurar la clave de la IA' }, 500);

    let body;
    try { body = await request.json(); } catch (e) { return json({ error: 'Datos no válidos' }, 400); }

    // Limpieza y límites de los datos recibidos
    const dias = (Array.isArray(body.dias) ? body.dias : []).slice(0, 7)
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.fecha))
      .map((d) => ({ fecha: d.fecha, dia: String(d.dia || '').slice(0, 12), minutosLibres: Math.max(0, Math.min(1440, Number(d.minutosLibres) || 0)) }));
    const tareas = (Array.isArray(body.tareas) ? body.tareas : []).slice(0, MAX_TAREAS).map((t) => ({
      id: String(t.id || '').slice(0, 40),
      titulo: String(t.titulo || '').slice(0, 80),
      area: String(t.area || '').slice(0, 40),
      minutos: Math.max(5, Math.min(600, Number(t.minutos) || 30)),
      prioridad: ['alta', 'media', 'baja'].includes(t.prioridad) ? t.prioridad : 'media',
      limite: /^\d{4}-\d{2}-\d{2}$/.test(t.limite || '') ? t.limite : null
    })).filter((t) => t.id && t.titulo);
    const fijos = (Array.isArray(body.fijos) ? body.fijos : []).slice(0, 80)
      .filter((f) => /^\d{4}-\d{2}-\d{2}$/.test(f.fecha) && /^\d{2}:\d{2}$/.test(f.hora))
      .map((f) => ({ fecha: f.fecha, hora: f.hora, minutos: Math.max(5, Math.min(600, Number(f.minutos) || 30)) }));
    const franjas = { manana: 'mañana (7:00 a 12:00)', tarde: 'tarde (14:00 a 19:00)', noche: 'noche (19:00 a 22:30)', indistinto: 'cualquier hora entre 8:00 y 21:00' };
    const franja = franjas[body.franja] || franjas.tarde;
    if (!dias.length || !tareas.length) return json({ error: 'No hay días o tareas para organizar' }, 400);

    const instrucciones = `Eres el organizador semanal de IMPULSO, una app que ayuda a estudiantes a vencer la procrastinación.
Asigna cada tarea a un día y una hora de inicio, siguiendo estas reglas:
1. Usa solo las fechas de la lista "dias".
2. No superes los minutosLibres de cada día; si es imposible, reparte lo más equilibrado posible y dilo en el resumen.
3. Respeta la fecha límite: la tarea debe quedar en esa fecha o antes.
4. Primero las tareas de prioridad alta y las de fecha límite más cercana.
5. No superpongas tareas entre sí ni con los compromisos "fijos" (fecha, hora y minutos).
6. Prefiere la franja ${franja}. Si hoy es uno de los días, no uses horas anteriores a ${body.ahora || '00:00'}.
7. Las tareas largas van en días con más tiempo libre; alterna áreas para no saturar un mismo día con un solo tipo de tarea.
8. Deja al menos 10 minutos de descanso entre tareas seguidas.
El "motivo" es una frase breve y amable en español (máximo 15 palabras), sin culpar al usuario.
El "resumen" son una o dos frases en español sobre cómo quedó la semana.
Responde solo con el JSON pedido.`;

    const datos = JSON.stringify({ hoy: body.hoy, dias, fijos, tareas });
    const esquema = {
      type: 'OBJECT',
      properties: {
        propuesta: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: { id: { type: 'STRING' }, fecha: { type: 'STRING' }, hora: { type: 'STRING' }, motivo: { type: 'STRING' } },
            required: ['id', 'fecha', 'hora', 'motivo']
          }
        },
        resumen: { type: 'STRING' }
      },
      required: ['propuesta', 'resumen']
    };

    // Sirve para claves antiguas (AIza...) y nuevas (AQ.Ab...): se envía en el encabezado
    // y, si Google la rechaza, se reintenta como parámetro de la dirección.
    const base = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const peticion = JSON.stringify({
      systemInstruction: { parts: [{ text: instrucciones }] },
      contents: [{ role: 'user', parts: [{ text: datos }] }],
      generationConfig: { temperature: 0.3, responseMimeType: 'application/json', responseSchema: esquema }
    });
    let r;
    try {
      r = await fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY }, body: peticion });
      if (r.status === 401 || r.status === 403) {
        r = await fetch(`${base}?key=${encodeURIComponent(env.GEMINI_API_KEY)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: peticion });
      }
    } catch (e) {
      return json({ error: 'No se pudo conectar con la IA' }, 502);
    }
    if (!r.ok) {
      const status = r.status;
      return json({ error: status === 429 ? 'La IA alcanzó su límite de uso; intenta en unos minutos' : (status === 401 || status === 403) ? 'La clave de la IA no fue aceptada (revisa GEMINI_API_KEY)' : status === 404 ? 'El modelo de IA no existe; revisa GEMINI_MODEL' : `La IA respondió con error ${status}` }, 502);
    }
    const g = await r.json().catch(() => null);
    const texto = g && g.candidates && g.candidates[0] && g.candidates[0].content && g.candidates[0].content.parts && g.candidates[0].content.parts.map((p) => p.text || '').join('');
    let salida;
    try { salida = JSON.parse(texto); } catch (e) { return json({ error: 'La IA no devolvió una propuesta válida' }, 502); }

    const ids = new Set(tareas.map((t) => t.id));
    const fechas = new Set(dias.map((d) => d.fecha));
    const propuesta = (Array.isArray(salida.propuesta) ? salida.propuesta : [])
      .filter((p) => ids.has(p.id) && fechas.has(p.fecha))
      .map((p) => ({ id: p.id, fecha: p.fecha, hora: /^\d{2}:\d{2}$/.test(p.hora) ? p.hora : '', motivo: String(p.motivo || '').slice(0, 160) }));
    return json({ propuesta, resumen: String(salida.resumen || '').slice(0, 400), modelo: model });
  }
};
