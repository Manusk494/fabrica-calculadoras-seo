import { describe, expect, it } from 'vitest';
import {
  calcularFiniquitoMexico, diasVacaciones, type EntradaFiniquitoMexico,
} from '../../src/lib/calculators/mexico-finiquito-liquidacion';

const base: EntradaFiniquitoMexico = {
  salarioMensual: 15000, tipoBaja: 'despidoInjustificado', aniosCompletos: 3, diasDesdeAniversario: 73,
  diasTrabajadosAnio: 146, diasSalarioPendiente: 15, diasAguinaldo: 15, porcentajePrimaVacacional: 25,
  diasVacacionesPendientes: 0, diasVacacionesDisfrutados: 0, zonaFronteraNorte: false, incluirVeinteDias: false,
};
const calc = (cambios: Partial<EntradaFiniquitoMexico> = {}) => calcularFiniquitoMexico({ ...base, ...cambios });
/** Solo antigüedad: sin conceptos de finiquito. */
const soloSeparacion = { diasDesdeAniversario: 0, diasTrabajadosAnio: 0, diasSalarioPendiente: 0 };

describe('Finiquito y liquidación México 2026', () => {
  it('sigue la tabla de vacaciones del art. 76', () => {
    expect([1, 2, 5, 6, 10, 11, 16].map(diasVacaciones)).toEqual([12, 14, 20, 22, 22, 24, 26]);
  });

  it('calcula un despido injustificado', () => {
    // Diario 500; vacaciones 18 × 73/365 = 3.6 días; integrado 500 × (1 + 19.5/365) = 526.7123
    // Exento: 90 × 117.31 × 3 = 31,673.70; tasa = 1,402.82 / 15,000
    expect(calc()).toMatchObject({
      salarioPendiente: 7500, aguinaldo: 3000, vacaciones: 1800, primaVacacional: 450, finiquito: 12750,
      salarioIntegrado: 526.71, tresMeses: 47404.11, veinteDias: 0, primaAntiguedad: 19200,
      liquidacion: 66604.11, total: 79354.11,
      isrOrdinario: 869.75, isrGratificaciones: 0, isrLiquidacion: 3266.74, isr: 4136.49, neto: 75217.62,
    });
  });

  it('suma 20 días por año solo si se pide o si rescinde el trabajador', () => {
    // 5 años: integrado 500 × (1 + 20.5/365) = 528.0822
    const e = { aniosCompletos: 5, ...soloSeparacion };
    const esperado = { tresMeses: 47527.4, veinteDias: 52808.22, primaAntiguedad: 30000 };
    expect(calc({ ...e, incluirVeinteDias: true })).toMatchObject(esperado);
    expect(calc({ ...e, tipoBaja: 'rescisionPorElTrabajador' })).toMatchObject(esperado);
    expect(calc(e).veinteDias).toBe(0);
  });

  it('en renuncia paga prima de antigüedad solo desde 15 años', () => {
    const e = { tipoBaja: 'renuncia' as const, salarioMensual: 30000, incluirVeinteDias: true, ...soloSeparacion };
    expect(calc({ ...e, aniosCompletos: 14, diasDesdeAniversario: 364 }).primaAntiguedad).toBe(0);
    // Tope 2 × 315.04 = 630.08; 12 × 630.08 × 15
    expect(calc({ ...e, aniosCompletos: 15 })).toMatchObject({ primaAntiguedad: 113414.4, liquidacion: 113414.4, isr: 0 });
  });

  it('usa el tope de la frontera y aplica la tarifa a un gravado menor que el sueldo', () => {
    // 12 × 881.74 × 16 = 169,294.08; exento 168,926.40; gravado 367.68
    expect(calc({
      tipoBaja: 'renuncia', salarioMensual: 30000, aniosCompletos: 16, zonaFronteraNorte: true, ...soloSeparacion,
    })).toMatchObject({ primaAntiguedad: 169294.08, isrLiquidacion: 7.06, neto: 169287.02 });
  });

  it('retiene ISR del aguinaldo gravado con el art. 174', () => {
    // Gravado 15,000 - 3,519.30 = 11,480.70 al 21.36 %
    expect(calc({
      tipoBaja: 'renuncia', salarioMensual: 30000, aniosCompletos: 1, diasDesdeAniversario: 0,
      diasTrabajadosAnio: 365, diasSalarioPendiente: 0,
    })).toMatchObject({ total: 15000, isrGratificaciones: 2452.28, neto: 12547.72 });
  });

  it('respeta el salario mínimo como piso y no retiene sobre el sueldo mínimo', () => {
    // 12 × 315.04 × 2
    expect(calc({
      tipoBaja: 'despidoJustificado', salarioMensual: 9000, aniosCompletos: 2, diasDesdeAniversario: 0,
      diasTrabajadosAnio: 0, diasSalarioPendiente: 10,
    })).toMatchObject({ primaAntiguedad: 7560.96, tresMeses: 0, total: 10560.96, isr: 0 });
  });

  it('cuenta como año exento solo la fracción de más de seis meses', () => {
    const e = { salarioMensual: 60000, diasTrabajadosAnio: 0, diasSalarioPendiente: 0 };
    // Exento 31,673.70 con 182 días y 42,231.60 con 183; sin vacaciones ni aguinaldo por pagar
    const exentoVac = (dias: number) => calc({ ...e, diasDesdeAniversario: dias, diasVacacionesDisfrutados: 30 }).exento;
    expect(exentoVac(182)).toBe(31673.7);
    expect(exentoVac(183)).toBe(42231.6);
  });

  it('descuenta vacaciones disfrutadas sin negativos y suma las de años anteriores', () => {
    expect(calc({ diasVacacionesDisfrutados: 10, diasVacacionesPendientes: 4 }).vacaciones).toBe(2000);
  });

  it('devuelve ceros sin salario ni antigüedad en una renuncia', () => {
    expect(calc({ salarioMensual: 0, tipoBaja: 'renuncia', aniosCompletos: 0 })).toMatchObject({ total: 0, isr: 0, neto: 0 });
  });

  it('rechaza entradas no válidas', () => {
    expect(() => calc({ salarioMensual: -1 })).toThrow(RangeError);
    expect(() => calc({ diasAguinaldo: 14 })).toThrow(RangeError);
    expect(() => calc({ porcentajePrimaVacacional: 24 })).toThrow(RangeError);
    expect(() => calc({ aniosCompletos: 1.5 })).toThrow(RangeError);
    expect(() => calc({ diasDesdeAniversario: 365 })).toThrow(RangeError);
    expect(() => calc({ tipoBaja: undefined as never })).toThrow(RangeError);
  });
});
