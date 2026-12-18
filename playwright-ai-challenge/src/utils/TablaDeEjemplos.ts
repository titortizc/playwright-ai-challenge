const SANGRIA = ' '.repeat(6);

/** Reemplaza la tabla de `Ejemplos` del esquema que tiene el tag indicado. */
export function reemplazarEjemplos(feature: string, tag: string, columnas: string[], filas: string[][]): string {
  const lineas = feature.split(/\r?\n/);
  const inicio = buscarTabla(lineas, tag);
  const fin = lineas.findIndex((linea, indice) => indice >= inicio && !linea.trim().startsWith('|'));

  validarColumnas(lineas[inicio] ?? '', tag, columnas);
  lineas.splice(inicio, (fin < 0 ? lineas.length : fin) - inicio, ...formatear([columnas, ...filas]));
  return lineas.join('\n');
}

function buscarTabla(lineas: string[], tag: string): number {
  const lineaDelTag = lineas.findIndex((linea) => linea.trim().split(/\s+/).includes(tag));
  if (lineaDelTag < 0) {
    throw new Error(`El tag ${tag} no existe en el feature.`);
  }
  const siguienteTag = lineas.findIndex((linea, indice) => indice > lineaDelTag && linea.trim().startsWith('@'));
  const limite = siguienteTag < 0 ? lineas.length : siguienteTag;
  const ejemplos = lineas.findIndex(
    (linea, indice) => indice > lineaDelTag && indice < limite && linea.trim() === 'Ejemplos:',
  );
  if (ejemplos < 0) {
    throw new Error(`El esquema ${tag} no tiene una tabla de Ejemplos.`);
  }
  return ejemplos + 1;
}

function validarColumnas(encabezado: string, tag: string, columnas: string[]): void {
  const esperadas = encabezado.split('|').slice(1, -1).map((celda) => celda.trim());
  if (esperadas.join('|') !== columnas.join('|')) {
    throw new Error(
      `Las columnas de ${tag} no coinciden. Feature: ${esperadas.join(', ')}. Excel: ${columnas.join(', ')}.`,
    );
  }
}

function formatear(tabla: string[][]): string[] {
  const anchos = (tabla[0] ?? []).map((_, columna) => Math.max(...tabla.map((fila) => escapar(fila[columna]).length)));
  return tabla.map((fila) => {
    const celdas = anchos.map((ancho, columna) => escapar(fila[columna]).padEnd(ancho));
    return `${SANGRIA}| ${celdas.join(' | ')} |`;
  });
}

function escapar(valor = ''): string {
  return valor.replaceAll('\\', '\\\\').replaceAll('|', '\\|').replaceAll('\n', '\\n');
}
