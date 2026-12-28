import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { scriptConsentimiento, usarAnalitica } from '../src/lib/analytics';

const id = 'G-CCFQR8H48L';

function entorno(inicial?: string, bloquear = false) {
  const datos = new Map<string, string>();
  if (inicial !== undefined) datos.set('cookie_consent_v1', inicial);
  const scripts: { src?: string; async?: boolean }[] = [];
  const orden: string[] = [];
  const cookiesEscritas: string[] = [];
  const listeners: Record<string, ((e: any) => void)[]> = {};
  const dataLayer: any[] = [];
  const push = dataLayer.push.bind(dataLayer);
  dataLayer.push = (...args: any[]) => {
    orden.push(Array.from(args[0]).slice(0, 2).join(':'));
    return push(...args);
  };
  const window: any = {
    dataLayer,
    localStorage: {
      getItem(k: string) { if (bloquear) throw new Error('bloqueado'); return datos.get(k) ?? null; },
      setItem(k: string, v: string) { if (bloquear) throw new Error('bloqueado'); datos.set(k, v); },
    },
    addEventListener(tipo: string, fn: (e: any) => void) { (listeners[tipo] ??= []).push(fn); },
    dispatchEvent() {},
  };
  window.window = window;
  const document = {
    createElement() { return {}; },
    head: { appendChild(s: { src?: string }) { scripts.push(s); orden.push('cargar:gtag.js'); } },
    get cookie() { return '_ga=1; _ga_CCFQR8H48L=2; otra=3'; },
    set cookie(v: string) { cookiesEscritas.push(v); },
  };
  runInNewContext(scriptConsentimiento(id), {
    window, dataLayer, document, location: { hostname: 'ejemplo.workers.dev' },
    Event: class {}, Date,
  });
  const eventos = () => dataLayer.map((e) => Array.from(e));
  return { window, datos, scripts, orden, eventos, cookiesEscritas, listeners };
}

const denegado = {
  ad_storage: 'denied', ad_user_data: 'denied',
  ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500,
};

describe('consentimiento de cookies y GA4', () => {
  it.each([undefined, 'rejected', 'valor-invalido'])('no carga GA4 sin consentimiento (%s)', (inicial) => {
    const e = entorno(inicial);
    expect(e.eventos()).toEqual([['consent', 'default', denegado]]);
    expect(e.scripts).toHaveLength(0);
    expect(e.window['ga-disable-' + id]).toBe(true);
  });

  it('carga GA4 después del consentimiento guardado, manteniendo denegada la publicidad', () => {
    const e = entorno('accepted');
    expect(e.eventos().slice(0, 2)).toEqual([
      ['consent', 'default', denegado],
      ['consent', 'update', { analytics_storage: 'granted' }],
    ]);
    expect(e.orden.map((o) => o.startsWith('js:') ? 'js' : o)).toEqual(['consent:default', 'consent:update', 'js', 'config:' + id, 'cargar:gtag.js']);
    expect(e.eventos()[2]![0]).toBe('js');
    expect(e.scripts).toEqual([{ async: true, src: 'https://www.googletagmanager.com/gtag/js?id=' + id }]);
    expect(e.window['ga-disable-' + id]).toBe(false);
  });

  it('guarda la elección, carga GA4 una sola vez y permite retirar el consentimiento', () => {
    const e = entorno();
    e.window.__actualizarConsentimientoCookies('rejected');
    expect(e.datos.get('cookie_consent_v1')).toBe('rejected');
    expect(e.scripts).toHaveLength(0);

    e.window.__actualizarConsentimientoCookies('accepted');
    e.window.__actualizarConsentimientoCookies('accepted');
    expect(e.datos.get('cookie_consent_v1')).toBe('accepted');
    expect(e.scripts).toHaveLength(1);

    e.window.__actualizarConsentimientoCookies('rejected');
    expect(e.datos.get('cookie_consent_v1')).toBe('rejected');
    expect(e.eventos().at(-1)).toEqual(['consent', 'update', {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied',
    }]);
    expect(e.window['ga-disable-' + id]).toBe(true);
    expect(e.cookiesEscritas.some((c) => c.startsWith('_ga='))).toBe(true);
    expect(e.cookiesEscritas.some((c) => c.startsWith('otra='))).toBe(false);

    e.window.__actualizarConsentimientoCookies('accepted');
    expect(e.scripts).toHaveLength(1);
    expect(e.window['ga-disable-' + id]).toBe(false);
  });

  it('funciona sin romper la página si localStorage está bloqueado', () => {
    const e = entorno(undefined, true);
    expect(e.scripts).toHaveLength(0);
    e.window.__actualizarConsentimientoCookies('accepted');
    expect(e.scripts).toHaveLength(1);
    e.window.__actualizarConsentimientoCookies('rejected');
    expect(e.window.__leerConsentimientoCookies()).toBe('rejected');
  });

  it('sincroniza la retirada del consentimiento entre pestañas', () => {
    const e = entorno('accepted');
    e.datos.set('cookie_consent_v1', 'rejected');
    e.listeners.storage![0]!({ key: 'cookie_consent_v1' });
    expect(e.window.__leerConsentimientoCookies()).toBe('rejected');
    expect(e.window['ga-disable-' + id]).toBe(true);
  });

  it('excluye el dashboard y las páginas noindex', () => {
    expect(usarAnalitica('/', false)).toBe(true);
    expect(usarAnalitica('/dashboard/', false)).toBe(false);
    expect(usarAnalitica('/dashboard', false)).toBe(false);
    expect(usarAnalitica('/dashboard.html', false)).toBe(false);
    expect(usarAnalitica('/otra/', true)).toBe(false);
  });

  it('incluye el banner y las preferencias solo bajo la misma condición', () => {
    const layout = readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
    const banner = readFileSync(new URL('../src/components/BannerCookies.astro', import.meta.url), 'utf8');
    expect(layout).toContain('usarAnalitica(Astro.url.pathname, noindex)');
    expect(layout).toContain('{mostrarCookies && <BannerCookies />}');
    expect(layout).toContain('Preferencias de cookies');
    expect(banner).toContain('role="dialog"');
    expect(banner).toContain('href="/privacidad/"');
    expect(banner).toContain('>Rechazar</button>');
    expect(banner).toContain('>Aceptar</button>');
  });
});
