# Respawn Blog

Aplicación fullstack para publicar y consultar reseñas de videojuegos. La interfaz Editorial Gamer en modo claro permite buscar, filtrar y ordenar reseñas, reaccionar con GG y gestionar portadas y contenido mediante Supabase.

## Arquitectura

- **Next.js 16 App Router + React 19:** páginas en `src/app/` y API REST con Route Handlers.
- **TypeScript estricto:** los tipos de la entidad y el esquema Supabase se definen en `src/types/review.ts`.
- **Tailwind CSS 4:** estilos globales en `src/app/globals.css`, con superficies cálidas, detalles bordó y sombras suaves.
- **Tipografía:** DM Sans para UI y Lora para titulares/contenido editorial, cargadas con `next/font/google`.
- **Supabase PostgreSQL:** clientes de navegador/servidor en `src/lib/supabase/`; la API del navegador llama a `/api/reviews`.
- **UI:** cabecera, hero, filtros, tarjetas, formulario, portadas fallback, reacciones y detalle completo en `src/components/`.

## Identidad visual y mejoras

El modo claro sigue una regla visual aproximada 60-30-10: crema papel `#FAF7F2` y superficies blancas (60%), burdeos `#5E192D` y su hover `#43101F` (30%), ámbar `#C88A2B` (10%). El texto principal es carbón `#1C1917` y el secundario gris piedra `#57534E`. El texto carbón sobre ámbar alcanza 5.93:1, el gris secundario sobre papel 7.14:1 y el ámbar oscuro `#875714` usado en titulares sobre crema 5.77:1; todos superan WCAG AA 4.5:1. El ámbar claro se reserva para elementos sobre burdeos. DM Sans se usa en UI y Lora para lectura editorial prolongada.

La interfaz añade ordenación y filtro por formato con contador global; reacciones `▲ GG`; subida de portadas a Storage; y ficha de detalle con fechas, formato, like, edición y borrado. Las diez reseñas actuales tienen un SVG pixel art original con alusiones generales a su videojuego, sin reutilizar personajes, logos ni arte oficial; sus rutas se guardaron en `cover_url`.

El workspace original no incluye la carpeta `respawn-blog/` ni sus componentes/estilos exportados; la carpeta `respawn/` está vacía. Por tanto, esta entrega parte del scaffold Next.js existente y crea una interfaz Respawn nueva basada en la documentación del proyecto. No se han inventado ni atribuido estilos o componentes a una migración literal.

## Requisitos

- Node.js 22 o superior.
- npm.
- Un proyecto Supabase con acceso a SQL Editor.

**Nota sobre el enunciado:** esta implementación usa Next.js Route Handlers y Supabase/PostgreSQL. Aunque incluye React y CRUD conectado, no usa el stack solicitado literalmente de Node.js + Express + MongoDB/Mongoose. Si ese stack es obligatorio para la evaluación, queda pendiente migrar el backend y la persistencia antes de entregar.

## Configuración y ejecución local

Desde la carpeta del proyecto:

```powershell
cd respawn-blog-nextjs-supabase
npm install
```

Usa `.env.example` como plantilla y copia sus variables a `.env.local`, que contiene la configuración local y está ignorado por Git. No copies credenciales reales a archivos versionados:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=tu-clave-publicable
```

El cliente también acepta `NEXT_PUBLIC_SUPABASE_ANON_KEY` como alternativa a la publishable key.

Si PowerShell bloquea `npm.ps1` por la política de ejecución de scripts, ejecuta los comandos npm con `npm.cmd` (por ejemplo, `npm.cmd run dev`).

En un proyecto Supabase nuevo, ejecuta `supabase/schema.sql` en el SQL Editor. Para una base existente, aplica las migraciones incrementales de `supabase/migrations/`. La iteración actual ya aplicó la migración de `review_type`, `likes` y `increment_review_likes` en el proyecto configurado, y asignó covers a las diez reseñas existentes. El esquema define además el bucket público `review-covers` (JPG/PNG/WebP, 3 MB), políticas RLS de demo y permisos CRUD para `anon`. El acceso público de demo no es adecuado para producción; restringe las políticas antes de alojar contenido real.

```powershell
npm run dev
```

Abre `http://localhost:3000`. La plantilla `.env.example` no contiene credenciales válidas; configura tus propias variables en `.env.local`.

