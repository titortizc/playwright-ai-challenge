import fs from 'node:fs';
import path from 'node:path';
import { type Hoja, leerHojas } from './LibroExcel';
import { reemplazarEjemplos } from './TablaDeEjemplos';


/* * Llena las tablas de `Ejemplos` con los datos del Excel.
 * Cada hoja alimenta el feature de su mismo nombre y la columna `Escenario`
 * contiene el tag del esquema, sin la @. */

const CARPETA_FEATURES = path.resolve(__dirname, '../../features');
const COLUMNA_ESCENARIO = 'Escenario';

async function generarFeatures(): Promise<void> {
  const hojas = (await leerHojas()).filter((hoja) => hoja.columnas.includes(COLUMNA_ESCENARIO));
  if (hojas.length === 0) {
    throw new Error(`Ninguna hoja del Excel tiene la columna "${COLUMNA_ESCENARIO}".`);
  }
  hojas.forEach(actualizarFeature);
}

function actualizarFeature(hoja: Hoja): void {
  const ruta = path.join(CARPETA_FEATURES, `${hoja.nombre}.feature`);
  if (!fs.existsSync(ruta)) {
    throw new Error(`La hoja "${hoja.nombre}" no tiene un feature con su mismo nombre.`);
  }
  if (hoja.filas.length === 0) {
    throw new Error(`La hoja "${hoja.nombre}" no tiene filas.`);
  }

  const actual = fs.readFileSync(ruta, 'utf-8');
  const nuevo = escenariosDe(hoja).reduce((contenido, escenario) => llenarEscenario(contenido, hoja, escenario), actual);
  if (nuevo !== actual) {
    fs.writeFileSync(ruta, nuevo, 'utf-8');
  }
  console.log(`[datos] ${hoja.nombre}.feature: ${hoja.filas.length} caso(s)`);
}

function escenariosDe(hoja: Hoja): string[] {
  const indice = hoja.columnas.indexOf(COLUMNA_ESCENARIO);
  return [...new Set(hoja.filas.map((fila) => fila[indice] ?? ''))];
}

/** Solo usa las columnas con datos en el escenario: una hoja puede tener esquemas con columnas distintas. */
function llenarEscenario(contenido: string, hoja: Hoja, escenario: string): string {
  if (!escenario) {
    throw new Error(`La hoja "${hoja.nombre}" tiene una fila sin "${COLUMNA_ESCENARIO}".`);
  }
  const indice = hoja.columnas.indexOf(COLUMNA_ESCENARIO);
  const filas = hoja.filas.filter((fila) => fila[indice] === escenario);
  const usadas = hoja.columnas
    .map((_, columna) => columna)
    .filter((columna) => columna !== indice && filas.some((fila) => fila[columna] !== ''));

  return reemplazarEjemplos(
    contenido,
    `@${escenario}`,
    usadas.map((columna) => hoja.columnas[columna] ?? ''),
    filas.map((fila) => usadas.map((columna) => fila[columna] ?? '')),
  );
}

generarFeatures().catch((error: unknown) => {
  console.error(`[datos] ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
