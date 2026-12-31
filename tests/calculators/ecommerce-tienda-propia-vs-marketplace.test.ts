import { describe, expect, it } from 'vitest';
import { compararCanales, type EntradaCanales } from '../../src/lib/calculators/ecommerce-tienda-propia-vs-marketplace';
import { motores } from '../../src/lib/calculators/registry';
import { calculadoras } from '../../src/data/calculators';

const base: EntradaCanales = {
  pedidos: 100, costoProducto: 40, iva: 25, tipoCambio: 40,
  marketplace: { precio: 125, comision: 20, comisionFija: 0, envio: 5, publicidad: 0, costoFijo: 0 },
  propia: { precio: 125, comision: 4, comisionFija: 1, envio: 5, publicidad: 4, costoFijo: 500 },
};
const calc = (extra: Partial<EntradaCanales> = {}) => compararCanales({ ...base, ...extra });
const ficha = calculadoras.find((c) => c.slug === 'ecommerce-tienda-propia-vs-marketplace')!;
const iniciales = Object.fromEntries(ficha.campos.map((c) => [c.id, c.valor]));
const motor = motores['ecommerce-tienda-propia-vs-marketplace']!;

describe('tienda propia vs. marketplace', () => {
  it('compara ganancias y halla el cruce', () => {
    // MC marketplace = 100 - 40 - 5 - 25 = 30; MC propia = 100 - 40 - 5 - 4 - 6 = 45; cruce = 500 / 15.
    expect(calc()).toEqual({
      mejor: 'propia', gananciaMejor: 4000, gananciaMejorUsd: 100, gananciaMarketplace: 3000,
      gananciaMarketplaceUsd: 75, gananciaPropia: 4000, gananciaPropiaUsd: 100, diferencia: 1000,
      contribucionMarketplace: 30, contribucionPropia: 45, pedidosCruce: 33.33, mejorSobreCruce: 'propia', domina: null,
    });
    expect(calc({ pedidos: 20 })).toMatchObject({ mejor: 'marketplace', gananciaMarketplace: 600, gananciaPropia: 400 });
  });

  it('sin pedidos solo quedan los costos fijos', () => {
    expect(calc({ pedidos: 0 })).toMatchObject({ mejor: 'marketplace', gananciaMarketplace: 0, gananciaPropia: -500 });
  });

  it('indica qué canal domina o si son equivalentes', () => {
    const sinFijo = { ...base.propia, costoFijo: 0 };
    expect(calc({ propia: sinFijo })).toMatchObject({ pedidosCruce: null, domina: 'propia' });
    expect(calc({ propia: { ...base.marketplace, costoFijo: 100 } }))
      .toMatchObject({ pedidosCruce: null, domina: 'marketplace' });
    expect(calc({ propia: base.marketplace })).toMatchObject({ mejor: null, pedidosCruce: null, domina: null });
  });

  it('rechaza rangos inválidos', () => {
    for (const malo of [
      { pedidos: -1 }, { iva: 101 }, { tipoCambio: 0 }, { costoProducto: NaN },
      { propia: { ...base.propia, comision: 101 } }, { marketplace: { ...base.marketplace, envio: -1 } },
    ]) {
      expect(() => calc(malo)).toThrow(RangeError);
    }
  });

  it('el motor registrado usa la moneda elegida y muestra dólares', () => {
    const r = motor(iniciales);
    expect(r.principal.moneda).toBe('UYU');
    expect(r.filas.some((f) => f.moneda === 'USD')).toBe(true);
  });

  it('con USD ignora el campo de tipo de cambio', () => {
    expect(motor({ ...iniciales, moneda: 6, tipoCambio: 40 })).toEqual(motor({ ...iniciales, moneda: 6, tipoCambio: 1 }));
  });
});