## Funcionalidad y API

Todos los handlers usan `NextResponse.json` y devuelven `{ "data": ..., "error": ... }`; GET listado incluye además `total`. Un wrapper global captura excepciones inesperadas y valida URL/clave pública de Supabase antes de procesar cada ruta. El cliente centralizado `src/lib/api-client.ts` lee primero `res.text()`, parsea JSON de forma segura y explica respuestas vacías, HTML, status HTTP y envelopes inválidos sin romper React. La tabla y los tipos siguen las columnas de `public.reviews`: `id`, `title`, `game_title`, `platform`, `genre`, `rating`, `review_type`, `likes`, `summary`, `content`, `cover_url`, `published`, `created_at` y `updated_at`.

| Método y ruta | Resultado |
| --- | --- |
| `GET /api/reviews` | `200`; `sort=newest` (predeterminado), `rating_desc` o `title_asc`; incluye `total`. |
| `GET /api/reviews?platform=PC&search=zelda&published=true&review_type=Guía&sort=rating_desc` | Filtros opcionales: plataforma, búsqueda, estado y formato (`Análisis`, `Primeras horas`, `Guía`, `Opinión`); soporta las tres ordenaciones. |
| `POST /api/reviews` | Crea una reseña; responde `201`. `review_type` opcional (default `Análisis`); `likes` se inicia en `0`. |
| `GET /api/reviews/[id]` | `200` con detalle; `400` para UUID inválido y `404` si no existe. |
| `PUT /api/reviews/[id]` | `200` al reemplazar; `400` para UUID/cuerpo inválido y `404` si no existe. Los campos requeridos son `title`, `game_title`, `platform`, `genre`, `rating`, `summary` y `content`; los metadatos opcionales omitidos se restablecen a `cover_url: null` y `published: true`. |
| `PATCH /api/reviews/[id]` | `{ "action": "like" }` usa incremento RPC; si falta la función, hace fallback `select likes` + `update`. `{ "published": false }` alterna el estado de publicación. |
| `DELETE /api/reviews/[id]` | `200` al borrar; `400` para UUID inválido y `404` si no existe. |

La interfaz muestra estados de carga/error, contador, filtro por formato, ordenación y limpieza de filtros. El cliente normaliza filas previas a la migración y acepta listados anteriores sin `total`; nuevas escrituras requieren las columnas desplegadas. El modal permite URL externa o Storage con previsualización y validación de MIME/tamaño. Las portadas SVG locales son arte original y no dependen de dominios externos.

### Pruebas manuales

Con el servidor local activo y Supabase configurado:

- Importa `tests/reviews.postman.json` en Postman. El POST almacena el UUID en `reviewId`; ejecuta likes/PATCH antes de la eliminación.
- También puedes usar `tests/reviews.http` con una extensión REST Client compatible. Sustituye `@reviewId` por un UUID real para probar detalle, PUT, PATCH y DELETE.
- La batería incluye filtros/ordenación, campos nuevos, PATCH de GG/publicación, rating fuera de rango y UUID inválido.

## Verificación

```powershell
npm exec tsc -- --noEmit
npm run lint
npm run build
```

Durante la iteración se mantuvo el modelo `Database` tipado, el fallback `Suspense` de parámetros dinámicos y la carga desde eventos/estado inicial. Los handlers capturan errores globalmente y preservan el envelope JSON; GG conserva RPC atómico y ofrece fallback cuando la función no está instalada. El cliente no envía service-role key.

## Despliegue en Vercel

