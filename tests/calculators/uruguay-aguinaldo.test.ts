import { describe, expect, it } from 'vitest';
import { calculadoras } from '../../src/data/calculators';
import { calcularAguinaldoUruguay } from '../../src/lib/calculators/uruguay-aguinaldo';
import { motores } from '../../src/lib/calculators/registry';

const calcular = (totalSemestre: number, salarioMensual: number, hijos = 0, conyugeACargo = false) =>
  calcularAguinaldoUruguay({ totalSemestre, salarioMensual, hijos, conyugeACargo });

describe('Uruguay: aguinaldo', () => {
  it('semestre completo a $ 80.000 mensuales, sin familia a cargo', () => {
    // 480.000 / 12 = 40.000; 15 % = 6.000; 4,5 % = 1.800; 0,1 % = 40
    expect(calcular(480000, 80000)).toMatchObject({
      nominal: 40000, jubilatorio: 6000, fonasa: 1800, frl: 40, totalDescuentos: 7840, liquido: 32160,
    });
  });

  it('FONASA según hijos y cónyuge', () => {
    expect(calcular(480000, 80000, 2)).toMatchObject({ fonasa: 2400, liquido: 31560 }); // 6 %
    expect(calcular(480000, 80000, 0, true)).toMatchObject({ fonasa: 2600, liquido: 31360 }); // 6,5 %
    expect(calcular(480000, 80000, 2, true)).toMatchObject({ fonasa: 3200, liquido: 30760 }); // 8 %
  });

  it('borde de 2,5 BPC ($ 17.160) del sueldo mensual', () => {
    // 102.960 / 12 = 8.580
    expect(calcular(102960, 17160)).toMatchObject({ jubilatorio: 1287, fonasa: 257.4, frl: 8.58, liquido: 7027.02 });
    expect(calcular(102960, 17161)).toMatchObject({ fonasa: 386.1, liquido: 6898.32 });
    expect(calcular(102960, 17160, 3)).toMatchObject({ fonasa: 257.4 }); // 3 % también con hijos
    expect(calcular(102960, 17160, 0, true)).toMatchObject({ fonasa: 429, liquido: 6855.42 }); // 5 %
  });

  it('tope jubilatorio: mitad de $ 288.836', () => {
    // 144.418 x 15 % = 21.662,70
    expect(calcular(1733016, 300000)).toMatchObject({ nominal: 144418, jubilatorio: 21662.7 });
    expect(calcular(1733028, 300000)).toMatchObject({ nominal: 144419, jubilatorio: 21662.7 });
    // FONASA 4,5 % y FRL sin tope sobre 200.000
    expect(calcular(2400000, 400000)).toMatchObject({ jubilatorio: 21662.7, fonasa: 9000, frl: 200, liquido: 169137.3 });
  });

  it('redondea a centésimos', () => {
    expect(calcular(100000, 16000)).toMatchObject({ nominal: 8333.33, jubilatorio: 1250, fonasa: 250, frl: 8.33, liquido: 6825 });
  });

  it('semestre en cero', () => {
    expect(calcular(0, 0)).toMatchObject({ nominal: 0, totalDescuentos: 0, liquido: 0 });
  });

  it('rechaza entradas fuera de rango', () => {
    expect(() => calcular(-1, 80000)).toThrow(RangeError);
    expect(() => calcular(480000, -1)).toThrow(RangeError);
    expect(() => calcular(Number.NaN, 80000)).toThrow(RangeError);
    expect(() => calcular(480000, 80000, 21)).toThrow(RangeError);
  });

  it('el motor registrado funciona con los valores iniciales del formulario', () => {
    const calc = calculadoras.find((c) => c.slug === 'uruguay-aguinaldo')!;
    const valores = Object.fromEntries(calc.campos.map((c) => [c.id, c.valor]));
    expect(motores['uruguay-aguinaldo'](valores).principal.valor).toBe(32160);
  });
});
