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
- Preservar el rediseño **Pixel Art Brutalista en modo claro** con papel `#FFF9ED`, cuadrícula de 24 px, bordes azul tinta `#172B3A` de 3 px, sombras duras y acentos retro suaves (`#E6BD63`, `#83C5BE`, `#D99AAF`, `#A8C99A`, `#D98B70`). Mantener texto con contraste WCAG AA mínimo 4.5:1.
- Usar Silkscreen en titulares/controles y Space Mono en texto/formularios mediante `next/font/google`.
- Mantener `reviews.review_type` (`Análisis`, `Primeras horas`, `Guía`, `Opinión`, default `Análisis`) y `reviews.likes` (integer, default `0`) alineados entre tipos, validación, SQL y API.
- El bucket público `review-covers` recibe JPG/PNG/WebP hasta 3 MB desde el cliente con publishable key; no usar `service_role`.
- GET soporta ordenación (`newest`, `rating_desc`, `title_asc`) y filtro de formato. PATCH soporta GG atómico mediante `increment_review_likes` y alternancia de `published`.
- Todas las vistas deben mantener el fallback pixel art para portadas ausentes/no disponibles y acciones de detalle con confirmación accesible.
