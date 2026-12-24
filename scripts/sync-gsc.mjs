#!/usr/bin/env node
/**
 * Sincroniza Google Search Console con src/data/analytics.json usando una cuenta de servicio.
 * Sin dependencias: JWT RS256 con `node:crypto` y `fetch` nativo.
 * Uso: node scripts/sync-gsc.mjs [--enviar-sitemap]
 */
import { createSign } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCOPE = 'https://www.googleapis.com/auth/webmasters';
const API = 'https://www.googleapis.com/webmasters/v3/sites';
const DESTINO = new URL('../src/data/analytics.json', import.meta.url);

export const INSTRUCCIONES = `Google Search Console no está configurado. Para conectarlo:
  1. En Google Cloud, habilitá la "Google Search Console API" y creá una cuenta de servicio.
  2. Descargá su clave JSON y guardala FUERA del repositorio.
  3. En Search Console → Configuración → Usuarios y permisos, agregá el email de la cuenta de servicio
     (permiso "Completo"; "Propietario" si el envío del sitemap responde 403).
  4. Definí las variables de entorno:
       export GSC_CREDENTIALS_PATH=/ruta/segura/cuenta-servicio.json
       export GSC_SITE_URL=sc-domain:tudominio.com   # o https://tudominio.com/
  5. Ejecutá: npm run sync:gsc`;

const b64 = (objeto) => Buffer.from(JSON.stringify(objeto)).toString('base64url');

async function pedir(url, opciones) {
  const respuesta = await fetch(url, { ...opciones, signal: AbortSignal.timeout(30_000) });
  const texto = await respuesta.text();
  if (!respuesta.ok) throw new Error(`Google respondió ${respuesta.status}: ${texto.slice(0, 300)}`);
  return texto ? JSON.parse(texto) : {};
}

async function obtenerToken() {
  const ruta = process.env.GSC_CREDENTIALS_PATH;
  if (!ruta) throw new Error('Falta GSC_CREDENTIALS_PATH.');
  const { client_email, private_key, token_uri = 'https://oauth2.googleapis.com/token' } = JSON.parse(readFileSync(ruta, 'utf8'));
  if (!client_email || !private_key) throw new Error('El JSON no parece ser la clave de una cuenta de servicio.');
  const ahora = Math.floor(Date.now() / 1000);
  const contenido = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: client_email, scope: SCOPE, aud: token_uri, iat: ahora, exp: ahora + 3600 })}`;
  const firma = createSign('RSA-SHA256').update(contenido).sign(private_key, 'base64url');
  const { access_token } = await pedir(token_uri, {
    method: 'POST',
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${contenido}.${firma}` }),
  });
  return access_token;
}

/** Envía (o reenvía) el sitemap a la propiedad de Search Console. */
export async function submitSitemapToGsc(siteUrl, sitemapUrl) {
  const token = await obtenerToken();
  await pedir(`${API}/${encodeURIComponent(siteUrl)}/sitemaps/${encodeURIComponent(sitemapUrl)}`, {
    method: 'PUT',
    headers: { authorization: `Bearer ${token}` },
  });
}

/** Agrupa las filas por calculadora; la posición se pondera por impresiones. */
export function agruparPorSlug(filas) {
  const paginas = new Map();
  for (const { keys, clicks, impressions, position } of filas) {
    const slug = new URL(keys[0]).pathname.match(/^\/calculadoras\/([^/]+)\/?$/)?.[1];
    if (!slug) continue;
    const p = paginas.get(slug) ?? { slug, clics: 0, impresiones: 0, suma: 0 };
    p.clics += clicks;
    p.impresiones += impressions;
    p.suma += position * impressions;
    paginas.set(slug, p);
  }
  return [...paginas.values()].map(({ suma, ...p }) => ({
    ...p,
    posicion: p.impresiones ? Math.round((suma / p.impresiones) * 10) / 10 : 0,
  }));
}

const fecha = (diasAtras) => new Date(Date.now() - diasAtras * 86_400_000).toISOString().slice(0, 10);

async function sincronizar() {
  const { GSC_CREDENTIALS_PATH, GSC_SITE_URL } = process.env;
  if (!GSC_CREDENTIALS_PATH || !GSC_SITE_URL) {
    console.log(`${INSTRUCCIONES}\n\nNo se modificó src/data/analytics.json.`);
    return;
  }
  const token = await obtenerToken();
  // Search Console publica los datos con 2-3 días de demora: ventana de 28 días.
  const periodo = { desde: fecha(30), hasta: fecha(3) };
  const { rows = [] } = await pedir(`${API}/${encodeURIComponent(GSC_SITE_URL)}/searchAnalytics/query`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ startDate: periodo.desde, endDate: periodo.hasta, dimensions: ['page'], rowLimit: 25000 }),
  });
  const datos = {
    isExampleData: false,
    fuente: 'Google Search Console',
    periodo,
    paginas: agruparPorSlug(rows),
  };
  writeFileSync(DESTINO, `${JSON.stringify(datos, null, 2)}\n`);
  console.log(`analytics.json actualizado: ${datos.paginas.length} calculadoras (${periodo.desde} a ${periodo.hasta}).`);

  if (process.argv.includes('--enviar-sitemap')) {
    const { default: config } = await import('../astro.config.mjs');
    const sitemap = new URL('sitemap-index.xml', config.site).href;
    await submitSitemapToGsc(GSC_SITE_URL, sitemap);
    console.log(`Sitemap enviado: ${sitemap}`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  sincronizar().catch((error) => {
    console.error(`Error al sincronizar con Search Console: ${error.message}`);
    process.exitCode = 1;
  });
}
