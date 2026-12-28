import { describe, expect, it } from 'vitest';
import { EXENCION_PRIMA_VACACIONAL_2026, calcularPrimaVacacional } from '../../src/lib/calculators/mexico-prima-vacacional';
import { LIMITE_SUBSIDIO } from '../../src/lib/calculators/mexico-salario-neto-isr';
import { motores } from '../../src/lib/calculators/registry';

const calcular = (salarioMensual: number, aniosServicio = 1, porcentajePrima = 25) =>
  calcularPrimaVacacional({ salarioMensual, aniosServicio, porcentajePrima });

describe('México: vacaciones y prima vacacional', () => {
  it('exención de 15 UMA 2026', () => {
    expect(EXENCION_PRIMA_VACACIONAL_2026).toBe(1759.65);
  });

  it('días de vacaciones según antigüedad (art. 76 LFT)', () => {
    const tabla = [[1, 12], [2, 14], [3, 16], [4, 18], [5, 20], [6, 22], [10, 22], [11, 24], [15, 24], [16, 26], [31, 32]];
    for (const [anios, dias] of tabla) expect(calcular(15000, anios).dias).toBe(dias);
  });

  it('primer año, 15.000 mensuales: prima totalmente exenta', () => {
    // 500 diarios x 12 = 6.000; 25 % = 1.500
    expect(calcular(15000)).toEqual({
      dias: 12, salarioDiario: 500, vacaciones: 6000, prima: 1500,
      exento: 1500, gravado: 0, isr: 0, primaNeta: 1500,
    });
  });

  it('5 años, 30.000 mensuales (mismo tramo de ISR)', () => {
    // 1.000 x 20 = 20.000; prima 5.000; gravado 3.240,35 x 21,36 % = 692,14
    expect(calcular(30000, 5)).toMatchObject({ vacaciones: 20000, prima: 5000, gravado: 3240.35, isr: 692.14, primaNeta: 4307.86 });
  });

  it('la suma mensualizada cruza de tramo (35.100 mensuales)', () => {
    // mensualizado 389,399; ISR(35.489,399) - ISR(35.100) = 85,914; tasa 22,0633 %
    expect(calcular(35100, 10)).toMatchObject({ prima: 6435, gravado: 4675.35, isr: 1031.54, primaNeta: 5403.46 });
  });

  it('prima superior a la mínima (50 %)', () => {
    // 1.000 x 12 x 50 % = 6.000; gravado 4.240,35 x 21,36 % = 905,74
    expect(calcular(30000, 1, 50)).toMatchObject({ prima: 6000, gravado: 4240.35, isr: 905.74, primaNeta: 5094.26 });
  });

  it('justo en el tope exento y un centavo arriba', () => {
    expect(calcular(17596.5)).toMatchObject({ prima: 1759.65, gravado: 0, isr: 0 });
    expect(calcular(17596.6)).toMatchObject({ prima: 1759.66, gravado: 0.01, isr: 0 });
  });

  it('salario cero', () => {
    expect(calcular(0)).toMatchObject({ vacaciones: 0, prima: 0, isr: 0, primaNeta: 0 });
  });

  it('rechaza entradas fuera de rango', () => {
    expect(() => calcular(-1)).toThrow(RangeError);
    expect(() => calcular(Number.NaN)).toThrow(RangeError);
    expect(() => calcular(15000, 0)).toThrow(RangeError);
    expect(() => calcular(15000, 1.5)).toThrow(RangeError);
    expect(() => calcular(15000, 61)).toThrow(RangeError);
    expect(() => calcular(15000, 1, 24)).toThrow(RangeError);
    expect(() => calcular(15000, 1, 101)).toThrow(RangeError);
  });

  it('el motor registrado muestra la prima neta y avisa del subsidio solo con retención', () => {
    const correr = (salarioMensual: number, aniosServicio: number) =>
      motores['mexico-prima-vacacional']({ salarioMensual, aniosServicio, porcentajePrima: 25 });
    expect(correr(30000, 5).principal.valor).toBe(4307.86);
    expect(correr(30000, 5).nota).not.toContain('subsidio');
    expect(correr(LIMITE_SUBSIDIO, 5).nota).toContain('subsidio');
  });
});
