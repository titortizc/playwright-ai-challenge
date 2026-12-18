import path from 'node:path';
import leerLibro, { type CellValue, type Sheet } from 'read-excel-file/node';

const RUTA_EXCEL = path.resolve(__dirname, '../../test-data/DATA_PLAYWRIGHT_AI.xlsx');

export type Hoja = {
  nombre: string;
  columnas: string[];
  filas: string[][];
};

export async function leerHojas(): Promise<Hoja[]> {
  const hojas = await leerLibro(RUTA_EXCEL);
  return hojas.map(convertirHoja);
}

function convertirHoja({ sheet, data }: Sheet): Hoja {
  const [columnas = [], ...filas] = data.map((fila) => fila.map(convertirCelda));
  return {
    nombre: sheet,
    columnas,
    filas: filas.filter((celdas) => celdas.some((celda) => celda !== '')),
  };
}

function convertirCelda(valor: CellValue | null): string {
  if (valor instanceof Date) {
    throw new Error('El Excel tiene una celda con formato de fecha. Use formato Texto: AAAA-MM-DD.');
  }
  return valor === null ? '' : String(valor).trim();
}
