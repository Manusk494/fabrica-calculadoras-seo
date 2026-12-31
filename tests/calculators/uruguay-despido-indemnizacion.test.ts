import { describe, expect, it } from 'vitest';
import { calculadoras } from '../../src/data/calculators';
import { calcularDespidoUruguay, mensualidadesDespido, type EntradaDespidoUruguay } from '../../src/lib/calculators/uruguay-despido-indemnizacion';
import { motores } from '../../src/lib/calculators/registry';

const calcular = (extra: Partial<EntradaDespidoUruguay> = {}) =>
  calcularDespidoUruguay({ salarioNominal: 80000, anios: 3, ...extra });

describe('Uruguay: indemnización por despido', () => {
  it('$ 80.000 y 3 años', () => {
    // líquido 62.032; aguinaldo 80.000/12; licencia 80.000x1,66/30; vacacional 62.032x1,66/30
    expect(calcular()).toEqual({
      diasDeLicencia: 20, alicuotaAguinaldo: 6666.67, alicuotaLicencia: 4426.67, alicuotaVacacional: 3432.44,
      mensualidad: 94525.78, mensualidades: 3, indemnizacion: 283577.34,
    });
  });

  it('$ 30.000 y 1 año', () => {
    // 30.000 + 2.500 + 1.660 + (24.120x1,66/30 = 1.334,64)
    expect(calcular({ salarioNominal: 30000, anios: 1 })).toMatchObject({ mensualidad: 35494.64, indemnizacion: 35494.64 });
  });

  it('sin salario vacacional', () => {
    expect(calcular({ incluirSalarioVacacional: false })).toMatchObject({ alicuotaVacacional: 0, mensualidad: 91093.34, indemnizacion: 273280.02 });
  });

  it('21 días de licencia desde el quinto año usa 1,75', () => {
    // 80.000 + 6.666,67 + 4.666,67 + (62.032x1,75/30 = 3.618,53)
    expect(calcular({ anios: 5 })).toMatchObject({ diasDeLicencia: 21, mensualidad: 94951.87, indemnizacion: 474759.35 });
  });

  it('la fracción cuenta como año y el tope es 6', () => {
    expect(mensualidadesDespido(0, 0, 1)).toBe(1);
    expect(mensualidadesDespido(3)).toBe(3);
    expect(mensualidadesDespido(3, 1)).toBe(4);
    expect(mensualidadesDespido(5, 11, 30)).toBe(6);
    expect(mensualidadesDespido(6, 1)).toBe(6);
    expect(mensualidadesDespido(30)).toBe(6);
    expect(mensualidadesDespido(0)).toBe(0);
  });

  it('notoria mala conducta: no hay indemnización', () => {
    expect(calcular({ notoriaMalaConducta: true })).toMatchObject({ mensualidades: 0, indemnizacion: 0 });
  });

  it('sueldo cero y entradas inválidas', () => {
    expect(calcular({ salarioNominal: 0 }).indemnizacion).toBe(0);
    expect(() => calcular({ salarioNominal: -1 })).toThrow(RangeError);
    expect(() => calcular({ meses: 12 })).toThrow(RangeError);
    expect(() => calcular({ anios: Number.NaN })).toThrow(RangeError);
  });

  it('el motor registrado funciona con los valores iniciales del formulario', () => {
    const calc = calculadoras.find((c) => c.slug === 'uruguay-despido-indemnizacion')!;
    const valores = Object.fromEntries(calc.campos.map((c) => [c.id, c.valor]));
    expect(motores[calc.slug](valores).principal.valor).toBe(283577.34);
  });
});
