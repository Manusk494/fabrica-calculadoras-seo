import { describe, expect, it } from 'vitest';
import { calcularCobroParaNeto, type EntradaCobroNeto } from '../../src/lib/calculators/ecommerce-cuanto-cobrar-para-recibir-neto';
import { motores } from '../../src/lib/calculators/registry';
import { calculadoras } from '../../src/data/calculators';

const base: EntradaCobroNeto = {
  neto: 98.75, comision: 10, comisionFija: 1, impuestoComision: 25, retencion: 7.5, tipoCambio: 1,
};
const calc = (extra: Partial<EntradaCobroNeto> = {}) => calcularCobroParaNeto({ ...base, ...extra });
const ficha = calculadoras.find((c) => c.slug === 'ecommerce-cuanto-cobrar-para-recibir-neto')!;
const iniciales = Object.fromEntries(ficha.campos.map((c) => [c.id, c.valor]));
const motor = motores['ecommerce-cuanto-cobrar-para-recibir-neto']!;

describe('cuánto cobrar para recibir un neto', () => {
  it('despeja el importe', () => {
    // (98,75 + 1,25) / (1 - 0,125 - 0,075) = 125; comisión 13,5; impuesto 3,375.
    expect(calc()).toEqual({
      cobrar: 125, cobrarUsd: 125, netoRecibido: 98.75, netoRecibidoUsd: 98.75, comision: 13.5, impuesto: 3.38,
      retencion: 9.38, costoTotal: 26.25, porcentajeEfectivo: 21,
    });
  });

  it('redondea hacia arriba y nunca deja menos que el neto', () => {
    // (100 + 0,30) / 0,971 = 103,2955...
    const stripe = { comision: 2.9, comisionFija: 0.3, impuestoComision: 0, retencion: 0 };
    expect(calc({ ...stripe, neto: 100 }).cobrar).toBe(103.3);
    for (let neto = 1; neto <= 500; neto += 0.37) {
      const n = Math.round(neto * 100) / 100;
      expect(calc({ ...stripe, neto: n }).netoRecibido).toBeGreaterThanOrEqual(n);
    }
  });

  it('admite ceros', () => {
    expect(calc({ neto: 0, comisionFija: 0 })).toMatchObject({ cobrar: 0, porcentajeEfectivo: 0 });
    expect(calc({ comision: 0, comisionFija: 0, retencion: 0 }).cobrar).toBe(98.75);
  });

  it('rechaza denominadores no positivos y rangos inválidos', () => {
    expect(() => calc({ comision: 80, impuestoComision: 25, retencion: 0 })).toThrow(RangeError);
    expect(() => calc({ retencion: 90 })).toThrow(RangeError);
    for (const malo of [{ neto: -1 }, { comision: 101 }, { comisionFija: -1 }, { tipoCambio: 0 }, { retencion: NaN }]) {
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
