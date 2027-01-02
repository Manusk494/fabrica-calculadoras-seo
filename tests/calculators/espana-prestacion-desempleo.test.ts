import { describe, expect, it } from 'vitest';
import {
  calcularDesempleo, duracionPrestacion, topesPrestacion, type EntradaDesempleo,
} from '../../src/lib/calculators/espana-prestacion-desempleo';
import { motores } from '../../src/lib/calculators/registry';

const base: EntradaDesempleo = { baseReguladora: 1500, diasCotizados: 720, hijos: 0, jornada: 100 };
const calc = (c: Partial<EntradaDesempleo> = {}) => calcularDesempleo({ ...base, ...c });

describe('España: prestación por desempleo', () => {
  it.each([
    [0, 0], [359, 0], [360, 120], [539, 120], [540, 180], [719, 180], [720, 240],
    [1080, 360], [2159, 660], [2160, 720], [2192, 720],
  ])('%i días cotizados = %i días de paro', (cotizados, dias) => {
    expect(duracionPrestacion(cotizados)).toBe(dias);
  });

  // 700 € = IPREM 600 + 1/6; 80 %, 107 %, 175 %, 200 % y 225 %.
  it('topes 2027 a jornada completa', () => {
    expect(topesPrestacion(0)).toEqual({ minimo: 560, maximo: 1225 });
    expect(topesPrestacion(1)).toEqual({ minimo: 749, maximo: 1400 });
    expect(topesPrestacion(2)).toEqual({ minimo: 749, maximo: 1575 });
    expect(topesPrestacion(5)).toEqual({ minimo: 749, maximo: 1575 });
  });

  it('caso normal: base 1.500, 240 días', () => {
    const r = calc();
    // 70 % = 1.050; 60 % = 900; cuota 1.500 × 4,87 % = 73,05.
    expect(r.inicial).toEqual({ dias: 180, bruto: 1050, cotizacion: 73.05, neto: 976.95 });
    expect(r.posterior).toEqual({ dias: 60, bruto: 900, cotizacion: 73.05, neto: 826.95 });
    expect(r.totalBruto).toBe(8100); // 6 × 1.050 + 2 × 900
    expect(r.totalCotizacion).toBe(584.4); // 8 × 73,05
    expect(r.totalNeto).toBe(7515.6);
  });

  it('tope máximo según hijos', () => {
    expect(calc({ baseReguladora: 3000 }).inicial).toMatchObject({ bruto: 1225, neto: 1078.9 });
    expect(calc({ baseReguladora: 3000 }).posterior.bruto).toBe(1225);
    expect(calc({ baseReguladora: 3000, hijos: 1 }).inicial.bruto).toBe(1400);
    expect(calc({ baseReguladora: 3000, hijos: 2 }).inicial.bruto).toBe(1575);
  });

  it('tope mínimo: la cuota se calcula sobre la base, no sobre la prestación', () => {
    // 700 × 4,87 % = 34,09.
    expect(calc({ baseReguladora: 700 }).inicial).toMatchObject({ bruto: 560, cotizacion: 34.09, neto: 525.91 });
    expect(calc({ baseReguladora: 700, hijos: 1 }).posterior.bruto).toBe(749);
  });

  it('jornada al 50 %: topes a la mitad', () => {
    expect(topesPrestacion(0, 50)).toEqual({ minimo: 280, maximo: 612.5 });
    expect(calc({ baseReguladora: 300, jornada: 50 }).inicial.bruto).toBe(280);
    expect(calc({ baseReguladora: 2000, jornada: 50 }).inicial.bruto).toBe(612.5);
  });

  it('hasta 180 días no hay tramo al 60 %', () => {
    const r = calc({ diasCotizados: 360 });
    expect(r.posterior).toEqual({ dias: 0, bruto: 0, cotizacion: 0, neto: 0 });
    expect(r.totalBruto).toBe(4200); // 4 × 1.050
  });

  it('sin cotización suficiente no hay importes', () => {
    const r = calc({ diasCotizados: 359 });
    expect(r.duracionDias).toBe(0);
    expect(r.inicial.neto).toBe(0);
    expect(r.totalNeto).toBe(0);
  });

  it('rechaza entradas no válidas', () => {
    expect(() => calc({ baseReguladora: 0 })).toThrow(RangeError);
    expect(() => calc({ diasCotizados: -1 })).toThrow(RangeError);
    expect(() => calc({ diasCotizados: 2193 })).toThrow(RangeError);
    expect(() => calc({ hijos: -1 })).toThrow(RangeError);
    expect(() => calc({ jornada: 0 })).toThrow(RangeError);
    expect(() => calc({ jornada: 101 })).toThrow(RangeError);
    expect(() => calc({ baseReguladora: Number.NaN })).toThrow(RangeError);
  });

  it('el motor registrado muestra el neto inicial o avisa de que no hay derecho', () => {
    const motor = motores['espana-prestacion-desempleo'];
    expect(motor({ ...base }).principal.valor).toBe(976.95);
    const sin = motor({ ...base, diasCotizados: 100 });
    expect(sin.principal.valor).toBe(0);
    expect(sin.nota).toContain('360');
  });
});
