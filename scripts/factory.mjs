#!/usr/bin/env node
/**
 * Modo Fábrica: genera un lote de calculadoras con Claude Code, valida cada una,
 * crea un commit local por calculadora y (con --deploy) hace UN solo push por lote.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { paisesInfo, planificar } from './planificador.mjs';
import { INSTRUCCIONES, submitSitemapToGsc } from './sync-gsc.mjs';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8');
const salir = (mensaje) => {
  console.error(mensaje);
  process.exit(1);
};

let opciones;
try {
  // Modo estricto: una bandera mal escrita (p. ej. --dryrun) nunca dispara una ejecución real.
  ({ values: opciones } = parseArgs({
    options: {
      'dry-run': { type: 'boolean', default: false },
      'batch-size': { type: 'string', default: '3' },
      deploy: { type: 'boolean', default: false },
      model: { type: 'string', default: 'sonnet' },
    },
  }));
} catch (error) {
  salir(`Argumentos no válidos: ${error.message}`);
}
const tamano = Number(opciones['batch-size']);
if (!Number.isInteger(tamano) || tamano < 1 || tamano > 10) salir('--batch-size debe ser un entero entre 1 y 10.');

const analytics = JSON.parse(leer('src/data/analytics.json'));
const roadmap = JSON.parse(leer('src/data/roadmap.json'));
const registro = [...leer('src/data/calculators.ts').matchAll(/slug:\s*['"]([^'"]+)['"],\s*pais:\s*['"]([A-Z]{2})['"]/g)]
  .map(([, slug, pais]) => ({ slug, pais }));
const pendientes = roadmap.filter(
  ({ slug }) => !registro.some((c) => c.slug === slug) && !existsSync(new URL(`../src/lib/calculators/${slug}.ts`, import.meta.url)),
);
const lote = planificar({ pendientes, registro, analytics, tamano });

if (!lote.length) {
  console.log('No quedan calculadoras pendientes en src/data/roadmap.json.');
  process.exit(0);
}

if (opciones['dry-run']) {
  console.log('SIMULACIÓN: no se invoca a Claude Code ni se hacen commits o push.');
  if (analytics.isExampleData) console.log('Aviso: la puntuación usa datos de ejemplo (Search Console sin conectar).');
  console.log(`Lote propuesto: ${lote.length} de ${pendientes.length} pendientes. Modelo: ${opciones.model}.`);
  for (const [i, c] of lote.entries()) {
    const p = paisesInfo[c.pais];
    console.log(`\n${i + 1}. ${c.titulo} — ${p?.nombre ?? c.pais} (${p?.variante ?? 'es'}, ${p?.moneda ?? '?'}) · ${c.puntos} puntos`);
    console.log(`   src/lib/calculators/${c.slug}.ts`);
    console.log(`   tests/calculators/${c.slug}.test.ts`);
    console.log('   + entrada en src/data/calculators.ts y registro en src/lib/calculators/registry.ts');
  }
  console.log(`\nPlan de deploy: ${lote.length} commits locales → 1 solo push → 1 build en Cloudflare Pages.`);
  console.log(`Builds ahorrados frente a desplegar una por una: ${lote.length - 1} (cupo gratuito: 500 al mes).`);
  console.log(`El push solo se hace con --deploy${opciones.deploy ? ' (incluido; omitido por la simulación)' : ''}.`);
  process.exit(0);
}

const win = process.platform === 'win32';
function ejecutar(comando, args, extra = {}) {
  return spawnSync(comando, args, { cwd: RAIZ, encoding: 'utf8', stdio: 'inherit', ...extra });
}
function git(...args) {
  const r = ejecutar('git', args, { stdio: 'pipe' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')} falló: ${r.stderr?.trim()}`);
  return r.stdout.trimEnd();
}
const npm = (...args) => ejecutar('npm', args, { shell: win }).status === 0;
const validar = () => npm('test') && npm('run', 'build');
const cambios = () => git('status', '--porcelain', '--untracked-files=all', '--no-renames').split('\n').filter(Boolean);

// Salvaguardas: la reversión usa `git clean -fd`, que borraría todo lo que no esté commiteado.
if (ejecutar('git', ['rev-parse', '--verify', 'HEAD'], { stdio: 'ignore' }).status !== 0) {
  salir('El repositorio no tiene commits. Creá el inicial antes de usar la fábrica:\n  git add -A && git commit -m "Commit inicial"');
}
if (realpathSync(git('rev-parse', '--show-toplevel')) !== realpathSync(RAIZ)) {
  salir('El proyecto debe ser la raíz de su propio repositorio git.');
}
if (cambios().length) salir('Hay cambios sin commitear. Hacé commit o guardalos (git stash -u) antes de ejecutar la fábrica.');
console.log('Verificando que el proyecto base pasa tests y build…');
if (!validar()) salir('El proyecto base ya falla: corregilo antes de generar calculadoras (no se consumieron créditos).');

function construirPrompt({ slug, pais, titulo }) {
  return `Crea la calculadora "${titulo}" (${paisesInfo[pais]?.nombre ?? pais}, slug "${slug}"). Sigue CLAUDE.md. Cambia solo:
1. src/lib/calculators/${slug}.ts: motor de funciones puras, con fuentes oficiales y año de vigencia en comentarios.
2. tests/calculators/${slug}.test.ts: casos normales y borde, con valores calculados a mano.
3. src/data/calculators.ts: una entrada (slug y pais primero, mismo formato que las existentes) con SEO, campos, secciones, FAQs y fuentes en español del país.
4. src/lib/calculators/registry.ts (y export en index.ts): registra el motor.
Verifica tasas y topes vigentes en sitios oficiales. Si no puedes verificarlos, no inventes: no crees ningún archivo y explica por qué.
Para ahorrar créditos, lee solo utils y una calculadora de ejemplo; no leas node_modules, dist ni package-lock.json. No hagas commit ni push.`;
}

/** Devuelve null si la calculadora está completa y validada; si no, el motivo del rechazo. */
function generar(calc, base) {
  const { slug } = calc;
  const r = ejecutar('claude', [
    '-p', construirPrompt(calc),
    '--model', opciones.model,
    '--output-format', 'text',
    '--permission-mode', 'bypassPermissions',
    // Las reglas de denegación rigen aun con bypassPermissions: el push lo controla solo este script.
    '--disallowedTools', 'Bash(git push:*)', 'Bash(git commit:*)',
  ], { stdio: ['ignore', 'inherit', 'inherit'], timeout: 20 * 60_000 });
  if (r.error?.code === 'ENOENT') salir('No se encontró el comando `claude`. Instalá Claude Code e iniciá sesión.');
  if (r.status !== 0) return 'Claude Code terminó con error o superó los 20 minutos';

  // Si el agente hubiera commiteado igualmente, se deshace el commit y se conservan los archivos.
  git('reset', '-q', base);
  const motor = `src/lib/calculators/${slug}.ts`;
  const test = `tests/calculators/${slug}.test.ts`;
  const completa =
    [motor, test].every((f) => existsSync(new URL(`../${f}`, import.meta.url))) &&
    [leer('src/data/calculators.ts'), leer('src/lib/calculators/registry.ts')].every((t) => t.includes(slug));
  if (!completa) return 'faltan archivos, la entrada o el registro';
  if (!validar()) return 'fallaron los tests o el build';

  const permitidos = [motor, test, 'src/data/calculators.ts', 'src/lib/calculators/registry.ts', 'src/lib/calculators/index.ts'];
  const ajenos = cambios().map((l) => l.slice(3)).filter((f) => !permitidos.includes(f));
  return ajenos.length ? `modificó archivos fuera de alcance: ${ajenos.join(', ')}` : null;
}

