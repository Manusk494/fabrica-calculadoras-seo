import { describe, expect, it } from 'vitest';
import { calcularPagaExtra, type EntradaPagaExtra } from '../../src/lib/calculators/espana-paga-extra';

// 28.000 € / 14 = 2.000 € por paga.
const base: EntradaPagaExtra = {
  brutoAnual: 28000, numeroExtras: 2, prorrateadas: false, devengo: 1, diasDevengados: 0, jornada: 100,
};
const calc = (c: Partial<EntradaPagaExtra> = {}) => calcularPagaExtra({ ...base, ...c });

describe('España: paga extra y prorrateo', () => {
  it('14 pagas: 2.000 por paga; prorrata 4.000 / 12; prorrateado 28.000 / 12', () => {
    const r = calc();
    expect(r.importePagaExtra).toBe(2000);
    expect(r.mensualidadSinProrrateo).toBe(2000);
    expect(r.prorrataMensual).toBe(333.33);
    expect(r.mensualidadProrrateada).toBe(2333.33);
  });

  it('15 pagas: 30.000 / 15 = 2.000; prorrata 6.000 / 12 = 500', () => {
    const r = calc({ brutoAnual: 30000, numeroExtras: 3 });
    expect(r.importePagaExtra).toBe(2000);
    expect(r.prorrataMensual).toBe(500);
    expect(r.mensualidadProrrateada).toBe(2500);
  });

  it('devengo anual: 2.000 × 73 / 365 = 400', () => {
    expect(calc({ diasDevengados: 73 }).extraAcumulada).toBe(400);
  });

  it('devengo semestral: 2.000 × 91,25 / 182,5 = 1.000', () => {
    expect(calc({ devengo: 2, diasDevengados: 91.25 }).extraAcumulada).toBe(1000);
  });

  it('nunca acumula más de una paga', () => {
    expect(calc({ diasDevengados: 366 }).extraAcumulada).toBe(2000);
    expect(calc({ devengo: 2, diasDevengados: 200 }).extraAcumulada).toBe(2000);
  });

  it('prorrateadas: no queda parte acumulada', () => {
    expect(calc({ prorrateadas: true, diasDevengados: 100 }).extraAcumulada).toBe(0);
  });

  it('SMI 2027: 18.004 = 1.286 × 14, justo en el mínimo', () => {
    const r = calc({ brutoAnual: 18004 });
    expect(r.importePagaExtra).toBe(1286);
    expect(r.mensualidadProrrateada).toBe(1500.33);
    expect(r.diferenciaHastaSmi).toBe(0);
  });

  it('por debajo del SMI, y a media jornada (18.004 / 2 = 9.002)', () => {
    expect(calc({ brutoAnual: 17000 }).diferenciaHastaSmi).toBe(1004);
    const r = calc({ brutoAnual: 9000, jornada: 50 });
    expect(r.smiAnual).toBe(9002);
    expect(r.diferenciaHastaSmi).toBe(2);
  });

  it('salario cero: todos los importes a cero', () => {
    const r = calc({ brutoAnual: 0 });
    expect(r.importePagaExtra).toBe(0);
    expect(r.mensualidadProrrateada).toBe(0);
  });

  it.each<Partial<EntradaPagaExtra>>([
    { brutoAnual: -1 }, { brutoAnual: Number.NaN }, { numeroExtras: 1 }, { numeroExtras: 2.5 },
    { devengo: 3 as 1 }, { diasDevengados: 367 }, { jornada: 0 }, { jornada: 101 },
  ])('rechaza entradas no válidas: %o', (c) => {
    expect(() => calc(c)).toThrow(RangeError);
  });
});
