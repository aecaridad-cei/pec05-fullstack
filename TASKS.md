# TASKS.md — Seguimiento del Proyecto Respawn Blog

## Pendiente manual
- [ ] Verificar la subida de un archivo al bucket `review-covers` en el entorno de despliegue.
- [x] Desplegar la aplicación en Vercel y verificar frontend público y respuesta GET de la API; documentar ambas URLs en `README.md`.
- [ ] Revisar y endurecer las políticas RLS antes de usar datos reales o habilitar el servicio públicamente.

## Verificado en el proyecto Supabase
- Migración aditiva aplicada: `review_type`, `likes` y RPC `increment_review_likes`.
- Catálogo remoto: 10 reseñas, campos nuevos no nulos y 10 portadas pixel art asignadas.
- `GET /api/reviews` responde `200` con `{ data, error }` y 10 resultados.

## Hecho
- [x] Definir la arquitectura, alcance de `reviews` y migración a Next.js + Supabase (`PLAN.md`).
- [x] Redactar las reglas de contexto del proyecto (`AGENTS.md`) y prompts reutilizables (`SKILLS.md`).
- [x] Configurar el scaffold Next.js App Router, TypeScript estricto, Tailwind y variables locales Supabase en `respawn-blog-nextjs-supabase/.env.local` (ignorado por Git).
- [x] Definir tipos de `reviews` alineados con `supabase/schema.sql` y clientes tipados de Supabase para navegador y servidor.
- [x] Implementar `GET`/`POST /api/reviews` y `GET`/`PUT`/`DELETE /api/reviews/[id]`, filtros `platform`/`search`/`published`, validación y JSON `{ data, error }`.
- [x] Crear interfaz Respawn responsive conectada a la API: listado, filtros, estados de carga/error, formulario de alta/edición, borrado confirmado y detalle dinámico.
- [x] Ajustar colección Postman y solicitudes HTTP para los endpoints, filtros, validaciones y ciclo CRUD.
- [x] Documentar arquitectura, configuración, despliegue, uso de IA y reflexión crítica en `respawn-blog-nextjs-supabase/README.md`.
- [x] Confirmar que no hay fuente `respawn-blog/` ni componentes/estilos exportados disponibles; se construyó una interfaz nueva en lugar de atribuir una migración literal.
- [x] Verificar `npm exec tsc -- --noEmit`, `npm run lint` y `npm run build`; corregir el prerenderizado del footer y añadir un fallback `Suspense` a los parámetros dinámicos para Next.js 16.
- [x] Ejecutar pruebas smoke HTTP: filtros y UUID/rating/campos inválidos devuelven `400`; sin credenciales Supabase, el listado devuelve `500` con `{ data, error }` explícito.
- [x] Conectar la aplicación a `.env.local` con la publishable key y verificar lectura (HTTP 200) y creación (HTTP 201) contra Supabase.
- [x] Crear y publicar diez reseñas ficticias etiquetadas; verificar que aparecen en la API y en la ruta `/reviews`.
- [x] Rediseñar todas las vistas con identidad Pixel Art Brutalista clara, fuente pixelada/monoespaciada, papel cuadriculado, paleta arcade, sombras duras y fallback pixel art.
- [x] Añadir `review_type`/`likes` al modelo, validación y SQL; GET filtra formato, ordena y devuelve el total global.
- [x] Implementar PATCH para GG mediante RPC atómico y para alternar `published`; conectar botones optimistas a tarjetas y detalle.
- [x] Añadir subida y previsualización de portadas en el modal, validación JPG/PNG/WebP de 3 MB y configuración de bucket `review-covers`.
- [x] Completar `/reviews/[id]` con datos de juego, nota, fechas, like, modal de edición y diálogo de borrado.
- [x] Actualizar pruebas HTTP/Postman, instrucciones de agente, plan, prompts y README para la iteración.
- [x] Ejecutar `npm exec tsc -- --noEmit`, `npm run lint` y `npm run build`; TypeScript, ESLint y build de producción finalizan sin errores.
- [x] Hacer compatible el cliente con respuestas/filas anteriores al despliegue de `review_type`, `likes` y `total`; sustituir el error genérico por diagnósticos de contrato.
- [x] Sustituir los colores neón por acentos retro suaves y verificar que texto tinta sobre papel, blanco y acentos supera WCAG AA para texto normal.
- [x] Blindar GET/POST/PUT/PATCH/DELETE con captura global y `NextResponse.json`; validar claves públicas Supabase antes de procesar cada ruta.
- [x] Centralizar fetch/parsing en `api-client.ts`, con lectura de texto, control de JSON vacío/HTML, status HTTP y forma `{ data, error }`.
- [x] Añadir fallback al incremento GG cuando `increment_review_likes` no exista y errores JSON que indican migraciones ausentes.
- [x] Rediseñar hacia Editorial Gamer 60-30-10 (crema, burdeos, ámbar) con DM Sans/Lora y contraste medido superior a WCAG AA.
- [x] Crear diez covers SVG pixel art originales, actualizar `cover_url` de los diez juegos del catálogo que estaban vacíos y verificar que las referencias coinciden.
- [x] Corregir el contraste del titular de listado: el ámbar oscuro `#875714` sobre crema cumple WCAG AA (5.77:1); el ámbar claro queda reservado para fondos burdeos.
