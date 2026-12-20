# PLAN.md — Respawn Blog (Next.js + Supabase)

## 1. Objetivo del proyecto
Desarrollar una aplicación web fullstack con operaciones CRUD al 100% para gestionar reseñas de videojuegos (**Respawn Blog**), partiendo de un prototipo de interfaz creado con Figma Make (`respawn-blog`) y migrándolo a una arquitectura moderna y desplegable con **Next.js (App Router)** y **Supabase (PostgreSQL)**.

## 2. Decisiones de arquitectura y justificación de stack
- **Frontend & API — Next.js (App Router, TypeScript, Tailwind CSS):** Se migra el prototipo inicial de React + Vite a Next.js para unificar vistas, rutas dinámicas (`/reviews/[id]`), renderizado en servidor/cliente y *Route Handlers* (`/api/reviews`), facilitando además el despliegue en Vercel.
- **Backend & Base de Datos — Supabase (PostgreSQL):** Se opta por Supabase como BaaS sobre PostgreSQL en lugar de un servidor Express + MongoDB tradicional para aprovechar tipado relacional estricto, validación a nivel de esquema SQL, panel de gestión y autenticación/seguridad mediante RLS (*Row Level Security*), exponiendo igualmente endpoints REST propios en Next.js (`/api/reviews`) para mantener trazabilidad y pruebas HTTP estándar.
- **Uso crítico de IA:** La IA (Gemini + GitHub Copilot) actúa como copiloto de ingeniería. Todas las salidas generadas son revisadas, probadas manualmente y documentadas en `TASKS.md`, `SKILLS.md` y `README.md`.
- **Iteración UI:** La aplicación adopta una estética Editorial Gamer clara con distribución 60-30-10: papel `#FAF7F2`, burdeos `#5E192D` y ámbar `#C88A2B`. DM Sans cubre UI y Lora la lectura larga; texto carbón sobre ámbar tiene contraste 5.93:1.

## 3. Entidad principal: `reviews` (Reseñas de videojuegos)
Tabla principal en Supabase (`public.reviews`):

| Campo | Tipo SQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Identificador único |
| `title` | `text` | `NOT NULL` | Título del artículo o reseña |
| `game_title` | `text` | `NOT NULL` | Nombre del videojuego |
| `platform` | `text` | `NOT NULL` | Plataforma (`PC`, `PS5`, `Xbox`, `Switch`, `Multiplataforma`) |
| `genre` | `text` | `NOT NULL` | Género (`RPG`, `Acción`, `Indie`, `Aventura`, `Estrategia`, etc.) |
| `rating` | `numeric(3,1)` | `NOT NULL CHECK (rating >= 0 AND rating <= 10)` | Puntuación de 0.0 a 10.0 |
| `review_type` | `text` | `NOT NULL DEFAULT 'Análisis' CHECK (...)` | Análisis, Primeras horas, Guía u Opinión |
| `likes` | `integer` | `NOT NULL DEFAULT 0 CHECK (likes >= 0)` | Reacciones GG incrementadas de forma atómica |
| `summary` | `text` | `NOT NULL` | Extracto breve para tarjetas (`GameCard`) |
| `content` | `text` | `NOT NULL` | Cuerpo completo de la reseña (`ReviewDetailPage`) |
| `cover_url` | `text` | `NULL` | URL de imagen de portada |
| `published` | `boolean` | `NOT NULL DEFAULT true` | Estado de publicación |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Fecha de creación |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Fecha de última edición |

Las portadas se guardan en el bucket público `review-covers` (JPG/PNG/WebP, máximo 3 MB); el campo `cover_url` almacena su URL pública o una URL externa.

## 4. Alcance del CRUD
- **Create (`POST /api/reviews`):** Formulario modal/página para crear nuevas reseñas con validación de campos.
- **Read (`GET /api/reviews` y `GET /api/reviews/[id]`):** Listado por plataforma/búsqueda/formato/estado, ordenación `newest`, `rating_desc`, `title_asc`, total global y vista de detalle completa.
- **Update (`PUT /api/reviews/[id]`):** Edición de una reseña existente precargando sus datos en el formulario.
- **Patch (`PATCH /api/reviews/[id]`):** Incremento atómico de likes mediante RPC y actualización del estado `published`.
- **Delete (`DELETE /api/reviews/[id]`):** Eliminación de reseña con confirmación previa en la interfaz.
- **Portadas:** URL externa o subida real desde `ReviewModal`, con previsualización, validación de tamaño/tipo y fallback pixel art.

## 5. Iteración implementada
- Rediseño global de cabecera, hero, explorador, tarjetas, modal, detalle y footer con una jerarquía editorial, superficies suaves y paleta 60-30-10.
- Filtro y ordenación en vivo con contador `MOSTRANDO X DE Y RESEÑAS` y limpieza de filtros.
- Botón `▲ GG (n)` optimista con persistencia atómica y PATCH para alternar publicación.
- Detalle con portada grande/fallback, puntuación, formato, fechas, like, edición y diálogo de eliminación.
- Pruebas actualizadas en `tests/reviews.http` y `tests/reviews.postman.json`; las migraciones de tabla, RPC y Storage están en `supabase/schema.sql`.
- Endurecer todos los handlers con wrapper global de JSON, validar variables de entorno y usar el cliente `api-client.ts` que maneja respuestas vacías/no JSON/status HTTP.
- Crear diez portadas SVG pixel art originales para los videojuegos del catálogo y asignar las URL relativas a reseñas que tenían `cover_url` vacío.

## 6. Fases de desarrollo
1. **Fase 1 — Preparación y esquema:** Inicializar proyecto Next.js, configurar variables locales en `.env.local` (ignorado por Git) y crear tabla `reviews` en Supabase.
2. **Fase 2 — Capa de datos y API:** Configurar cliente Supabase y crear *Route Handlers* CRUD en `src/app/api/reviews/` con gestión de errores HTTP.
3. **Fase 3 — Migración de UI y conexión CRUD:** Migrar componentes de `respawn-blog` (`GameCard`, `GameTile`, `ReviewModal`, páginas) a Next.js y conectarlos al CRUD real.
4. **Fase 4 — Pruebas y despliegue:** Verificar endpoints con `.http` y `.postman.json`, desplegar en Vercel y documentar errores/aprendizajes en `README.md`.
