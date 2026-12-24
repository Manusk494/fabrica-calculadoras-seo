/** Puntuación del roadmap: demanda del país (analytics), cobertura faltante y orden del roadmap. */
export const paisesInfo = {
  UY: { nombre: 'Uruguay', variante: 'es-UY', moneda: 'UYU' },
  AR: { nombre: 'Argentina', variante: 'es-AR', moneda: 'ARS' },
  MX: { nombre: 'México', variante: 'es-MX', moneda: 'MXN' },
  ES: { nombre: 'España', variante: 'es-ES', moneda: 'EUR' },
  CO: { nombre: 'Colombia', variante: 'es-CO', moneda: 'COP' },
  CL: { nombre: 'Chile', variante: 'es-CL', moneda: 'CLP' },
};

/**
 * Hasta 50 puntos por impresiones del país, 40 por falta de cobertura y 10 por prioridad en el roadmap.
 * Selección voraz: cada elegida cuenta como cobertura, así el lote se reparte entre países.
 */
export function planificar({ pendientes, registro, analytics, tamano }) {
  const paisDe = new Map(registro.map((c) => [c.slug, c.pais]));
  const impresiones = {};
  for (const p of analytics.paginas) {
    const pais = paisDe.get(p.slug);
    if (pais) impresiones[pais] = (impresiones[pais] ?? 0) + p.impresiones;
  }
  const maximo = Math.max(1, ...Object.values(impresiones));
  const cobertura = {};
  for (const { pais } of registro) cobertura[pais] = (cobertura[pais] ?? 0) + 1;

  const restantes = pendientes.map((c, orden) => ({ ...c, orden }));
  const lote = [];
  while (lote.length < tamano && restantes.length) {
    const puntuar = (c) =>
      Math.round((50 * (impresiones[c.pais] ?? 0)) / maximo + 40 / (1 + (cobertura[c.pais] ?? 0)) + 10 * (1 - c.orden / pendientes.length));
    restantes.sort((a, b) => puntuar(b) - puntuar(a) || a.orden - b.orden);
    const elegida = restantes.shift();
    lote.push({ ...elegida, puntos: puntuar(elegida) });
    cobertura[elegida.pais] = (cobertura[elegida.pais] ?? 0) + 1;
  }
  return lote;
}
