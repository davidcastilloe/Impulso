# IMPULSO · App (Plan B)

**Organiza lo que importa. Cumple lo que te propones.**

Aplicación web instalable (PWA) para fortalecer la autodisciplina y reducir la procrastinación.
Proyecto académico de la materia Emprendedurismo · Carrera de Psicología · Facultad de Ciencias de la Salud · Universidad Privada Domingo Savio · La Paz, 2026.

## Qué incluye

**Plan B:** «Organizar mi semana»: la IA (Gemini, a través de un servicio en Cloudflare) propone día y hora para las tareas pendientes; el usuario ajusta y confirma. Sin conexión o sin IA configurada, propone por reglas. Configuración en [`ia/LEEME.md`](ia/LEEME.md).

**Núcleo común (Plan C):**

- Perfil local (los datos se guardan solo en el celular).
- Hasta 8 áreas de responsabilidad con nombre y color propios.
- Plan de 1, 2 o 3 meses, con metas y tareas por área.
- Calendario mensual, semanal y diario, con avisos de sobrecarga y de tareas superpuestas.
- Recordatorios mientras la app está abierta y botón «Agregar a mi calendario» (.ics) para recibir avisos del calendario del celular.
- Botón «Empezar»: registro de la emoción, arranque de 5 minutos y temporizador de enfoque.
- Indicadores: cumplimiento, eficacia, eficiencia, constancia, avance por área y evolución semanal.
- Revisión semanal del domingo con propuesta de reorganización por reglas y confirmación del usuario.
- Registro manual del uso de aplicaciones (desde Bienestar digital o Tiempo en pantalla).
- Funciona sin internet una vez instalada.

## Página web de presentación

La carpeta [`web/`](web/) contiene la página que presenta IMPULSO (problema, test rápido, Ishikawa interactivo, fundamentación, cómo funciona, instalación con QR y referencias). Se publica en `https://davidcastilloe.github.io/Impulso/web/`.

## Publicar en GitHub Pages

1. Crea un repositorio público llamado `impulso-app`.
2. Sube **todo el contenido de esta carpeta** a la raíz del repositorio (botón *Add file → Upload files*), incluidas las carpetas `icons`, `img` y `fonts`.
3. Ve a *Settings → Pages*. En *Build and deployment* elige *Deploy from a branch*, rama `main`, carpeta `/ (root)` y guarda.
4. En uno o dos minutos la app estará en `https://TU-USUARIO.github.io/impulso-app/`.

## Instalar en el celular

- **Android (Chrome):** abre el enlace → menú ⋮ → *Instalar aplicación* (o *Agregar a pantalla principal*).
- **iPhone (Safari):** abre el enlace → botón Compartir → *Agregar a pantalla de inicio*.

## Para la demostración

En el primer ingreso, la pantalla del plan ofrece **Cargar ejemplo**. También está en *Más → Ajustes → Cargar datos de ejemplo*. Se borran con *Borrar todos mis datos*.

## Archivos

| Archivo | Función |
|---|---|
| `index.html` | Estructura de la app |
| `styles.css` | Línea gráfica (colores y tipografía UPDS) |
| `app.js` | Toda la lógica de la app |
| `manifest.json` | Nombre, ícono y colores para instalarla |
| `sw.js` | Funcionamiento sin internet y apertura desde notificaciones |
| `icons/`, `img/`, `fonts/` | Íconos, isologo UPDS y tipografía Montserrat (licencia OFL) |

## Siguientes etapas

- Cuentas con correo y contraseña (Firebase).
- Plan A: chat de organización con IA y panel automático de uso (requiere app nativa para Android).
