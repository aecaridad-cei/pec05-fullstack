# SKILLS.md — Prompts y Habilidades Reutilizables con IA

Este documento recoge las técnicas de prompting y patrones utilizados con **Gemini** y **GitHub Copilot** durante el desarrollo del proyecto.

## 1. Definición de arquitectura y esquema SQL
- **Objetivo:** Traducir el diseño visual de Figma Make (`respawn-blog`) a un modelo relacional válido en Supabase y planificar la migración a Next.js.
- **Prompt utilizado:**
  > "Analiza la estructura de componentes de respawn-blog (GameCard, ReviewModal, ReviewDetailPage) y genera el esquema SQL en PostgreSQL para Supabase de la tabla `reviews`, incluyendo tipos estrictos, restricciones CHECK para el rating (0-10) y políticas RLS básicas para permitir operaciones CRUD durante el desarrollo."

## 2. Generación de Route Handlers CRUD en Next.js
- **Objetivo:** Construir endpoints REST limpios y tipados en Next.js App Router conectados a Supabase.
- **Prompt utilizado:**
  > "Siguiendo las reglas de AGENTS.md, crea `src/app/api/reviews/route.ts` (GET listado con filtro opcional por plataforma/búsqueda y POST creación) y `src/app/api/reviews/[id]/route.ts` (GET detalle, PUT actualización y DELETE borrado) usando `@supabase/supabase-js`, validación de campos obligatorios y manejo explícito de errores HTTP."

## 3. Migración de componentes Vite/React a Next.js App Router
- **Objetivo:** Adaptar los componentes visuales de `respawn-blog` sin romper estilos ni animaciones.
- **Prompt utilizado:**
  > "Migra los componentes `GameCard`, `ReviewModal` y `ReviewsPage` de React+Vite a Next.js App Router con TypeScript. Separa Server y Client Components correctamente, reemplaza react-router o navegación por estado con `next/link` / `useRouter`, y conecta el formulario de `ReviewModal` tanto para crear (`POST`) como para editar (`PUT`) reseñas."

## 4. Auditoría, depuración y generación de pruebas
- **Objetivo:** Detectar fallos generados por la IA (ej. imports de Vite incompatibles, problemas de hidratación o políticas RLS bloqueando escrituras) y crear batería de pruebas.
- **Prompt utilizado:**
  > "Revisa los errores de compilación de `npm run build` en Next.js, corrige problemas de tipos o directivas `'use client'`, y genera un archivo `tests/reviews.http` y una colección `tests/reviews.postman.json` para probar todo el flujo CRUD."

## 5. Iteración Pixel Art Brutalista y operaciones Supabase
- **Objetivo:** Implementar formatos, ordenación, reacciones, portadas Storage y detalle accionable.
- **Prompt utilizado:**
  > "Mantén las mejoras fullstack de Respawn Blog: `review_type`, `likes`, ordenación/filtro con contador, PATCH atómico, subida segura de portadas y detalle con GG/editar/eliminar. Actualiza pruebas y documentación y verifica TypeScript, lint y build."
- **Ajustes técnicos revisados:** usar RPC SQL `increment_review_likes` para evitar actualizaciones perdidas por concurrencia; usar `<img onError>`/fallback CSS para URLs externas; restringir MIME/tamaño de imagen; conservar `{ data, error }` y agregar el total de catálogo al GET.

## 6. API robusta, estilo editorial y arte original
- **Objetivo:** Evitar errores genéricos de formato JSON y dar una identidad legible editorial con coberturas ilustradas propias.
- **Prompt utilizado:**
  > "Envuelve todos los Route Handlers para que siempre devuelvan `NextResponse.json({ data, error })`, valida URL/clave pública Supabase al inicio y usa un cliente HTTP que lea `res.text()` antes de parsear JSON. Si el RPC de likes no existe, usa fallback de lectura y actualización con errores JSON claros. Rediseña la UI con regla 60-30-10, crema `#FAF7F2`, burdeos `#5E192D`, ámbar `#C88A2B`, DM Sans y Lora; crea covers pixel art originales con alusiones generales a cada videojuego, sin copiar arte o logotipos oficiales."
- **Verificación:** contrastes de texto de la paleta con cálculo WCAG, smoke GET del catálogo y validación de TypeScript/lint/build.
