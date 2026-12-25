import { describe, expect, it } from 'vitest';
import { LIMITE_SUBSIDIO } from '../../src/lib/calculators/mexico-salario-neto-isr';
import { EXENCION_AGUINALDO_2026, calcularAguinaldoMexico } from '../../src/lib/calculators/mexico-aguinaldo';
import { motores } from '../../src/lib/calculators/registry';

const calcular = (salarioMensual: number, diasAguinaldo = 15, diasTrabajados = 365) =>
  calcularAguinaldoMexico({ salarioMensual, diasAguinaldo, diasTrabajados });

describe('México: aguinaldo', () => {
  it('exención de 30 UMA 2026', () => {
    expect(EXENCION_AGUINALDO_2026).toBe(3519.3);
  });

  it('año completo, 15.000 mensuales (mismo tramo)', () => {
    // 500 diarios x 15 = 7.500; gravado 3.980,70 x 17,92 % = 713,34
    expect(calcular(15000)).toMatchObject({ bruto: 7500, exento: 3519.3, gravado: 3980.7, isr: 713.34, neto: 6786.66 });
  });

  it('la suma mensualizada cruza de tramo (35.000 mensuales)', () => {
    // mensualizado 1.164,42; ISR(36.164,42) - ISR(35.000) = 266,04; tasa 22,8474 %
    expect(calcular(35000)).toMatchObject({ bruto: 17500, gravado: 13980.7, isr: 3194.22, neto: 14305.78 });
  });

  it('30 días de aguinaldo', () => {
    // gravado 11.480,70 x 17,92 % = 2.057,34
    expect(calcular(15000, 30)).toMatchObject({ bruto: 15000, isr: 2057.34, neto: 12942.66 });
  });

  it('salario mínimo general (315,04 x 30)', () => {
    // gravado 1.206,30 x 10,88 % = 131,25
    expect(calcular(9451.2)).toMatchObject({ bruto: 4725.6, gravado: 1206.3, isr: 131.25 });
  });

  it('proporcional menor que la exención: sin ISR', () => {
    // 7.500 x 100 / 365 = 2.054,79
    expect(calcular(15000, 15, 100)).toMatchObject({ bruto: 2054.79, exento: 2054.79, gravado: 0, isr: 0, neto: 2054.79 });
  });

  it('justo en el tope exento y un centavo arriba', () => {
    expect(calcular(7038.6)).toMatchObject({ bruto: 3519.3, gravado: 0, isr: 0 });
    expect(calcular(7038.62)).toMatchObject({ bruto: 3519.31, gravado: 0.01, isr: 0 });
  });

  it('tramo máximo: gravado al 35 %', () => {
    // 296.480,70 x 35 % = 103.768,245
    expect(calcular(600000).isr).toBeCloseTo(103768.245, 1);
  });

  it('cero salario o cero días', () => {
    expect(calcular(0)).toMatchObject({ bruto: 0, isr: 0, neto: 0, tasaEfectiva: 0 });
    expect(calcular(15000, 15, 0)).toMatchObject({ bruto: 0, isr: 0, neto: 0 });
  });

  it('rechaza entradas fuera de rango', () => {
    expect(() => calcular(-1)).toThrow(RangeError);
    expect(() => calcular(Number.NaN)).toThrow(RangeError);
    expect(() => calcular(15000, 14)).toThrow(RangeError);
    expect(() => calcular(15000, 15, 366)).toThrow(RangeError);
  });

  it('el motor registrado avisa del subsidio solo en ingresos bajos con retención', () => {
    const correr = (salarioMensual: number) =>
      motores['mexico-aguinaldo']({ salarioMensual, diasAguinaldo: 15, diasTrabajados: 365 });
    expect(correr(15000).principal.valor).toBe(6786.66);
    expect(correr(15000).nota).toBeUndefined();
    expect(correr(LIMITE_SUBSIDIO).nota).toContain('subsidio');
  });
});
