import { describe, expect, it } from 'vitest';
import {
  SUBSIDIO_MENSUAL, TARIFA_ISR_MENSUAL, calcularMexico, cuotaObreraImss, isrSegunTarifa,
} from '../../src/lib/calculators/mexico-salario-neto-isr';

describe('México: salario neto', () => {
  it('la tarifa es continua en cada límite (±1 centavo de redondeo oficial)', () => {
    for (const [limite] of TARIFA_ISR_MENSUAL.slice(1)) {
      expect(Math.abs(isrSegunTarifa(limite) - isrSegunTarifa(limite - 0.01))).toBeLessThan(0.03);
    }
  });

  it('salario mínimo: sin ISR ni cuota obrera', () => {
    const r = calcularMexico({ salarioBruto: 9577.22 });
    expect(r).toMatchObject({ isr: 0, imss: 0, neto: 9577.22, esMinimo: true });
  });

  it('ingreso bajo: aplica subsidio', () => {
    const r = calcularMexico({ salarioBruto: 11000 });
    expect(r.subsidio).toBe(SUBSIDIO_MENSUAL);
    expect(SUBSIDIO_MENSUAL).toBe(535.65);
    expect(r.isr).toBeCloseTo(420.95 + (11000 - 7168.52) * 0.1088 - 535.65, 2);
  });

  it('el subsidio termina en 11.492,66', () => {
    expect(calcularMexico({ salarioBruto: 11492.66 }).subsidio).toBeGreaterThan(0);
    expect(calcularMexico({ salarioBruto: 11492.67 }).subsidio).toBe(0);
  });

  it('ingreso medio: 20.000', () => {
    const r = calcularMexico({ salarioBruto: 20000 });
    expect(r.isr).toBeCloseTo(1856.84 + (20000 - 17533.65) * 0.2136, 2);
    // SBC diario 690,33; excedente sobre 3 UMA 338,40
    const sbc = (20000 / 30.4) * 1.0493;
    expect(r.imss).toBeCloseTo((sbc * 0.02375 + (sbc - 351.93) * 0.004) * 30.4, 2);
  });

  it('ingreso alto: IMSS topado en 25 UMA', () => {
    expect(cuotaObreraImss(200000)).toBe(cuotaObreraImss(500000));
    expect(calcularMexico({ salarioBruto: 500000 }).isr).toBeCloseTo(133488.54 + 74358 * 0.35, 2);
  });

  it('bruto - ISR - IMSS = neto', () => {
    for (const salarioBruto of [0, 9600, 15000, 60000, 150000]) {
      const r = calcularMexico({ salarioBruto });
      expect(r.bruto - r.isr - r.imss).toBeCloseTo(r.neto, 2);
      expect(r.neto).toBeGreaterThanOrEqual(0);
    }
  });
});
