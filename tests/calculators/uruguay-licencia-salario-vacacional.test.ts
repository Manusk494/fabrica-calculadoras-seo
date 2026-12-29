import { describe, expect, it } from 'vitest';
import { calculadoras } from '../../src/data/calculators';
import { calcularLicenciaUruguay, diasLicencia, type EntradaVacacional } from '../../src/lib/calculators/uruguay-licencia-salario-vacacional';
import { motores } from '../../src/lib/calculators/registry';

const calcular = (salarioNominal: number, extra: Partial<EntradaVacacional> = {}) =>
  calcularLicenciaUruguay({ salarioNominal, ...extra });

describe('Uruguay: licencia y salario vacacional', () => {
  it('$ 80.000, año completo, sin antigüedad', () => {
    // líquido: 80.000 - 12.000 - 80 - 3.600 - 2.288 = 62.032
    // 62.032 x 20 / 30 = 41.354,67; IRPF 15 % = 6.203,20
    expect(calcular(80000)).toMatchObject({
      dias: 20, jornalNominal: 2666.67, jornalLiquido: 2067.73, pagoLicencia: 53333.33,
      salarioVacacional: 41354.67, tasaIrpf: 0.15, irpfVacacional: 6203.2, vacacionalDespuesIrpf: 35151.47,
    });
  });

  it('sueldo sin IRPF: no se grava el salario vacacional', () => {
    // 30.000 - 4.500 - 30 - 1.350 = 24.120
    expect(calcular(30000)).toMatchObject({ salarioVacacional: 16080, tasaIrpf: 0, irpfVacacional: 0 });
  });

  it('tasa cero si las deducciones anulan el impuesto, aunque el sueldo supere 7 BPC', () => {
    // escala: 195,20; deducciones muy superiores; líquido 40.200
    expect(calcular(50000)).toMatchObject({ salarioVacacional: 26800, tasaIrpf: 0 });
  });

  it('la tasa marginal no usa el incremento del 6 %', () => {
    // líquido 130.498,40; 200.000 está en el tramo de 24 % (212.000 estaría en 25 %)
    expect(calcular(200000)).toMatchObject({
      salarioVacacional: 86998.93, tasaIrpf: 0.24, irpfVacacional: 20879.74, vacacionalDespuesIrpf: 66119.19,
    });
  });

  it('días por antigüedad', () => {
    expect([0, 4, 5, 7, 8, 11, 12, 16].map((a) => diasLicencia(a, 12))).toEqual([20, 20, 21, 21, 22, 22, 23, 24]);
  });

  it('año incompleto: 1,66 días por mes', () => {
    expect(diasLicencia(0, 6)).toBe(9.96);
    expect(diasLicencia(0, 0)).toBe(0);
    // 62.032 x 9,96 / 30 = 20.594,62
    expect(calcular(80000, { mesesTrabajados: 6 })).toMatchObject({ dias: 9.96, salarioVacacional: 20594.62 });
  });

  it('licencia fraccionada', () => {
    // 62.032 x 10 / 30 = 20.677,33
    expect(calcular(80000, { diasATomar: 10 })).toMatchObject({ diasCorresponden: 20, dias: 10, salarioVacacional: 20677.33 });
  });

  it('sueldo cero', () => {
    expect(calcular(0)).toMatchObject({ pagoLicencia: 0, salarioVacacional: 0, tasaIrpf: 0 });
  });

  it('rechaza entradas fuera de rango', () => {
    expect(() => calcular(-1)).toThrow(RangeError);
    expect(() => calcular(80000, { diasATomar: 21 })).toThrow(RangeError);
    expect(() => calcular(80000, { mesesTrabajados: 13 })).toThrow(RangeError);
    expect(() => calcular(80000, { aniosAntiguedad: -1 })).toThrow(RangeError);
  });

  it('el motor registrado funciona con los valores iniciales del formulario', () => {
    const calc = calculadoras.find((c) => c.slug === 'uruguay-licencia-salario-vacacional')!;
    const valores = Object.fromEntries(calc.campos.map((c) => [c.id, c.valor]));
    expect(motores['uruguay-licencia-salario-vacacional'](valores).principal.valor).toBe(41354.67);
  });
});
