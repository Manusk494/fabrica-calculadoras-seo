# Fábrica de calculadoras

## Arquitectura

| Pieza | Función |
|---|---|
| `src/lib/calculators/<slug>.ts` | Motor de cálculo (funciones puras) |
| `tests/calculators/<slug>.test.ts` | Pruebas con Vitest |
| `src/data/calculators.ts` | Metadatos SEO, campos, FAQs y fuentes |
| `src/lib/calculators/registry.ts` | Mapa de motores |
| `src/data/roadmap.json` | Calculadoras pendientes |
| `src/data/analytics.json` | Datos del dashboard (`/dashboard/`) |
| `scripts/factory.mjs` | Fábrica por lotes (puntuación en `planificador.mjs`) |
| `scripts/sync-gsc.mjs` | Sincronización con Google Search Console |

El sitio es estático (Astro, salida en `dist/`). En Cloudflare Pages: comando `npm run build`, directorio `dist`, Node 22.12 o superior y la variable `SITE_URL` con tu dominio (se usa en canonical, sitemap y `robots.txt`).

## Comandos

```bash
npm run factory:dry                              # propone el próximo lote, sin efectos
npm run factory:run                              # genera 3 y hace 1 push
node scripts/factory.mjs --batch-size 5          # genera 5 sin desplegar
node scripts/factory.mjs --model opus --deploy   # otro modelo
npm run sync:gsc                                 # actualiza analytics.json
npm run sync:gsc -- --enviar-sitemap             # además envía el sitemap
```

`--batch-size` admite de 1 a 10 (por defecto 3); `--model` es `sonnet` por defecto.

## Modo Fábrica en lotes

Requisitos: Claude Code instalado y con sesión iniciada, al menos un commit y el árbol de git limpio.

1. Comprueba que el proyecto base pasa `npm test` y `npm run build`.
2. Por cada calculadora invoca `claude -p` y valida que existan los archivos, pasen tests y build y no se hayan tocado archivos ajenos.
3. Si algo falla, revierte solo esa calculadora (`git checkout -- .` y `git clean -fd`) y sigue.
4. Si todo pasa, crea un commit local.
5. Con `--deploy`, hace un único `git push` de todos los commits pendientes y envía el sitemap.

El plan gratuito de Cloudflare Pages admite **500 builds/mes**. Con 1 o 2 corridas diarias son unos **30–60 builds/mes**. Evitá pushes manuales por cada cambio.

**Permisos:** el agente corre con `--permission-mode bypassPermissions`, es decir, puede ejecutar comandos sin pedir confirmación (se le deniegan `git commit` y `git push`). Usá la fábrica en una máquina o contenedor donde eso sea aceptable.

**Revisión:** tests y build no garantizan que las tasas sean correctas, porque los tests los escribe el mismo agente. Con `--deploy` se publica sin revisión humana; si preferís revisar las fuentes antes, ejecutá sin `--deploy` y hacé `git push` después.

## Conectar Google Search Console

1. Verificá tu dominio como propiedad en Search Console.
2. En Google Cloud, habilitá la *Google Search Console API*, creá una cuenta de servicio y descargá su clave JSON **fuera del repositorio**.
3. Agregá el email de la cuenta de servicio en *Usuarios y permisos* de la propiedad (permiso Completo; Propietario si el envío del sitemap responde 403).
4. Configurá:

```bash
export GSC_CREDENTIALS_PATH=/ruta/segura/cuenta-servicio.json
export GSC_SITE_URL=sc-domain:tudominio.com   # o https://tudominio.com/
npm run sync:gsc
```

Sin esas variables el script muestra instrucciones y no modifica nada. Después de sincronizar, commiteá `analytics.json` antes de correr la fábrica. Tené en cuenta que `/dashboard/` es público (solo lleva `noindex`): los datos reales quedarán visibles para quien conozca la URL.

El ping anónimo de sitemaps de Google está deprecado; por eso el envío usa la API autenticada.

## Optimizar créditos de Claude Pro

- Simulá primero con `factory:dry`: no consume créditos.
- Usá `sonnet` y lotes de 3 a 5.
- El prompt limita archivos a leer y modificar; `.claudeignore` excluye `node_modules/`, `dist/` y el lockfile.
- Si una corrida falla seguido, revisá el motivo antes de repetirla.
