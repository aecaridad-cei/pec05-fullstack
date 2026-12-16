# Respawn Blog

Aplicación fullstack para publicar y consultar reseñas de videojuegos. La interfaz Pixel Art Brutalista en modo claro permite buscar, filtrar y ordenar reseñas, reaccionar con GG y gestionar portadas y contenido mediante Supabase.

## Arquitectura

- **Next.js 16 App Router + React 19:** páginas en `src/app/` y API REST con Route Handlers.
- **TypeScript estricto:** los tipos de la entidad y el esquema Supabase se definen en `src/types/review.ts`.
- **Tailwind CSS 4:** estilos globales en `src/app/globals.css`, con papel cuadriculado, bordes y sombras pixel brutalistas.
- **Tipografía:** Silkscreen para jerarquía arcade y Space Mono para contenido, cargadas con `next/font/google`.
- **Supabase PostgreSQL:** clientes de navegador/servidor en `src/lib/supabase/`; la API del navegador llama a `/api/reviews`.
- **UI:** cabecera, hero, filtros, tarjetas, formulario, portadas fallback, reacciones y detalle completo en `src/components/`.

## Identidad visual y mejoras de esta iteración

El modo claro es el predeterminado: fondo crema `#FFF9ED` con cuadrícula de 24 px, superficies blancas, bordes azul tinta `#172B3A` de 3 px y sombras desplazadas duras. La paleta retro usa mostaza `#E6BD63`, teal `#83C5BE`, rosa `#D99AAF`, salvia `#A8C99A` y terracota `#D98B70`, siempre con texto tinta. El contraste texto tinta/acento más bajo es 5.46:1 (terracota), por encima del mínimo WCAG AA de 4.5:1; los acentos se usan como fondos y no como texto pequeño. Los encabezados/controles usan Silkscreen y la lectura/formularios Space Mono. Las portadas ausentes o rotas muestran arte pixelado CSS.

Esta iteración añade ordenación y filtro por formato con contador global y botón para limpiar filtros; reacciones `▲ GG` optimistas persistidas mediante incremento SQL atómico; subida de portadas a Supabase Storage con preview y límite 3 MB; y una ficha de detalle con notas, fechas, formato, like, edición y diálogo de eliminación.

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

En Supabase, ejecuta el contenido de `../supabase/schema.sql` en el SQL Editor. El esquema crea/actualiza `public.reviews` con `review_type` y `likes`, el RPC `increment_review_likes`, el bucket público `review-covers` (JPG/PNG/WebP, 3 MB), políticas RLS de demo y permisos CRUD para `anon`. El acceso público de demo no es adecuado para producción; restringe las políticas antes de alojar contenido real.

```powershell
npm run dev
```

Abre `http://localhost:3000`. No se mantiene `.env.example`; la configuración se administra localmente en `.env.local`, que queda ignorado por Git.

## Funcionalidad y API

Todas las respuestas tienen la forma `{ "data": ..., "error": ... }`; GET listado incluye además `total` (recuento global sin filtros). Cuando hay error, `data` es `null` y `error` contiene un mensaje. La tabla y los tipos siguen las columnas de `public.reviews`: `id`, `title`, `game_title`, `platform`, `genre`, `rating`, `review_type`, `likes`, `summary`, `content`, `cover_url`, `published`, `created_at` y `updated_at`.

| Método y ruta | Resultado |
| --- | --- |
| `GET /api/reviews` | `200`; `sort=newest` (predeterminado), `rating_desc` o `title_asc`; incluye `total`. |
| `GET /api/reviews?platform=PC&search=zelda&published=true&review_type=Guía&sort=rating_desc` | Filtros opcionales: plataforma, búsqueda, estado y formato (`Análisis`, `Primeras horas`, `Guía`, `Opinión`); soporta las tres ordenaciones. |
| `POST /api/reviews` | Crea una reseña; responde `201`. `review_type` opcional (default `Análisis`); `likes` se inicia en `0`. |
| `GET /api/reviews/[id]` | `200` con detalle; `400` para UUID inválido y `404` si no existe. |
| `PUT /api/reviews/[id]` | `200` al reemplazar; `400` para UUID/cuerpo inválido y `404` si no existe. Los campos requeridos son `title`, `game_title`, `platform`, `genre`, `rating`, `summary` y `content`; los metadatos opcionales omitidos se restablecen a `cover_url: null` y `published: true`. |
| `PATCH /api/reviews/[id]` | `{ "action": "like" }` incrementa `likes` atómicamente; `{ "published": false }` alterna el estado de publicación. |
| `DELETE /api/reviews/[id]` | `200` al borrar; `400` para UUID inválido y `404` si no existe. |

La interfaz muestra estados de carga/error, contador «MOSTRANDO X DE Y RESEÑAS», filtro por formato, ordenación y limpieza de filtros. El cliente normaliza filas previas a la migración (`review_type` por defecto `Análisis`, `likes` por defecto `0`) y acepta un listado de API anterior que aún no incluya `total`; las nuevas escrituras requieren aplicar el SQL actualizado en Supabase. Los errores de contrato informan endpoint, estado o campo incompatible en lugar de mostrar un error genérico. Precarga el formulario al editar y solicita confirmación antes de borrar. El formulario acepta URL externa o subida al bucket, con preview y validación de MIME/tamaño; se usa `<img>` con fallback para permitir orígenes externos y `*.supabase.co`. No hay un catálogo mock como fuente de producción.

