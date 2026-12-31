import { describe, expect, it } from 'vitest';
import { calcularCobroArgentina, type EntradaCobroArgentina } from '../../src/lib/calculators/argentina-cobro-exterior-monotributo';
import { motores } from '../../src/lib/calculators/registry';

const base: EntradaCobroArgentina = {
  montoUsd: 2000, tipoCambio: 1450, comisionPorcentaje: 1, comisionFijaUsd: 0, iibb: 0, condicion: 'general',
};
const calc = (extra: Partial<EntradaCobroArgentina> = {}) => calcularCobroArgentina({ ...base, ...extra });
const anual = (ingreso: number) => calc({ montoUsd: ingreso / 12, tipoCambio: 1 });

describe('Argentina: cobro del exterior con Monotributo', () => {
  it('determina categoría, cuota y neto', () => {
    // anual 34.800.000 -> E; cuota 55.857,73 + 26.715,24 + 37.238,48 = 119.811,45
    expect(calc()).toMatchObject({
      facturado: 2900000, ingresoAnual: 34800000, categoria: 'E', cuota: 119811.45,
      comisiones: 29000, neto: 2751188.55, netoUsd: 1897.37,
    });
  });

  it('descuenta Ingresos Brutos y comisión fija', () => {
    // IIBB 3 % = 87.000; fija USD 5 = 7.250
    expect(calc({ iibb: 3, comisionFijaUsd: 5 })).toMatchObject({ iibb: 87000, comisiones: 36250, neto: 2656938.55 });
  });

  it('ajusta la cuota según la condición', () => {
    expect(calc({ condicion: 'otroRegimen' }).cuota).toBe(55857.73);
    expect(calc({ condicion: 'jubilado' }).cuota).toBe(82572.97);
  });

  it('respeta los topes de las categorías A y K', () => {
    expect(anual(12_009_408).categoria).toBe('A');
    expect(anual(12_009_420).categoria).toBe('B');
    expect(anual(126_610_800).categoria).toBe('K');
    expect(() => anual(126_610_900)).toThrow(/Monotributo/);
  });

  it('cero y rangos inválidos', () => {
    // categoría A: 5.585,77 + 18.246,86 + 25.694,55 = 49.527,18
    expect(calc({ montoUsd: 0 })).toMatchObject({ categoria: 'A', neto: -49527.18 });
    for (const malo of [{ montoUsd: -1 }, { tipoCambio: 0 }, { iibb: 10.1 }, { comisionFijaUsd: NaN }]) {
      expect(() => calc(malo)).toThrow(RangeError);
    }
  });

  it('el motor registrado muestra pesos y dólares', () => {
    const r = motores['argentina-cobro-exterior-monotributo']!({ ...base, condicion: 3 });
    expect(r.filas[0]!.moneda).toBe('USD');
    expect(r.filas.some((f) => f.etiqueta.includes('categoría E') && f.valor === -82572.97)).toBe(true);
  });
});