- **Frontend:** https://pec05-fullstack.vercel.app
- **API:** https://pec05-fullstack.vercel.app/api/reviews

El 20-12-2026 se comprobó que la página pública carga y que el endpoint GET de la API responde con reseñas desde Supabase. Esto valida disponibilidad y lectura; el CRUD de producción debe probarse con cuidado para no modificar/eliminar datos reales. Para volver a desplegar, configura `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` en Vercel y confirma el esquema.

## Uso de IA y trazabilidad académica

### Herramientas y prompts

Se utilizó GitHub Copilot como asistencia de ingeniería en VS Code, junto con la terminal local para inspección, TypeScript, ESLint y build. El trabajo siguió solicitudes centradas en:

- Implementar Route Handlers Supabase con CRUD, validación de entradas, filtros y formato uniforme de error.
- Adaptar una aplicación App Router con componentes de servidor/cliente y conectar formulario, listado y detalle a la API.
- Revisar TypeScript, reglas de React Hooks y comportamiento de `next build`, y documentar las decisiones y pruebas de la PEC.
- Rediseñar Respawn Blog como Editorial Gamer 60-30-10 y robustecer handlers/cliente HTTP; crear covers SVG pixel art originales y asignarlos a registros sin portada.

### Generación, decisiones y revisión

La IA asistió en el esqueleto de los clientes/tipos/API, la interfaz conectada al CRUD, las pruebas HTTP/Postman y la documentación. Las decisiones revisadas durante el trabajo fueron usar `PUT` como reemplazo completo, leer la clave publicable desde `.env.local` (nunca una service-role key) y validar UUID, campos y rango de puntuación tanto antes de persistir como al consumir respuestas en la UI.

La ausencia del fuente React y de `fonts.css`/`theme.css` fue comprobada en el workspace. Se optó por crear una interfaz nueva en lugar de simular una migración. También se revisaron las guías de Next.js instaladas porque el scaffold usa Next.js 16: sus parámetros de rutas dinámicas son asíncronos, y Cache Components detecta valores de fecha durante el prerenderizado. Los chequeos encontraron actualizaciones síncronas de estado dentro de efectos y una interfaz vacía; se corrigieron moviendo el estado de carga a interacciones/estado inicial y declarando explícitamente la forma de los tipos.

### Reflexión crítica

La IA aceleró especialmente el trabajo repetitivo: definir contratos de endpoints, construir formularios/tarjetas, añadir cobertura de fallback y redactar ejemplos de prueba. En esta iteración se cuidó que el incremento de reacciones fuese atómico, que Storage validara tipo/tamaño antes de subir y que API/tipos/SQL compartieran el contrato `review_type`/`likes`.

Al revisar el código entendí mejor cómo las restricciones SQL deben reflejarse en los tipos y la validación HTTP, por qué las credenciales públicas no sustituyen las políticas RLS y cómo los componentes cliente afectan el renderizado de Next.js. Volvería a usar IA para un proyecto similar, pero como copiloto: primero confirmaría la estructura disponible, revisaría los cambios generados y exigiría que las pruebas, el lint y el build verificaran el resultado antes de darlo por terminado.

## Consideraciones de seguridad y pasos manuales

Las políticas incluidas en `supabase/schema.sql` permiten lectura y escritura anónimas para la demo de la PEC. No son apropiadas para una aplicación pública de producción: antes de publicar datos reales, añade autenticación/roles y restringe las políticas RLS. La publishable key está diseñada para ser pública; nunca incluyas una clave `service_role` en el navegador o en variables `NEXT_PUBLIC_*`.

Antes de desplegar para uso público:

1. Revisa y endurece las políticas RLS y los permisos anónimos según el modelo de autenticación de producción.
2. Configura `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` en los entornos Preview y Production de Vercel.
3. Prueba la subida de archivos a `review-covers` en el despliegue.
4. Verifica las rutas de listado y CRUD después del despliegue.
