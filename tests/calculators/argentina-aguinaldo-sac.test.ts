import { describe, expect, it } from 'vitest';
import { calculadoras } from '../../src/data/calculators';
import { calcularAguinaldoArgentina } from '../../src/lib/calculators/argentina-aguinaldo-sac';
import { motores } from '../../src/lib/calculators/registry';

const calcular = (mejorSueldo: number, diasTrabajados = 184) =>
  calcularAguinaldoArgentina({ mejorSueldo, diasTrabajados });

describe('Argentina: aguinaldo (SAC)', () => {
  it('semestre completo: 50 % del mejor sueldo menos 17 %', () => {
    expect(calcular(2000000)).toMatchObject({
      bruto: 1000000, jubilacion: 110000, inssjp: 30000, obraSocial: 30000,
      totalDescuentos: 170000, neto: 830000, topeAplicado: false,
    });
  });

  it('proporcional a los días trabajados', () => {
    expect(calcular(2000000, 92)).toMatchObject({ bruto: 500000, neto: 415000 });
    // 1.000.000 x 100 / 184 = 543.478,26
    expect(calcular(2000000, 100)).toMatchObject({
      bruto: 543478.26, jubilacion: 59782.61, inssjp: 16304.35, obraSocial: 16304.35, neto: 451086.95,
    });
  });

  it('tope del semestre completo: mitad de $ 4.967.183,95', () => {
    // base 2.483.591,975
    expect(calcular(8000000)).toMatchObject({
      bruto: 4000000, jubilacion: 273195.12, inssjp: 74507.76, obraSocial: 74507.76,
      totalDescuentos: 422210.64, neto: 3577789.36, topeAplicado: true,
    });
  });

  it('tope proporcional: tope / 360 x días', () => {
    // 4.967.183,95 x 92 / 360 = 1.269.391,45
    expect(calcular(20000000, 92)).toMatchObject({
      bruto: 5000000, baseAportes: 1269391.45, jubilacion: 139633.06, inssjp: 38081.74,
      obraSocial: 38081.74, neto: 4784203.46, topeAplicado: true,
    });
  });

  it('el tope proporcional nunca supera el medio tope', () => {
    // 182 días / 360 sería más que la mitad del tope
    expect(calcular(8000000, 182)).toMatchObject({ bruto: 3956521.74, jubilacion: 273195.12 });
  });

  it('cero días o sueldo cero', () => {
    expect(calcular(2000000, 0)).toMatchObject({ bruto: 0, totalDescuentos: 0, neto: 0 });
    expect(calcular(0)).toMatchObject({ bruto: 0, neto: 0 });
  });

  it('ignora fracciones de día', () => {
    expect(calcular(2000000, 92.9).bruto).toBe(500000);
  });

  it('rechaza entradas fuera de rango', () => {
    expect(() => calcular(-1)).toThrow(RangeError);
    expect(() => calcular(Number.NaN)).toThrow(RangeError);
    expect(() => calcular(2000000, -1)).toThrow(RangeError);
    expect(() => calcular(2000000, 185)).toThrow(RangeError);
  });

  it('el motor registrado funciona con los valores iniciales del formulario', () => {
    const calc = calculadoras.find((c) => c.slug === 'argentina-aguinaldo-sac')!;
    const valores = Object.fromEntries(calc.campos.map((c) => [c.id, c.valor]));
    expect(motores['argentina-aguinaldo-sac'](valores).principal.valor).toBe(830000);
  });
});
