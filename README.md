# Reten-Abai

Herramienta de apoyo para asesores de retenciones: tipificaciones, historial, Mix de herramientas y copiloto IA.

## Copiloto Gemini

El copiloto usa una Vercel Function en `api/copilot.ts`. La clave de Gemini se mantiene exclusivamente en el servidor y nunca se envía al navegador.

### Configuración en Vercel

1. Abre el proyecto en Vercel.
2. Ve a **Settings → Environment Variables**.
3. Agrega `GEMINI_API_KEY` con tu clave de Google AI Studio. Selecciona Production, Preview y Development según dónde vayas a probar.
4. (Opcional) Agrega `GEMINI_MODEL` con `gemini-3.8-flash`. Si no la defines, ese es el modelo predeterminado.
5. Guarda y realiza un nuevo deployment para que las variables estén disponibles.

Crea tu clave desde [Google AI Studio](https://aistudio.google.com/apikey). No la pegues en el código, en GitHub, en variables `VITE_*`, ni en el chat de la aplicación.

### Desarrollo local

- Copia `.env.example` a `.env.local` y completa la clave.
- Ejecuta `npx vercel dev` para probar tanto Vite como la función `/api/copilot`.
- No uses únicamente `npm run dev` para probar el chat: el servidor de Vite por sí solo no ejecuta la función de Vercel.
- No subas `.env.local` a GitHub.

### Privacidad y límites

- El servidor rechaza mensajes que parecen contener DNI, ANI o números telefónicos.
- El chat muestra una advertencia para no ingresar nombres completos ni datos identificables.
- Se limita el tamaño del mensaje, el historial enviado y las solicitudes por instancia de función.
- El límite en memoria es una protección básica; no equivale a autenticación ni a un límite global garantizado entre instancias.
- No existe inicio de sesión en esta versión. Si el despliegue es accesible públicamente, cualquiera que encuentre la URL puede intentar usar el endpoint y generar consumo de API. Antes de usarlo con un equipo o divulgar el enlace, conviene añadir autenticación o protección de acceso/rate limiting a nivel de plataforma.
- Confirma que las políticas de Movistar/tu empresa permiten enviar el Mix comercial a un proveedor externo. No envíes datos reales de clientes.

## Scripts

- `npm run dev`: servidor de desarrollo Vite (interfaz).
- `npm run build`: comprobación TypeScript y compilación de producción.
- `npm run lint`: análisis ESLint.
- `npm run preview`: previsualización de la compilación.

## Fuentes de conocimiento del copiloto

El endpoint importa el Mix directamente desde `src/data/herramientas.ts`, `src/data/motivos.ts` y `src/data/noAplica.ts`. Cuando actualices esos archivos, el copiloto utilizará la información nueva en el siguiente deployment.

Las respuestas de IA son asistencia y no sustituyen los procedimientos oficiales, las validaciones del sistema ni el lineamiento vigente.


## Diagnóstico de conexión

El copiloto consulta `GET /api/copilot` al abrirse para verificar que `GEMINI_API_KEY` esté configurada y que el modelo seleccionado permita `generateContent`. En la cabecera del chat se muestra el estado de conexión y el botón **Probar IA** permite repetir la verificación. Esta comprobación no sustituye una conversación real: envía una pregunta de prueba para validar la generación.

La implementación usa el modelo estable `gemini-3.8-flash`. Si se cambia `GEMINI_MODEL`, debe ser un identificador admitido por el proyecto de Google AI Studio. La petición usa la API key mediante el header `x-goog-api-key`, no como parámetro de URL.

**Importante:** crear la API key en Google AI Studio no la agrega automáticamente a Vercel. Copia su valor en Vercel → Settings → Environment Variables, con el nombre exacto `GEMINI_API_KEY`, selecciona Preview y Production, guarda y vuelve a desplegar. Nunca publiques la clave en GitHub ni la compartas por chat.