const aprobadas = [];
const revertidas = [];
for (const [i, calc] of lote.entries()) {
  console.log(`\n=== [${i + 1}/${lote.length}] ${calc.slug} ===`);
  const base = git('rev-parse', 'HEAD');
  const motivo = generar(calc, base);
  if (motivo) {
    git('reset', '-q', base);
    git('checkout', '--', '.');
    git('clean', '-fd');
    revertidas.push(`${calc.slug}: ${motivo}`);
    console.log(`Revertida (${motivo}).`);
  } else {
    git('add', '-A');
    git('commit', '-q', '-m', `feat: calculadora ${calc.slug}`);
    aprobadas.push(calc.slug);
    console.log('Aprobada: commit local creado.');
  }
}

/** Commits locales que todavía no están en origin. */
function sinPublicar() {
  const rama = git('rev-parse', '--abbrev-ref', 'HEAD');
  const remota = `refs/remotes/origin/${rama}`;
  const existe = ejecutar('git', ['rev-parse', '--verify', '-q', remota], { stdio: 'ignore' }).status === 0;
  return Number(git('rev-list', '--count', existe ? `${remota}..HEAD` : 'HEAD'));
}

async function desplegar() {
  if (!opciones.deploy) return 'no solicitado (usá --deploy)';
  if (!git('remote').split('\n').includes('origin')) return 'omitido: no existe el remoto "origin"';
  if (!sinPublicar()) return 'omitido: no hay commits nuevos';
  if (ejecutar('git', ['push', 'origin', 'HEAD']).status !== 0) {
    process.exitCode = 1;
    return 'FALLÓ el push; los commits siguen en local';
  }
  const { GSC_CREDENTIALS_PATH, GSC_SITE_URL } = process.env;
  if (!GSC_CREDENTIALS_PATH || !GSC_SITE_URL) {
    console.log(`\nSitemap no notificado: el ping anónimo de Google está deprecado.\n${INSTRUCCIONES}`);
    return '1 push realizado (sitemap sin notificar)';
  }
  try {
    const { default: config } = await import('../astro.config.mjs');
    await submitSitemapToGsc(GSC_SITE_URL, new URL('sitemap-index.xml', config.site).href);
    return '1 push realizado y sitemap enviado a Search Console';
  } catch (error) {
    return `1 push realizado; no se pudo enviar el sitemap (${error.message})`;
  }
}

const deploy = await desplegar();
console.log('\n=== Resumen del lote ===');
console.log(`Aprobadas (${aprobadas.length}): ${aprobadas.join(', ') || 'ninguna'}`);
console.log(`Revertidas (${revertidas.length}): ${revertidas.join('; ') || 'ninguna'}`);
console.log(git('remote').split('\n').includes('origin')
  ? `Commits locales pendientes de publicar: ${sinPublicar()}`
  : `Commits locales creados en este lote: ${aprobadas.length}`);
console.log(`Deploy del lote: ${deploy}`);
