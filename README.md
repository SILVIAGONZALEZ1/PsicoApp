# PsicoApp — Asistente de Bienestar Emocional (PWA + compatible AppsGeyser)

Proyecto frontend estático diseñado para convertirse en una APK con AppsGeyser.

Estructura generada:

```
PsicoApp/
│
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── app.js
│   ├── api.js
   ├── chat.js
   ├── emotions.js
   └── storage.js
├── assets/
│   ├── logo.svg (reemplazar por PNG si se desea)
│   ├── icons/
│   └── images/
├── manifest.json
├── service-worker.js
└── README.md
```

Resumen de archivos y responsabilidades:

- `index.html`: Interfaz principal con pestañas para Chat, Diario, Historial y Bienestar.
- `css/styles.css`: Estilos responsive, modo oscuro y apariencia tipo Material.
- `js/api.js`: Todas las llamadas a Hugging Face (timeout, reintentos, manejo de errores). Reemplace `COLOCAR_TOKEN_AQUI` con su token en un entorno seguro antes de usar.
- `js/chat.js`: Lógica del chat (UI, envío de mensajes, renderizado, historial local).
- `js/emotions.js`: Lógica de detección de emociones y render simple de resultados.
- `js/storage.js`: Wrapper ligero para `localStorage` (chats, diario, settings, exportación).
- `js/app.js`: Inicialización de la app, gestión de pestañas, diario y registro del Service Worker.
- `manifest.json`: Configuración PWA (iconos, nombre, colores).
- `service-worker.js`: Caché estático para funcionamiento offline parcial.

Notas de seguridad y buenas prácticas:

- Nunca exponga el token de Hugging Face en la interfaz pública. Manténgalo en un archivo no publicado o utilice un proxy seguro.
- `js/api.js` incluye un placeholder `HF_TOKEN` — reemplácelo localmente. AppsGeyser empaqueta archivos estáticos, por lo tanto considere usar un backend o funciones seguras para no empaquetar tokens sensibles.
- Se implementó sanitización básica en la UI para evitar inyección HTML (`textContent` al renderizar).

Compatibilidad con AppsGeyser:

- AppsGeyser carga una URL web en un WebView. Suba `index.html` y el contenido estático a un hosting (GitHub Pages, Netlify, S3) y pegue la URL en AppsGeyser.
- Alternativa insegura: empaquete directamente los archivos estáticos en un APK — recuerde NO incluir secretos.

Pasos para publicar como APK (AppsGeyser):

1. Asegúrese de que la app esté accesible por HTTPS (ej. GitHub Pages).
2. Abra AppsGeyser y elija "Create Android App" → "Webview app".
3. Pegue la URL pública de la app (página inicial `index.html`).
4. Siga el asistente para iconos, permisos y compilación. AppsGeyser generará la APK.

Guía rápida de configuración local:

1. Coloque su token de Hugging Face en `js/api.js` o mejor: configure un proxy seguro.
2. Abra `index.html` en un navegador moderno o sirva con un servidor estático (por ejemplo, `npx serve` o GitHub Pages).

Ejecutar localmente con un servidor estático (recomendado):

```bash
# con npm (instale serve si no lo tiene)
npx serve .
# o con Python 3
python -m http.server 8080
```

Recomendaciones avanzadas:

- Para evitar exponer el token, implemente un pequeño proxy (serverless) que firme llamadas a Hugging Face.
- Sustituya `CHAT_MODEL` y `EMOTION_MODEL` por modelos de Hugging Face validados para chat y clasificación de emociones.

Si desea, puedo:

- Añadir validaciones/UX adicionales para accesibilidad.
- Integrar gráficos más avanzados para estadísticas (canvas o librería ligera).
- Preparar una versión mínima del backend proxy para ocultar el token.
