# Fábrica Autónoma de Calculadoras Financieras y Fiscales (SEO en Español)

## Reglas de Idioma y Calidad
- Todo el código visible al usuario, etiquetas UI, textos SEO, preguntas frecuentes (FAQs), dashboard y documentación deben estar en **español natural** (adaptado al país correspondiente: Latinoamérica y España).
- Precisión matemática estricta: cada calculadora debe implementar su motor de cálculo como funciones puras en TypeScript bajo `src/lib/calculators/<slug>.ts` con pruebas unitarias en Vitest (`tests/calculators/<slug>.test.ts`).
- Toda fórmula fiscal o financiera debe incluir referencias explícitas a fuentes oficiales (ej. BPS/DGI Uruguay, BCRA Argentina, SAT/IMSS México, AEAT/Seguridad Social España) y la fecha/año de vigencia de los parámetros utilizados.
- No inventar datos de tráfico: los datos iniciales del dashboard deben marcarse claramente como datos de ejemplo hasta conectar Google Search Console.

## Optimización de Créditos (Claude Pro)
- Preferir respuestas concisas, diffs mínimos y cambios acotados al alcance pedido.
- NUNCA leer ni inspeccionar `node_modules/`, `dist/`, `.astro/` ni `package-lock.json`.
- Arquitectura **data-driven**: toda nueva calculadora se agrega creando:
  1. Motor puro en `src/lib/calculators/<slug>.ts`
  2. Tests unitarios en `tests/calculators/<slug>.test.ts`
  3. Entrada declarativa en `src/data/calculators.ts` (metadatos SEO, país, categoría, campos, FAQs, fuentes oficiales)
  4. Registro del motor en el componente interactivo / mapa de motores sin duplicar layouts ni boilerplate.
- Reutilizar el layout base (`src/layouts/BaseLayout.astro`), el componente SEO (`src/components/SeoHead.astro`) y el renderizador de calculadoras.

## Arquitectura Técnica y Deploy (Cloudflare Pages Free Tier)
- **Framework**: Astro (sitio estático ultrarrápido, `output: "static"`, salida en `dist/`, desplegado en **Cloudflare Pages** plan gratuito y compatible también con Vercel).
- **Límite de builds de Cloudflare Pages (500 builds/mes)**:
  - NUNCA hacer `git push` ni deploy por cada calculadora individual.
  - **Modo Fábrica en lotes**: `scripts/factory.mjs` agrupa nuevas calculadoras localmente (`--batch-size`, por defecto 3 a 5 calculadoras por lote), valida cada una con `npm test` y `npm run build` (revirtiendo solo la que falle sin romper el lote), acumula commits locales limpios y ejecuta **UN solo `git push` por lote** (1 a 2 veces al día = ~30–60 builds/mes, muy por debajo del tope de 500/mes) + 1 notificación de sitemap a Google.
- **SEO Técnico**:
  - Meta tags dinámicos por página (`<title>`, `description`, `canonical`, `hreflang`, Open Graph, Twitter Cards).
  - Sitemap automático (`@astrojs/sitemap`) y `public/robots.txt`.
  - Schema Markup JSON-LD: `WebApplication`, `FAQPage` y `BreadcrumbList` en cada calculadora.
- **Tests**: Vitest (`npm test`).
- **Build**: `npm run build` (debe pasar con 0 errores).
- **Dashboard**: `/dashboard` leyendo `src/data/analytics.json` + script `scripts/sync-gsc.mjs`.

## Restricciones
- No crear cuentas pagas ni usar servicios de pago.
- Mantener dependencias mínimas y livianas para tiempos de carga instantáneos (Core Web Vitals).
