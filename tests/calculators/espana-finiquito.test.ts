import { describe, expect, it } from 'vitest';
import {
  calcularFiniquito, diasIndemnizacion, TIPOS_CESE, type EntradaFiniquito,
} from '../../src/lib/calculators/espana-finiquito';

// 36.500 € / 365 = 100 € diarios.
const base: EntradaFiniquito = {
  brutoAnual: 36500, pagas: 12, tipoCese: TIPOS_CESE.sinIndemnizacion,
  anios: 0, meses: 0, dias: 0, mesesAntes2012: 0,
  diasSalarioPendiente: 0, devengoPagas: 1, diasPagaExtra1: 0, diasPagaExtra2: 0,
  diasVacacionesAnuales: 30, diasTrabajadosAnio: 0, diasVacacionesDisfrutados: 0,
};
const calc = (c: Partial<EntradaFiniquito>) => calcularFiniquito({ ...base, ...c });

describe('España: finiquito', () => {
  it('salario pendiente: 42.000 en 14 pagas, 15 días = 3.000 / 30 × 15', () => {
    expect(calc({ brutoAnual: 42000, pagas: 14, diasSalarioPendiente: 15 }).salarioPendiente).toBe(1500);
  });

  it('el día 31 no suma más que una mensualidad', () => {
    expect(calc({ diasSalarioPendiente: 31 }).salarioPendiente).toBe(3041.67);
  });

  it('pagas extra anuales: 3.000 × (73 + 146) / 365', () => {
    expect(calc({ brutoAnual: 42000, pagas: 14, diasPagaExtra1: 73, diasPagaExtra2: 146 }).pagasExtra).toBe(1800);
  });

  it('paga extra semestral: mitad del semestre, y nunca más de una paga', () => {
    const c = { brutoAnual: 42000, pagas: 14 as const, devengoPagas: 2 as const };
    expect(calc({ ...c, diasPagaExtra1: 91.25 }).pagasExtra).toBe(1500);
    expect(calc({ ...c, diasPagaExtra1: 365 }).pagasExtra).toBe(3000);
  });

  it('con 12 pagas no hay pagas extra pendientes', () => {
    expect(calc({ diasPagaExtra1: 200 }).pagasExtra).toBe(0);
  });

  it('vacaciones: 30 × 146/365 = 12, menos 2 disfrutados', () => {
    const r = calc({ diasTrabajadosAnio: 146, diasVacacionesDisfrutados: 2 });
    expect(r.vacacionesPendientes).toBe(10);
    expect(r.vacaciones).toBe(1000);
  });

  it('vacaciones disfrutadas de más no generan importe negativo', () => {
    expect(calc({ diasTrabajadosAnio: 73, diasVacacionesDisfrutados: 20 }).vacaciones).toBe(0);
  });

  it('baja voluntaria: sin indemnización', () => {
    expect(calc({ anios: 10 }).indemnizacion).toBe(0);
  });

  it('improcedente, 5 años: 60 meses × 2,75 = 165 días', () => {
    const r = calc({ tipoCese: TIPOS_CESE.improcedente, anios: 5 });
    expect(r.indemnizacion).toBe(16500);
    expect(r.indemnizacionExenta).toBe(16500);
  });

  it('objetivo, 5 años 3 meses y 10 días: 64 meses × 20/12', () => {
    expect(calc({ tipoCese: TIPOS_CESE.objetivo, anios: 5, meses: 3, dias: 10 }).indemnizacion).toBe(10666.67);
  });

  it('tope objetivo: 360 días', () => {
    expect(calc({ tipoCese: TIPOS_CESE.objetivo, anios: 30 }).indemnizacion).toBe(36000);
  });

  it('tope improcedente: 720 días', () => {
    expect(calc({ tipoCese: TIPOS_CESE.improcedente, anios: 30 }).indemnizacion).toBe(72000);
  });

  it.each([
    [60, 10, 555], // 225 + 330, bajo el tope
    [120, 14, 720], // 450 + 462 = 912, tope 720
    [240, 10, 900], // solo el tramo previo supera 720: tope = 900
    [360, 0, 1260], // 1.350, tope de 42 mensualidades
  ])('transitorio: %i meses previos y %i años = %i días', (mesesAntes2012, anios, esperado) => {
    expect(diasIndemnizacion(TIPOS_CESE.improcedente, { anios, meses: 0, dias: 0, mesesAntes2012 })).toBe(esperado);
  });

  it('fin de contrato temporal: 1 año = 12 días, sin exención de IRPF', () => {
    const r = calc({ tipoCese: TIPOS_CESE.finTemporal, anios: 1 });
    expect(r.indemnizacion).toBe(1200);
    expect(r.indemnizacionExenta).toBe(0);
  });

  it('fin de contrato temporal: 6 meses se prorratean por días (183 × 12 / 365)', () => {
    expect(calc({ tipoCese: TIPOS_CESE.finTemporal, meses: 6 }).indemnizacion).toBe(601.64);
  });

  it('la exención de IRPF se limita a 180.000 €', () => {
    const r = calc({ brutoAnual: 365000, tipoCese: TIPOS_CESE.improcedente, anios: 30 });
    expect(r.indemnizacion).toBe(720000);
    expect(r.indemnizacionExenta).toBe(180000);
  });

  it('total: 1.013,89 + 1.000 + 16.500', () => {
    const r = calc({ tipoCese: TIPOS_CESE.improcedente, anios: 5, diasSalarioPendiente: 10, diasTrabajadosAnio: 146, diasVacacionesDisfrutados: 2 });
    expect(r.finiquito).toBe(2013.89);
    expect(r.total).toBe(18513.89);
  });

  it('rechaza entradas no válidas', () => {
    expect(() => calc({ brutoAnual: -1 })).toThrow(RangeError);
    expect(() => calc({ diasVacacionesAnuales: 22 })).toThrow(RangeError);
    expect(() => calc({ meses: 12 })).toThrow(RangeError);
    expect(() => calc({ tipoCese: 9 as never })).toThrow(RangeError);
    expect(() => calc({ tipoCese: TIPOS_CESE.finTemporal, mesesAntes2012: 3 })).toThrow(RangeError);
  });
});
