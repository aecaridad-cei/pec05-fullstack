# Respawn Blog

Aplicación fullstack para publicar y consultar reseñas de videojuegos. La interfaz permite buscar por juego, género o contenido, filtrar por plataforma y estado de publicación, y gestionar las reseñas con operaciones CRUD conectadas a PostgreSQL mediante Supabase.

## Arquitectura

- **Next.js 16 App Router + React 19:** páginas en `src/app/` y API REST con Route Handlers.
- **TypeScript estricto:** los tipos de la entidad y el esquema Supabase se definen en `src/types/review.ts`.
- **Tailwind CSS 4:** utilidades y estilos globales en `src/app/globals.css`, con tema visual Respawn.
- **Supabase PostgreSQL:** clientes de navegador/servidor en `src/lib/supabase/`; la API del navegador llama a `/api/reviews`.
- **UI:** componentes reutilizables para cabecera, hero, tarjetas, explorador, formulario y detalle en `src/components/`.

El workspace original no incluye la carpeta `respawn-blog/` ni sus componentes/estilos exportados; la carpeta `respawn/` está vacía. Por tanto, esta entrega parte del scaffold Next.js existente y crea una interfaz Respawn nueva basada en la documentación del proyecto. No se han inventado ni atribuido estilos o componentes a una migración literal.

## Requisitos

- Node.js 22 o superior.
- npm.
- Un proyecto Supabase con acceso a SQL Editor.

## Configuración y ejecución local

Desde la carpeta del proyecto:

```powershell
cd respawn-blog-nextjs-supabase
npm install
```

El archivo local `.env.local` contiene la configuración de Supabase y está ignorado por Git. Debe definir estas variables (no copies sus valores a archivos versionados):

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=tu-clave-publicable
```

Si PowerShell bloquea `npm.ps1` por la política de ejecución de scripts, ejecuta los comandos npm con `npm.cmd` (por ejemplo, `npm.cmd run dev`).

En Supabase, ejecuta el contenido de `../supabase/schema.sql` en el SQL Editor. El esquema crea `public.reviews`, el trigger de `updated_at`, las políticas RLS de demo y concede al rol `anon` los permisos de tabla necesarios para el CRUD. Si la tabla ya existía y el script se había ejecutado antes de añadir ese permiso, ejecuta una vez `GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO anon;` en el SQL Editor.

```powershell
npm run dev
```

Abre `http://localhost:3000`. No se mantiene `.env.example`; la configuración se administra localmente en `.env.local`, que queda ignorado por Git.

## Funcionalidad y API

Todas las respuestas tienen la forma `{ "data": ..., "error": ... }`. Cuando hay error, `data` es `null` y `error` contiene un mensaje. La tabla y los tipos siguen las columnas de `public.reviews`: `id`, `title`, `game_title`, `platform`, `genre`, `rating`, `summary`, `content`, `cover_url`, `published`, `created_at` y `updated_at`.

| Método y ruta | Resultado |
| --- | --- |
| `GET /api/reviews` | `200`; lista ordenada por `created_at` descendente. |
| `GET /api/reviews?platform=PC&search=zelda&published=true` | Filtros opcionales: `platform` (exacto), `search` (título, juego, género, resumen y contenido) y `published` (`true`/`false`). |
| `POST /api/reviews` | Crea una reseña; responde `201`. Los campos textuales principales son obligatorios y `rating` debe estar entre 0 y 10. |
| `GET /api/reviews/[id]` | `200` con detalle; `400` para UUID inválido y `404` si no existe. |
| `PUT /api/reviews/[id]` | `200` al reemplazar; `400` para UUID/cuerpo inválido y `404` si no existe. Los campos requeridos son `title`, `game_title`, `platform`, `genre`, `rating`, `summary` y `content`; los metadatos opcionales omitidos se restablecen a `cover_url: null` y `published: true`. |
| `DELETE /api/reviews/[id]` | `200` al borrar; `400` para UUID inválido y `404` si no existe. |

La interfaz muestra estados de carga y error, filtra desde la API, precarga el formulario al editar y solicita confirmación antes de borrar. La portada y `/reviews` listan datos de la API; `/reviews/[id]` consulta el detalle. No hay un catálogo mock como fuente de producción.

### Pruebas manuales

Con el servidor local activo y Supabase configurado:

- Importa `../tests/reviews.postman.json` en Postman. Ejecuta las solicitudes en orden; el POST almacena el UUID en la variable `reviewId`.
- También puedes usar `../tests/reviews.http` con una extensión REST Client compatible. Sustituye `@reviewId` por un UUID real para probar detalle, PUT y DELETE.
- La batería incluye ejemplos de filtros, rating fuera de rango y UUID inválido.

## Verificación

