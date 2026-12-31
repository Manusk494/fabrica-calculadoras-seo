import { describe, expect, it } from 'vitest';
import { calcularEnvioGratis, type EntradaEnvioGratis } from '../../src/lib/calculators/ecommerce-envio-gratis-ticket-minimo';
import { motores } from '../../src/lib/calculators/registry';
import { calculadoras } from '../../src/data/calculators';

const base: EntradaEnvioGratis = {
  ticket: 1000, envioCliente: 100, costoEnvio: 120, mercaderia: 50, iva: 25, comision: 5, comisionFija: 10, tipoCambio: 40,
};
const calc = (extra: Partial<EntradaEnvioGratis> = {}) => calcularEnvioGratis({ ...base, ...extra });
const ficha = calculadoras.find((c) => c.slug === 'ecommerce-envio-gratis-ticket-minimo')!;
const iniciales = Object.fromEntries(ficha.campos.map((c) => [c.id, c.valor]));
const motor = motores['ecommerce-envio-gratis-ticket-minimo']!;

describe('envío gratis: ticket mínimo', () => {
  it('mantiene la ganancia por pedido', () => {
    // mu = 0,8 - 0,5 - 0,05 = 0,25; mínimo = 1000 + 100 x 0,75 / 0,25 = 1300.
    expect(calc()).toEqual({
      ticketMinimo: 1300, ticketMinimoUsd: 32.5, aumentoTicket: 300, aumentoTicketPorcentaje: 30,
      precioAlternativo: 1100, subaPrecioPorcentaje: 10, gananciaAntes: 195, gananciaDespues: 195, gananciaDespuesUsd: 4.88,
    });
  });

  it('sin envío cobrado, el mínimo es el ticket actual', () => {
    expect(calc({ envioCliente: 0 })).toMatchObject({ ticketMinimo: 1000, aumentoTicket: 0, subaPrecioPorcentaje: 0 });
  });

  it('rechaza margen no positivo y rangos inválidos', () => {
    expect(() => calc({ mercaderia: 75 })).toThrow(RangeError);
    expect(() => calc({ mercaderia: 90 })).toThrow(RangeError);
    for (const malo of [{ ticket: 0 }, { envioCliente: -1 }, { mercaderia: 101 }, { tipoCambio: 0 }, { costoEnvio: NaN }]) {
      expect(() => calc(malo)).toThrow(RangeError);
    }
  });

  it('el motor registrado usa la moneda elegida y muestra dólares', () => {
    const r = motor(iniciales);
    expect(r.principal.moneda).toBe('UYU');
    expect(r.filas.some((f) => f.moneda === 'USD')).toBe(true);
  });

  it('con USD ignora el campo de tipo de cambio', () => {
    expect(motor({ ...iniciales, moneda: 6, tipoCambio: 40 })).toEqual(motor({ ...iniciales, moneda: 6, tipoCambio: 1 }));
  });
});
