import { describe, expect, it } from 'vitest';
import {
  TIPOS_RETA, TIPO_TOTAL_RETA, TRAMOS_2027, calcularCuotaAutonomos, cuotaDeBase, tramoPorRendimiento,
} from '../../src/lib/calculators/espana-cuota-autonomos';
import { motores } from '../../src/lib/calculators/registry';

const calcular = (ingresos: number, gastos = 0, meses = 12) => calcularCuotaAutonomos({ ingresos, gastos, meses });

describe('España: cuota de autónomos 2027', () => {
  it('suma un tipo total del 31,60 %', () => {
    const suma = Object.values(TIPOS_RETA).reduce((a, b) => a + b, 0);
    expect(suma).toBeCloseTo(TIPO_TOTAL_RETA, 10);
  });

  it('da las cuotas mínimas de los 15 tramos', () => {
    expect(TRAMOS_2027.map((t) => cuotaDeBase(t.baseMinima))).toEqual([
      206.53, 227.19, 268.5, 300.51, 303.61, 303.61, 361.44, 382.09,
      402.75, 428.56, 454.38, 480.2, 506.01, 547.32, 609.28,
    ]);
  });

  it('caso normal: 30.000 € de ingresos y 6.000 € de gastos', () => {
    // (30000 - 6000) × 0,93 / 12 = 1860 → general 5
    expect(calcular(30000, 6000)).toEqual({
      rendimientoMensual: 1860, tramo: 'General 5', baseMinima: 1209.15, baseMaxima: 2030,
      cuotaMinima: 382.09, cuotaMaxima: 641.48, totalPeriodo: 4585.08,
    });
  });

  it('respeta los límites de cada tramo', () => {
    const casos: [number, string][] = [
      [0, 'Reducido 1'], [670, 'Reducido 1'], [670.01, 'Reducido 2'], [900, 'Reducido 2'],
      [900.01, 'Reducido 3'], [1166.69, 'Reducido 3'], [1166.7, 'General 1'], [1300, 'General 1'],
      [1300.01, 'General 2'], [4050, 'General 10'], [4050.01, 'General 11'],
      [6000, 'General 11'], [6000.01, 'General 12'],
    ];
    for (const [rendimiento, tramo] of casos) expect(tramoPorRendimiento(rendimiento).nombre).toBe(tramo);
  });

  it('con pérdidas aplica el primer tramo reducido', () => {
    expect(calcular(1000, 5000)).toMatchObject({ rendimientoMensual: 0, tramo: 'Reducido 1', cuotaMinima: 206.53 });
  });

  it('ingresos altos usan la base máxima de 5.341,20 €', () => {
    // 120000 × 0,93 / 12 = 9300
    expect(calcular(120000)).toMatchObject({ tramo: 'General 12', cuotaMinima: 609.28, cuotaMaxima: 1687.82 });
  });

  it('promedia solo los meses de alta', () => {
    // (9000 - 1000) × 0,93 / 6 = 1240; 300,51 × 6 = 1803,06
    expect(calcular(9000, 1000, 6)).toMatchObject({ rendimientoMensual: 1240, tramo: 'General 1', totalPeriodo: 1803.06 });
  });

  it('rechaza valores no válidos', () => {
    expect(() => calcular(-1)).toThrow(RangeError);
    expect(() => calcular(1000, -1)).toThrow(RangeError);
    expect(() => calcular(NaN)).toThrow(RangeError);
    expect(() => calcular(1000, 0, 0)).toThrow(RangeError);
    expect(() => calcular(1000, 0, 13)).toThrow(RangeError);
  });

  it('está registrada en el mapa de motores', () => {
    const r = motores['espana-cuota-autonomos']({ ingresos: 30000, gastos: 6000, meses: 12 });
    expect(r.principal.valor).toBe(382.09);
    expect(r.nota).toContain('General 5');
  });
});
