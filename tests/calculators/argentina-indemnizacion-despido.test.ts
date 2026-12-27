import { describe, expect, it } from 'vitest';
import { calculadoras } from '../../src/data/calculators';
import {
  calcularDespidoArgentina,
  type EntradaDespidoArgentina,
} from '../../src/lib/calculators/argentina-indemnizacion-despido';
import { motores } from '../../src/lib/calculators/registry';

const calcular = (cambios: Partial<EntradaDespidoArgentina> = {}) =>
  calcularDespidoArgentina({
    mejorRemuneracion: 1500000, sueldoActual: 1500000, topeConvenio: 0,
    anios: 3, meses: 4, dias: 0, diaDespido: 15, mesDespido: 6,
    mesesPrueba: 6, preavisoOtorgado: false, incluirSac: true,
    ...cambios,
  });

describe('Argentina: indemnización por despido', () => {
  it('caso normal: 3 años y 4 meses, despido el 15 de junio', () => {
    // Vacaciones: 14 x 166 / 365 = 6,3671 días x 60.000 = 382.027,40
    // SAC sobre rubros: (1.500.000 + 750.000 + 382.027,40) / 12 = 219.335,62
    expect(calcular()).toMatchObject({
      periodos: 4, antiguedad: 6000000, preaviso: 1500000, integracion: 750000,
      indemnizaciones: 8250000, diasTrabajados: 750000, sacProporcional: 687500,
      diasVacaciones: 6.37, vacaciones: 382027.4, sacSobreRubros: 219335.62, total: 10288863.02,
    });
  });

  it('sin SAC sobre preaviso, integración y vacaciones', () => {
    expect(calcular({ incluirSac: false })).toMatchObject({ sacSobreRubros: 0, total: 10069527.4 });
  });

  it('la fracción debe ser mayor de 3 meses', () => {
    expect(calcular({ anios: 2, meses: 3 }).periodos).toBe(2);
    expect(calcular({ anios: 2, meses: 3, dias: 1 }).periodos).toBe(3);
  });

  it('tope de convenio y piso del 67 %', () => {
    const base = { mejorRemuneracion: 3000000 };
    expect(calcular({ ...base, topeConvenio: 2500000 })).toMatchObject({ base: 2500000, antiguedad: 10000000, topeAplicado: true });
    // 67 % de 3.000.000 = 2.010.000
    expect(calcular({ ...base, topeConvenio: 1000000 })).toMatchObject({ base: 2010000, antiguedad: 8040000 });
    expect(calcular({ ...base, topeConvenio: 4000000 })).toMatchObject({ base: 3000000, topeAplicado: false });
  });

  it('período de prueba: solo liquidación final', () => {
    const r = calcular({ anios: 0, meses: 7, mesesPrueba: 8 });
    expect(r).toMatchObject({ enPrueba: true, antiguedad: 0, preaviso: 0, integracion: 0 });
    expect(r.sacProporcional).toBe(687500);
  });

  it('al cumplir los 6 meses ya hay indemnización mínima de un sueldo', () => {
    expect(calcular({ anios: 0, meses: 5, dias: 29 }).enPrueba).toBe(true);
    expect(calcular({ anios: 0, meses: 6 })).toMatchObject({ enPrueba: false, antiguedad: 1500000 });
  });

  it('preaviso de 2 meses solo si supera los 5 años', () => {
    expect(calcular({ anios: 5, meses: 0 }).preaviso).toBe(1500000);
    expect(calcular({ anios: 5, meses: 0, dias: 1 }).preaviso).toBe(3000000);
  });

  it('con preaviso otorgado no hay sustitutiva ni integración', () => {
    expect(calcular({ preavisoOtorgado: true })).toMatchObject({ preaviso: 0, integracion: 0, antiguedad: 6000000 });
  });

  it('último día del año: sin integración, medio aguinaldo y vacaciones completas', () => {
    // 14 días x 60.000 = 840.000
    expect(calcular({ diaDespido: 31, mesDespido: 12 })).toMatchObject({
      integracion: 0, sacProporcional: 750000, diasVacaciones: 14, vacaciones: 840000,
    });
  });

  it('las vacaciones usan la antigüedad al 31 de diciembre', () => {
    // 21 x 10 / 365 = 0,575 días
    expect(calcular({ anios: 5, meses: 0, diaDespido: 10, mesDespido: 1 }).diasVacaciones).toBe(0.58);
  });

  it('ingreso reciente: se limita a lo trabajado', () => {
    // 2 meses = 61 días: vacaciones 14 x 61 / 365 = 2,34; SAC 1.500.000 x 2 / 12
    expect(calcular({ anios: 0, meses: 2, diaDespido: 31, mesDespido: 12 })).toMatchObject({
      diasVacaciones: 2.34, sacProporcional: 250000, diasTrabajados: 1500000,
    });
  });

  it('rechaza datos inválidos', () => {
    expect(() => calcular({ diaDespido: 31, mesDespido: 6 })).toThrow(RangeError);
    expect(() => calcular({ meses: 12 })).toThrow(RangeError);
    expect(() => calcular({ sueldoActual: -1 })).toThrow(RangeError);
  });

  it('el motor registrado funciona con los valores por defecto', () => {
    const c = calculadoras.find((x) => x.slug === 'argentina-indemnizacion-despido')!;
    const valores = Object.fromEntries(c.campos.map((campo) => [campo.id, campo.valor]));
    expect(motores[c.slug](valores).principal.valor).toBeGreaterThan(0);
  });
});
