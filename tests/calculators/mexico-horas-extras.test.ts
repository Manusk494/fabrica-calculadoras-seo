import { describe, expect, it } from 'vitest';
import { TOPE_EXENCION_SEMANAL, calcularHorasExtras } from '../../src/lib/calculators/mexico-horas-extras';
import { motores } from '../../src/lib/calculators/registry';

const calcular = (salarioMensual: number, horasExtra: number, horasJornada = 8, esSalarioMinimo = false) =>
  calcularHorasExtras({ salarioMensual, horasExtra, horasJornada, esSalarioMinimo });

describe('México: horas extras dobles y triples', () => {
  it('tope exento semanal de 5 UMA 2026', () => {
    expect(TOPE_EXENCION_SEMANAL).toBe(586.55);
  });

  it('12 horas con 15.000 mensuales: 9 dobles y 3 triples', () => {
    // 500 diarios / 8 = 62,50; 9 x 125 = 1.125; 3 x 187,50 = 562,50
    expect(calcular(15000, 12)).toEqual({
      valorHora: 62.5, horasDobles: 9, horasTriples: 3,
      pagoDobles: 1125, pagoTriples: 562.5, total: 1687.5,
      exento: 562.5, gravado: 1125,
    });
  });

  it('jornada nocturna de 7 horas', () => {
    // 350 diarios / 7 = 50; 3 x 100 = 300
    expect(calcular(10500, 3, 7)).toMatchObject({ valorHora: 50, total: 300, exento: 150, gravado: 150 });
  });

  it('redondea los importes, no el valor de la hora', () => {
    // 10.000 / 240 = 41,6667; 9 dobles = 750; 1 triple = 125
    expect(calcular(10000, 10)).toMatchObject({ valorHora: 41.67, pagoDobles: 750, pagoTriples: 125, exento: 375, gravado: 500 });
  });

  it('aplica el tope de 5 UMA', () => {
    // 125 x 2 x 9 = 2.250; el 50 % (1.125) supera 586,55
    expect(calcular(30000, 9)).toMatchObject({ total: 2250, exento: 586.55, gravado: 1663.45 });
  });

  it('salario mínimo: las dobles quedan exentas y las triples gravadas', () => {
    // 315,04 x 30 = 9.451,20; hora 39,38; 9 x 78,76 = 708,84; 4 x 118,14 = 472,56
    expect(calcular(9451.2, 13, 8, true)).toMatchObject({ total: 1181.4, exento: 708.84, gravado: 472.56 });
  });

  it('frontera entre dobles y triples, incluso con fracciones', () => {
    expect(calcular(15000, 9)).toMatchObject({ horasTriples: 0, pagoTriples: 0, total: 1125 });
    expect(calcular(15000, 9.5)).toMatchObject({ horasDobles: 9, horasTriples: 0.5, pagoTriples: 93.75 });
    expect(calcular(15000, 13)).toMatchObject({ horasTriples: 4, pagoTriples: 750, total: 1875 });
  });

  it('cero horas o salario cero', () => {
    expect(calcular(15000, 0)).toMatchObject({ total: 0, exento: 0, gravado: 0 });
    expect(calcular(0, 9)).toMatchObject({ total: 0, exento: 0, gravado: 0 });
  });

  it('rechaza entradas fuera de rango', () => {
    expect(() => calcular(-1, 1)).toThrow(RangeError);
    expect(() => calcular(Number.NaN, 1)).toThrow(RangeError);
    expect(() => calcular(15000, -1)).toThrow(RangeError);
    expect(() => calcular(15000, 13.5)).toThrow(RangeError);
    expect(() => calcular(15000, 1, 0)).toThrow(RangeError);
    expect(() => calcular(15000, 1, 13)).toThrow(RangeError);
  });

  it('el motor registrado muestra el total y el desglose', () => {
    const r = motores['mexico-horas-extras']({ salarioMensual: 15000, horasJornada: 8, horasExtra: 12, esSalarioMinimo: false });
    expect(r.principal.valor).toBe(1687.5);
    expect(r.filas.map((f) => f.valor)).toEqual([62.5, 1125, 562.5, 562.5, 1125]);
  });
});
