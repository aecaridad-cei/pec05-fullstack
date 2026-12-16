<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Respawn Blog — especificación vigente
- Preservar el rediseño **Editorial Gamer claro** con regla 60-30-10: crema `#FAF7F2` (60%), burdeos `#5E192D` (30%) y ámbar `#C88A2B` (10%). Mantener texto carbón/gris piedra en superficies claras; combinar tinta con ámbar (5.93:1), texto secundario con crema (7.14:1) y ámbar oscuro `#875714` con crema (5.77:1). Reservar el ámbar claro para fondos burdeos.
- Usar DM Sans para navegación, controles y UI, y Lora para titulares editoriales y lectura larga mediante `next/font/google`.
- Mantener `reviews.review_type` (`Análisis`, `Primeras horas`, `Guía`, `Opinión`, default `Análisis`) y `reviews.likes` (integer, default `0`) alineados entre tipos, validación, SQL y API.
- El bucket público `review-covers` recibe JPG/PNG/WebP hasta 3 MB desde el cliente con publishable key; no usar `service_role`.
- GET soporta ordenación (`newest`, `rating_desc`, `title_asc`) y filtro de formato. PATCH soporta GG atómico mediante `increment_review_likes` y alternancia de `published`.
- Todos los Route Handlers deben usar respuestas `{ data, error }` con `NextResponse.json` y wrapper de excepciones. El cliente HTTP centralizado lee `res.text()` y parsea JSON de forma segura.
- Portadas ilustradas son SVGs pixel art originales por videojuego, sin reproducir personajes/logotipos. Mantener el fallback para imágenes ausentes/no disponibles y acciones de detalle con confirmación accesible.
