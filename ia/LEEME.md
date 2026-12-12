# Servicio de IA de IMPULSO (Planes A y B)

La app no guarda ninguna clave. Las propuestas de horario pasan por un pequeño servicio (Cloudflare Worker) que tiene la clave de Gemini y responde a la app.

## 1. Obtener la clave de Gemini (gratis)

1. Entra a https://aistudio.google.com con una cuenta de Google.
2. Toca **Get API key → Create API key**.
3. Copia la clave. **No la pegues en la app, en el chat ni en GitHub.**

## 2. Crear el servicio en Cloudflare (gratis)

1. Crea una cuenta en https://dash.cloudflare.com.
2. Ve a **Workers & Pages → Create → Create Worker** (plantilla *Hello World*). Ponle de nombre `impulso-ia` y toca **Deploy**.
3. Toca **Edit code**, borra el código de ejemplo, pega todo el contenido de `ia/worker.js` y toca **Deploy**.
4. Ve a **Settings → Variables and Secrets** y agrega:
   - `GEMINI_API_KEY` → tipo **Secret** → la clave del paso 1.
   - `ALLOWED_ORIGINS` → tipo **Text** → `https://davidcastilloe.github.io`
5. Abre la dirección del Worker (algo como `https://impulso-ia.TU-CUENTA.workers.dev`). Debe mostrar `"ok":true` y `"claveConfigurada":true`.

## 3. Conectar la app

En IMPULSO: **Más → Ajustes → Asistente de IA**, pega la dirección del Worker, toca **Probar conexión** y **Guardar**.
(Si nos pasan la dirección, la dejamos fija en el código para que todos los usuarios la tengan.)

## Qué envía la app

Solo títulos de las tareas seleccionadas, área, duración, prioridad, fecha límite, horas libres y horarios ocupados. No envía nombre, correo ni notas. El Worker no guarda nada.

## Actualizar el servicio (cuando cambia `worker.js`)

1. En GitHub abre `ia/worker.js` y toca **Copy raw file**.
2. En Cloudflare: **Workers & Pages → impulso-ia → Edit code**, selecciona todo, pega y toca **Deploy**.
3. Abre la dirección del Worker: debe decir `"version":"2.0"`.

La clave y `ALLOWED_ORIGINS` no se tocan: se conservan al actualizar el código.

## Rutas

| Ruta | Plan | Qué hace |
|---|---|---|
| `POST /plan` | B | Propone día y hora para las tareas pendientes |
| `POST /dividir` | A | Divide una tarea grande en 3 a 7 pasos |
| `POST /chat` | A | Asistente conversacional; puede proponer crear o mover tareas, que el usuario aprueba |

## Si aparece «error 503» o «la IA está saturada»

Es un error temporal de Google cuando el modelo tiene demasiada demanda. Desde la versión 2.3 el servicio reintenta solo y, si sigue saturado, usa un modelo de respaldo (`gemini-flash-lite-latest` y luego `gemini-2.5-flash`). Para cambiar los modelos de respaldo, agrega la variable de texto `GEMINI_FALLBACK` con los nombres separados por comas.
