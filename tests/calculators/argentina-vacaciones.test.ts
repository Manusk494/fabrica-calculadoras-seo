import { describe, expect, it } from 'vitest';
import { calculadoras } from '../../src/data/calculators';
import { calcularVacacionesArgentina } from '../../src/lib/calculators/argentina-vacaciones';
import { motores } from '../../src/lib/calculators/registry';

const calcular = (sueldoMensual: number, diasSegunAntiguedad = 14, cumpleMinimo = true, diasTrabajados = 0) =>
  calcularVacacionesArgentina({ sueldoMensual, diasSegunAntiguedad, cumpleMinimo, diasTrabajados });

describe('Argentina: vacaciones y plus vacacional', () => {
  it('14 días: divisor 25 y plus sobre divisor 30', () => {
    // 1.500.000 / 25 = 60.000; x 14 = 840.000; 1.500.000 x 14 / 30 = 700.000
    expect(calcular(1500000)).toEqual({
      dias: 14, valorDia: 60000, pagoVacaciones: 840000, sueldoMismosDias: 700000, plusVacacional: 140000,
    });
  });

  it.each([
    // días, pago (40.000 x días), sueldo (1.000.000 x días / 30), plus
    [21, 840000, 700000, 140000],
    [28, 1120000, 933333.33, 186666.67],
    [35, 1400000, 1166666.67, 233333.33],
  ])('%i días', (dias, pagoVacaciones, sueldoMismosDias, plusVacacional) => {
    expect(calcular(1000000, dias)).toMatchObject({ dias, pagoVacaciones, sueldoMismosDias, plusVacacional });
  });

  it('proporcional: un día cada 20 trabajados, sin fracciones', () => {
    // 119 / 20 = 5,95 -> 5 días; 40.000 x 5 = 200.000; 1.000.000 x 5 / 30 = 166.666,67
    expect(calcular(1000000, 14, false, 119)).toMatchObject({
      dias: 5, pagoVacaciones: 200000, sueldoMismosDias: 166666.67, plusVacacional: 33333.33,
    });
    expect(calcular(1000000, 35, false, 120).dias).toBe(6);
  });

  it('bordes: menos de 20 días trabajados o sueldo cero', () => {
    expect(calcular(1000000, 14, false, 19)).toMatchObject({ dias: 0, pagoVacaciones: 0, plusVacacional: 0 });
    expect(calcular(0)).toMatchObject({ pagoVacaciones: 0, plusVacacional: 0 });
  });

  it('ignora los días trabajados si cumple el mínimo', () => {
    expect(calcular(1000000, 14, true, 40).dias).toBe(14);
  });

  it('rechaza entradas inválidas', () => {
    expect(() => calcular(-1)).toThrow(RangeError);
    expect(() => calcular(Number.NaN)).toThrow(RangeError);
    expect(() => calcular(1000000, 15)).toThrow(RangeError);
    expect(() => calcular(1000000, 14, false, 184)).toThrow(RangeError);
  });

  it('está registrada y sus valores iniciales calculan', () => {
    const c = calculadoras.find((x) => x.slug === 'argentina-vacaciones')!;
    const valores = Object.fromEntries(c.campos.map((f) => [f.id, f.valor]));
    // 2.000.000 x 14 / 25 = 1.120.000
    expect(motores[c.slug](valores).principal.valor).toBe(1120000);
  });
});
