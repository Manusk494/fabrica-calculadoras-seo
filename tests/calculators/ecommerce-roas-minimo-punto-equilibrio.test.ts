import { describe, expect, it } from 'vitest';
import { calcularRoas, type EntradaRoas } from '../../src/lib/calculators/ecommerce-roas-minimo-punto-equilibrio';
import { motores } from '../../src/lib/calculators/registry';
import { calculadoras } from '../../src/data/calculators';

const base: EntradaRoas = {
  precio: 125, costoVariable: 60, iva: 25, comision: 4, comisionFija: 5, recargoAds: 20, cpa: 15, costosFijos: 1200, tipoCambio: 40,
};
const calc = (extra: Partial<EntradaRoas> = {}) => calcularRoas({ ...base, ...extra });
const ficha = calculadoras.find((c) => c.slug === 'ecommerce-roas-minimo-punto-equilibrio')!;
const iniciales = Object.fromEntries(ficha.campos.map((c) => [c.id, c.valor]));
const motor = motores['ecommerce-roas-minimo-punto-equilibrio']!;

describe('ROAS mínimo y punto de equilibrio', () => {
  it('calcula ROAS, CPA y equilibrio', () => {
    // MC = 100 - 60 - 10 = 30; CPA máx = 30 / 1,2 = 25; tras anuncios = 30 - 18 = 12.
    expect(calc()).toEqual({
      roasMinimo: 5, roasMinimoSinIva: 4, cpaMaximo: 25, cpaMaximoUsd: 0.63, margenContribucion: 30,
      margenContribucionUsd: 0.75, pedidosEquilibrio: 100, facturacionEquilibrio: 12500, facturacionEquilibrioUsd: 312.5,
    });
  });

  it('redondea pedidos hacia arriba y admite fijos en cero', () => {
    expect(calc({ costosFijos: 1201 }).pedidosEquilibrio).toBe(101);
    expect(calc({ costosFijos: 0 })).toMatchObject({ pedidosEquilibrio: 0, facturacionEquilibrio: 0 });
  });

  it('devuelve null cuando el CPA no permite cubrir los fijos', () => {
    for (const cpa of [25, 40]) {
      expect(calc({ cpa })).toMatchObject({ pedidosEquilibrio: null, facturacionEquilibrio: null });
    }
    const r = motor({ ...iniciales, cpa: 100000 });
    expect(r.nota).toContain('no se cubren');
    expect(r.filas.some((f) => f.etiqueta.includes('equilibrio'))).toBe(false);
  });

  it('rechaza margen no positivo y rangos inválidos', () => {
    expect(() => calc({ costoVariable: 90 })).toThrow(RangeError);
    expect(() => calc({ costoVariable: 200 })).toThrow(RangeError);
    for (const malo of [{ precio: 0 }, { recargoAds: -1 }, { cpa: -1 }, { costosFijos: NaN }, { tipoCambio: 0 }]) {
      expect(() => calc(malo)).toThrow(RangeError);
    }
  });

  it('el motor registrado usa la moneda elegida y muestra dólares', () => {
    const r = motor(iniciales);
    expect(r.principal.formato).toBe('numero');
    expect(r.filas.some((f) => f.moneda === 'USD')).toBe(true);
  });

  it('con USD ignora el campo de tipo de cambio', () => {
    expect(motor({ ...iniciales, moneda: 6, tipoCambio: 40 })).toEqual(motor({ ...iniciales, moneda: 6, tipoCambio: 1 }));
  });
});