```powershell
npm exec tsc -- --noEmit
npm run lint
npm run build
```

Durante la verificación se ajustaron varios aspectos del scaffold: React Hooks Lint no permite actualizar estado de carga de forma síncrona dentro de `useEffect`, así que la carga se activa desde el estado inicial y los eventos de filtro/guardado; Next.js 16 con Cache Components rechaza leer `new Date()` al prerenderizar el footer, por lo que se dejó un texto de copyright estático; y los `params` dinámicos de `/reviews/[id]` se colocaron detrás de un límite `Suspense` con fallback para permitir el prerenderizado parcial. La validación TypeScript también se apoya en un tipo `Database` explícito para el cliente Supabase.

## Despliegue en Vercel

1. Importa el repositorio en Vercel y configura `respawn-blog-nextjs-supabase` como **Root Directory**.
2. Añade `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` en los entornos de Preview y Production.
3. Confirma que el esquema está aplicado en Supabase y despliega con el comando de build predeterminado (`npm run build`).
4. Comprueba listado y operaciones CRUD en la URL publicada. La comprobación de conexión de esta sesión alcanzó Supabase, pero recibió `permission denied for table reviews`; aplica el permiso de tabla indicado arriba antes de validar el CRUD real.

## Uso de IA y trazabilidad académica

### Herramientas y prompts

Se utilizó GitHub Copilot como asistencia de ingeniería en VS Code, junto con la terminal local para inspección, TypeScript, ESLint y build. El trabajo siguió solicitudes centradas en:

- Implementar Route Handlers Supabase con CRUD, validación de entradas, filtros y formato uniforme de error.
- Adaptar una aplicación App Router con componentes de servidor/cliente y conectar formulario, listado y detalle a la API.
- Revisar TypeScript, reglas de React Hooks y comportamiento de `next build`, y documentar las decisiones y pruebas de la PEC.

### Generación, decisiones y revisión

La IA asistió en el esqueleto de los clientes/tipos/API, la interfaz conectada al CRUD, las pruebas HTTP/Postman y la documentación. Las decisiones revisadas durante el trabajo fueron usar `PUT` como reemplazo completo, leer la clave publicable desde `.env.local` (nunca una service-role key) y validar UUID, campos y rango de puntuación tanto antes de persistir como al consumir respuestas en la UI.

La ausencia del fuente React y de `fonts.css`/`theme.css` fue comprobada en el workspace. Se optó por crear una interfaz nueva en lugar de simular una migración. También se revisaron las guías de Next.js instaladas porque el scaffold usa Next.js 16: sus parámetros de rutas dinámicas son asíncronos, y Cache Components detecta valores de fecha durante el prerenderizado. Los chequeos encontraron actualizaciones síncronas de estado dentro de efectos y una interfaz vacía; se corrigieron moviendo el estado de carga a interacciones/estado inicial y declarando explícitamente la forma de los tipos.

### Reflexión crítica

La IA aceleró especialmente el trabajo repetitivo: definir los contratos de los endpoints, construir formularios y tarjetas, y redactar ejemplos de prueba. Lo más difícil de controlar fue que todas las capas compartieran exactamente el mismo contrato —incluidos campos anulables, filtros y el reemplazo completo de `PUT`— y separar con claridad qué se ejecuta en servidor y qué requiere interacción del navegador.

Al revisar el código entendí mejor cómo las restricciones SQL deben reflejarse en los tipos y la validación HTTP, por qué las credenciales públicas no sustituyen las políticas RLS y cómo los componentes cliente afectan el renderizado de Next.js. Volvería a usar IA para un proyecto similar, pero como copiloto: primero confirmaría la estructura disponible, revisaría los cambios generados y exigiría que las pruebas, el lint y el build verificaran el resultado antes de darlo por terminado.

## Consideraciones de seguridad y pasos manuales

Las políticas incluidas en `supabase/schema.sql` permiten lectura y escritura anónimas para la demo de la PEC. No son apropiadas para una aplicación pública de producción: antes de publicar datos reales, añade autenticación/roles y restringe las políticas RLS. La publishable key está diseñada para ser pública; nunca incluyas una clave `service_role` en el navegador o en variables `NEXT_PUBLIC_*`.

Antes de usar la persistencia real, el propietario del proyecto aún debe:

1. Verificar que el esquema está instalado y que el rol `anon` tiene los permisos de tabla incluidos en `../supabase/schema.sql` (o ejecutar el `GRANT` indicado si la tabla ya existía).
2. Mantener `.env.local` con la URL y publishable key del proyecto; ese archivo ya está configurado localmente y no debe versionarse.
3. Probar el CRUD en local y configurar las mismas variables en Vercel.
4. Desplegar y revisar las políticas RLS antes de cualquier uso de producción.
