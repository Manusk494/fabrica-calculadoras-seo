import { describe, expect, it } from 'vitest';
import {
  calcularIndemnizacionDespido, CAUSAS_DESPIDO, mesesServicio, type EntradaDespido, type Fecha,
} from '../../src/lib/calculators/espana-indemnizacion-despido';

const f = (anio: number, mes: number, dia: number): Fecha => ({ anio, mes, dia });
const { objetivo, improcedente, disciplinarioProcedente } = CAUSAS_DESPIDO;
// 36.500 € / 365 = 100 € diarios.
const base: EntradaDespido = { brutoAnual: 36500, causa: improcedente, alta: f(2020, 1, 1), cese: f(2024, 12, 31) };
const calc = (c: Partial<EntradaDespido> = {}) => calcularIndemnizacionDespido({ ...base, ...c });

describe('España: indemnización por despido', () => {
  it('cuenta meses con ambas fechas incluidas y redondea el mes incompleto', () => {
    expect(mesesServicio(f(2016, 1, 1), f(2016, 3, 31))).toBe(3);
    expect(mesesServicio(f(2016, 1, 1), f(2016, 4, 1))).toBe(4);
    expect(mesesServicio(f(2024, 1, 31), f(2024, 2, 29))).toBe(2);
    expect(mesesServicio(f(2020, 5, 10), f(2020, 5, 10))).toBe(1);
  });

  it('improcedente: 5 años = 60 meses × 2,75 = 165 días', () => {
    expect(calc()).toMatchObject({ diasIndemnizacion: 165, indemnizacion: 16500, exenta: 16500, sujetaIrpf: 0, topeAplicado: false });
  });

  it('objetivo: 5 años = 60 meses × 20/12 = 100 días', () => {
    expect(calc({ causa: objetivo })).toMatchObject({ diasIndemnizacion: 100, total: 10000 });
  });

  it('disciplinario procedente: no hay indemnización ni preaviso', () => {
    expect(calc({ causa: disciplinarioProcedente, diasPreavisoIncumplido: 15 })).toMatchObject({ total: 0, topeAplicado: false });
  });

  it('suma el preaviso solo en el despido objetivo', () => {
    expect(calc({ causa: objetivo, diasPreavisoIncumplido: 15 })).toMatchObject({ preaviso: 1500, total: 11500 });
    expect(calc({ diasPreavisoIncumplido: 15 }).preaviso).toBe(0);
  });

  it('contrato anterior a 2012: 26 meses × 3,75 + 167 meses × 2,75 = 556,75 días', () => {
    expect(calc({ alta: f(2010, 1, 1), cese: f(2025, 12, 31) }))
      .toMatchObject({ mesesAntes2012: 26, mesesDesde2012: 167, diasIndemnizacion: 556.75, indemnizacion: 55675 });
  });

  it('doble cómputo del ejemplo del CGPJ: 11 y 12/02/2012 = 6,5 días', () => {
    expect(calc({ alta: f(2012, 2, 11), cese: f(2012, 2, 12) }).diasIndemnizacion).toBe(6.5);
  });

  it('alta el 12/02/2012: solo 33 días por año', () => {
    expect(calc({ alta: f(2012, 2, 12), cese: f(2013, 2, 11) })).toMatchObject({ mesesAntes2012: 0, diasIndemnizacion: 33 });
  });

  it('tope de 720 días: 547,5 + 492,25 se limita a 720', () => {
    expect(calc({ alta: f(2000, 1, 1), cese: f(2026, 12, 31) })).toMatchObject({ indemnizacion: 72000, topeAplicado: true });
  });

  it('si antes de 2012 ya superaba 720 días, ese es el tope (266 meses × 3,75)', () => {
    expect(calc({ alta: f(1990, 1, 1), cese: f(2026, 12, 31) }).diasIndemnizacion).toBe(997.5);
  });

  it('tope absoluto de 1.260 días (42 mensualidades)', () => {
    expect(calc({ alta: f(1975, 1, 1), cese: f(2026, 12, 31) }).diasIndemnizacion).toBe(1260);
  });

  it('objetivo: tope de 360 días (12 mensualidades)', () => {
    expect(calc({ causa: objetivo, alta: f(2000, 1, 1), cese: f(2026, 12, 31) }))
      .toMatchObject({ indemnizacion: 36000, topeAplicado: true });
  });

  it('exención de IRPF limitada a 180.000 €: 997,5 días × 1.000 €', () => {
    expect(calc({ brutoAnual: 365000, alta: f(1990, 1, 1), cese: f(2026, 12, 31) }))
      .toMatchObject({ indemnizacion: 997500, exenta: 180000, sujetaIrpf: 817500 });
  });

  it('rechaza datos no válidos', () => {
    expect(() => calc({ brutoAnual: -1 })).toThrow(RangeError);
    expect(() => calc({ alta: f(2021, 2, 29) })).toThrow('no es válida');
    expect(() => calc({ cese: f(2019, 12, 31) })).toThrow('anterior a la de alta');
    expect(() => calc({ alta: f(2000, 1, 1), cese: f(2012, 2, 11) })).toThrow('12/02/2012');
    expect(() => calc({ diasPreavisoIncumplido: 16 })).toThrow(RangeError);
    expect(() => calc({ causa: 9 as never })).toThrow('Tipo de despido');
  });
});
