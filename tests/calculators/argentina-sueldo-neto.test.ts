import { describe, expect, it } from 'vitest';
import {
  BASE_MAXIMA_APORTES, calcularAportes, calcularArgentina, type EntradaArgentina,
} from '../../src/lib/calculators/argentina-sueldo-neto';

const calc = (sueldoBruto: number, extra: Partial<EntradaArgentina> = {}) =>
  calcularArgentina({ sueldoBruto, conyugeACargo: false, hijos: 0, porcentajeDeduccionHijos: 100, ...extra });

describe('Argentina: sueldo neto en relación de dependencia', () => {
  it('sueldo sin Ganancias: solo 17 % de aportes', () => {
    expect(calc(2000000)).toMatchObject({
      jubilacion: 220000, inssjp: 60000, obraSocial: 60000, ganancias: 0, neto: 1660000,
    });
  });

  it('soltero con 4.000.000: tercer tramo', () => {
    // (3.320.000 - 2.909.507,83) x 13/12 = 444.699,85
    // 9.737,31 + 17.527,15 + 55.207,57 x 12 % = 33.889,37
    expect(calc(4000000)).toMatchObject({ baseImponible: 444699.85, ganancias: 33889.37, neto: 3286110.63 });
  });

  it('umbral de Ganancias para soltero: bruto 3.505.431,12', () => {
    expect(calc(3505431).ganancias).toBe(0);
    // (3.506.000 x 0,83 - 2.909.507,83) x 13/12 = 511,52; al 5 % = 25,58
    expect(calc(3506000).ganancias).toBe(25.58);
  });

  it('cónyuge y 2 hijos al 100 %, con aportes topados', () => {
    // Base: 1.405.210,37; 94.451,88 + 528.852,74 x 19 % = 194.933,90
    expect(calc(6000000, { conyugeACargo: true, hijos: 2 })).toMatchObject({
      totalAportes: 844421.27, ganancias: 194933.9, neto: 4960644.83,
    });
  });

  it('hijos al 50 % deducen la mitad', () => {
    // Base: 1.663.319,98; 94.451,88 + 786.962,35 x 19 % = 243.974,72
    const r = calc(6000000, { conyugeACargo: true, hijos: 2, porcentajeDeduccionHijos: 50 });
    expect(r.ganancias).toBe(243974.72);
  });

  it('sueldo alto: tramo del 35 %', () => {
    // Base: 8.933.243,48; 1.428.706,37 + 3.017.829,46 x 35 % = 2.484.946,68
    expect(calc(12000000)).toMatchObject({ ganancias: 2484946.68, neto: 8670632.05 });
  });

  it('el tope de aportes es exacto', () => {
    expect(calcularAportes(BASE_MAXIMA_APORTES)).toEqual(calcularAportes(50000000));
    expect(calcularAportes(BASE_MAXIMA_APORTES).total).toBe(844421.27);
    expect(calcularAportes(BASE_MAXIMA_APORTES - 100).total).toBeLessThan(844421.27);
  });

  it('cero y entradas inválidas', () => {
    expect(calc(0)).toMatchObject({ neto: 0, ganancias: 0, tasaEfectiva: 0 });
    expect(() => calc(-1)).toThrow(RangeError);
    expect(() => calc(Number.NaN)).toThrow(RangeError);
    expect(() => calc(1000000, { hijos: 21 })).toThrow(RangeError);
  });
});