### Pruebas manuales

Con el servidor local activo y Supabase configurado:

- Importa `../tests/reviews.postman.json` en Postman. El POST almacena el UUID en `reviewId`; ejecuta likes/PATCH antes de la eliminación.
- También puedes usar `../tests/reviews.http` con una extensión REST Client compatible. Sustituye `@reviewId` por un UUID real para probar detalle, PUT, PATCH y DELETE.
- La batería incluye filtros/ordenación, campos nuevos, PATCH de GG/publicación, rating fuera de rango y UUID inválido.

## Verificación

```powershell
npm exec tsc -- --noEmit
npm run lint
npm run build
```

Durante la iteración se mantuvo el modelo `Database` tipado, el fallback `Suspense` de parámetros dinámicos y la carga desde eventos/estado inicial para respetar React Hooks Lint. La actualización de GG usa SQL `UPDATE likes = likes + 1` para evitar pérdida de incrementos concurrentes; el cliente no envía la service-role key. Se verifican TypeScript, ESLint y build después de cada cambio integrado.

## Despliegue en Vercel

1. Importa el repositorio en Vercel y configura `respawn-blog-nextjs-supabase` como **Root Directory**.
2. Añade `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` en los entornos de Preview y Production.
3. Confirma que el esquema está aplicado en Supabase y despliega con el comando de build predeterminado (`npm run build`).
4. Comprueba listado y operaciones CRUD en la URL publicada. La lectura y la creación se verificaron contra el proyecto Supabase configurado; si aparece `permission denied for table reviews`, aplica el permiso de tabla indicado arriba.

## Uso de IA y trazabilidad académica

### Herramientas y prompts

Se utilizó GitHub Copilot como asistencia de ingeniería en VS Code, junto con la terminal local para inspección, TypeScript, ESLint y build. El trabajo siguió solicitudes centradas en:

- Implementar Route Handlers Supabase con CRUD, validación de entradas, filtros y formato uniforme de error.
- Adaptar una aplicación App Router con componentes de servidor/cliente y conectar formulario, listado y detalle a la API.
- Revisar TypeScript, reglas de React Hooks y comportamiento de `next build`, y documentar las decisiones y pruebas de la PEC.
- Rediseñar todo Respawn Blog como Pixel Art Brutalista claro y entregar ordenación/filtro, PATCH GG/publicación, Storage y detalle completo con datos reales.

### Generación, decisiones y revisión

La IA asistió en el esqueleto de los clientes/tipos/API, la interfaz conectada al CRUD, las pruebas HTTP/Postman y la documentación. Las decisiones revisadas durante el trabajo fueron usar `PUT` como reemplazo completo, leer la clave publicable desde `.env.local` (nunca una service-role key) y validar UUID, campos y rango de puntuación tanto antes de persistir como al consumir respuestas en la UI.

La ausencia del fuente React y de `fonts.css`/`theme.css` fue comprobada en el workspace. Se optó por crear una interfaz nueva en lugar de simular una migración. También se revisaron las guías de Next.js instaladas porque el scaffold usa Next.js 16: sus parámetros de rutas dinámicas son asíncronos, y Cache Components detecta valores de fecha durante el prerenderizado. Los chequeos encontraron actualizaciones síncronas de estado dentro de efectos y una interfaz vacía; se corrigieron moviendo el estado de carga a interacciones/estado inicial y declarando explícitamente la forma de los tipos.

### Reflexión crítica

La IA aceleró especialmente el trabajo repetitivo: definir contratos de endpoints, construir formularios/tarjetas, añadir cobertura de fallback y redactar ejemplos de prueba. En esta iteración se cuidó que el incremento de reacciones fuese atómico, que Storage validara tipo/tamaño antes de subir y que API/tipos/SQL compartieran el contrato `review_type`/`likes`.

Al revisar el código entendí mejor cómo las restricciones SQL deben reflejarse en los tipos y la validación HTTP, por qué las credenciales públicas no sustituyen las políticas RLS y cómo los componentes cliente afectan el renderizado de Next.js. Volvería a usar IA para un proyecto similar, pero como copiloto: primero confirmaría la estructura disponible, revisaría los cambios generados y exigiría que las pruebas, el lint y el build verificaran el resultado antes de darlo por terminado.

## Consideraciones de seguridad y pasos manuales

Las políticas incluidas en `supabase/schema.sql` permiten lectura y escritura anónimas para la demo de la PEC. No son apropiadas para una aplicación pública de producción: antes de publicar datos reales, añade autenticación/roles y restringe las políticas RLS. La publishable key está diseñada para ser pública; nunca incluyas una clave `service_role` en el navegador o en variables `NEXT_PUBLIC_*`.

Antes de usar la persistencia real, el propietario del proyecto aún debe:

1. Verificar que el esquema está instalado y que el rol `anon` tiene los permisos de tabla incluidos en `../supabase/schema.sql` (o ejecutar el `GRANT` indicado si la tabla ya existía).
2. Mantener `.env.local` con la URL y publishable key del proyecto; ese archivo ya está configurado localmente y no debe versionarse.
3. Probar el CRUD en local y configurar las mismas variables en Vercel.
4. Desplegar y revisar las políticas RLS antes de cualquier uso de producción.
