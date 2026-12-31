import { describe, expect, it } from 'vitest';
import { compararCobros, type EntradaComparador } from '../../src/lib/calculators/freelance-comparador-comisiones-cobro-internacional';
import { motores } from '../../src/lib/calculators/registry';

const a = { comisionPorcentaje: 0, comisionFijaUsd: 6.11, margen: 0.5 };
const b = { comisionPorcentaje: 1, comisionFijaUsd: 0, margen: 2 };
const c = { comisionPorcentaje: 3.49, comisionFijaUsd: 0.49, margen: 3 };
const calc = (extra: Partial<EntradaComparador> = {}) =>
  compararCobros({ montoUsd: 1000, tipoCambio: 3800, opciones: [a, b, c], ...extra });

describe('comparador de comisiones', () => {
  it('calcula el neto de cada opción y las diferencias', () => {
    // A: 993,89 x 0,995 = 988,92055; B: 990 x 0,98 = 970,20; C: 964,61 x 0,97 = 935,6717
    const r = calc();
    expect(r.resultados.map((o) => o.netoUsd)).toEqual([988.92, 970.2, 935.67]);
    expect(r.resultados.map((o) => o.netoLocal)).toEqual([3757898.09, 3686760, 3555552.46]);
    expect(r).toMatchObject({ diferenciaSegundaUsd: 18.72, diferenciaPeorUsd: 53.25, diferenciaPeorLocal: 202345.63, empate: false });
    expect(r.mejor.indice).toBe(0);
  });

  it('el orden depende del resultado, no de la posición', () => {
    expect(calc({ opciones: [c, b, a] }).mejor.indice).toBe(2);
    // Con montos grandes la comisión fija pesa poco; con 100 USD gana B: 97,02 frente a 93,42
    expect(calc({ montoUsd: 100 }).mejor.indice).toBe(1);
  });

  it('aplica el impuesto bancario sobre lo convertido', () => {
    // 988,92055 x 0,996 = 984,9648678
    expect(calc({ impuestoBancario: 0.4 }).mejor.netoUsd).toBe(984.96);
  });

  it('empates, cero y comisiones mayores que el monto', () => {
    expect(calc({ opciones: [b, b, c] }).empate).toBe(true);
    expect(calc({ montoUsd: 0 }).resultados.every((o) => o.netoUsd === 0)).toBe(true);
    expect(calc({ montoUsd: 5 }).resultados[0]!.netoUsd).toBe(0);
  });

  it('rechaza rangos inválidos', () => {
    for (const malo of [
      { montoUsd: -1 }, { tipoCambio: 0 }, { impuestoBancario: 101 }, { opciones: [a] },
      { opciones: [a, { ...b, margen: -1 }] },
    ]) {
      expect(() => calc(malo)).toThrow(RangeError);
    }
  });

  it('el motor registrado usa la moneda elegida y respeta la casilla del impuesto', () => {
    const valores = {
      montoUsd: 1000, moneda: 5, tipoCambio: 3800, aplicarImpuesto: false, impuestoBancario: 0.4,
      porcentajeA: 0, fijaA: 6.11, margenA: 0.5, porcentajeB: 1, fijaB: 0, margenB: 2,
      porcentajeC: 3.49, fijaC: 0.49, margenC: 3,
    };
    const correr = motores['freelance-comparador-comisiones-cobro-internacional']!;
    const r = correr(valores);
    expect(r.principal).toMatchObject({ etiqueta: 'Conviene la opción A', valor: 988.92, moneda: 'USD' });
    expect(r.filas[1]!.moneda).toBe('COP');
    expect(correr({ ...valores, aplicarImpuesto: true, moneda: 2 }).principal.valor).toBe(984.96);
  });
});
