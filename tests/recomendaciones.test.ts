import { describe, expect, it } from 'vitest';
import {
  afiliadosActivos, categoriasPorSlug, obtenerRecomendaciones, recomendaciones, type Recomendacion,
} from '../src/data/recomendaciones';

const slugs = Object.keys(categoriasPorSlug);
const uy = 'uruguay-cobro-exterior-usd';

const prueba = (id: string, extra: Partial<Recomendacion> = {}): Recomendacion => ({
  id, categoria: 'billetera-usd', pais: 'UY', titulo: id, texto: 'Prueba', textoEnlace: 'Ver',
  url: 'https://example.com/', activo: true, ...extra,
});

describe('recomendaciones', () => {
  it('están apagadas y sin enlaces', () => {
    expect(afiliadosActivos).toBe(false);
    expect(recomendaciones).toHaveLength(30);
    expect(recomendaciones.every((r) => r.activo === false && r.url === null)).toBe(true);
  });

  it('admite varias categorías por calculadora', () => {
    expect(slugs).toHaveLength(10);
    expect(categoriasPorSlug[uy]).toEqual(['facturacion-contable', 'billetera-usd']);
  });

  it('con el interruptor apagado no devuelve nada', () => {
    for (const slug of slugs) {
      expect(obtenerRecomendaciones(slug, 'UY')).toEqual([]);
      expect(obtenerRecomendaciones(slug, 'UY', { lista: [prueba('a')] })).toEqual([]);
    }
  });

  it('activas, filtra por país, categoría, estado y URL https', () => {
    const lista = [
      prueba('billetera'),
      prueba('facturacion', { categoria: 'facturacion-contable' }),
      prueba('otro-pais', { pais: 'AR' }),
      prueba('inactiva', { activo: false }),
      prueba('sin-url', { url: null }),
      prueba('http', { url: 'http://example.com/' }),
    ];
    const ids = (slug: string) => obtenerRecomendaciones(slug, 'UY', { activos: true, lista }).map((r) => r.id);
    expect(ids(uy)).toEqual(['billetera', 'facturacion']);
    expect(ids('freelance-comparador-comisiones-cobro-internacional')).toEqual(['billetera']);
    expect(ids('slug-desconocido')).toEqual([]);
  });

  it('asigna categorías a las 5 calculadoras de e-commerce, todas apagadas', () => {
    const tienda = {
      'ecommerce-precio-de-venta-margen': ['plataforma-ecommerce', 'pasarela-pago', 'facturacion-contable'],
      'ecommerce-roas-minimo-punto-equilibrio': ['marketing-ads'],
      'ecommerce-tienda-propia-vs-marketplace': ['plataforma-ecommerce', 'logistica'],
      'ecommerce-cuanto-cobrar-para-recibir-neto': ['pasarela-pago'],
      'ecommerce-envio-gratis-ticket-minimo': ['logistica', 'plataforma-ecommerce'],
    };
    expect(afiliadosActivos).toBe(false);
    expect(recomendaciones.some((r) => r.activo === true || r.url !== null)).toBe(false);
    for (const [slug, categorias] of Object.entries(tienda)) {
      expect(categoriasPorSlug[slug]).toEqual(categorias);
      for (const pais of ['UY', 'AR', 'MX', 'CO', 'ES'] as const) {
        expect(obtenerRecomendaciones(slug, pais)).toEqual([]);
      }
    }
  });
});
