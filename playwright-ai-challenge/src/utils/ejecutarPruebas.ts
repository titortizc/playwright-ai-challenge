import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(__dirname, '../..');
const PAUSA_VISIBLE_MS = '400';

function ejecutar(paquete: string, comando: string, argumentos: string[], entorno: NodeJS.ProcessEnv = {}): number {
  const { status, error } = spawnSync(process.execPath, [rutaDelComando(paquete, comando), ...argumentos], {
    cwd: RAIZ,
    stdio: 'inherit',
    env: { ...process.env, ...entorno },
  });
  if (error) {
    throw error;
  }
  return status ?? 1;
}

/** Ejecuta el archivo del paquete con Node, sin pasar por la consola del sistema operativo. */
function rutaDelComando(paquete: string, comando: string): string {
  const carpeta = path.join(RAIZ, 'node_modules', paquete);
  const { bin } = JSON.parse(fs.readFileSync(path.join(carpeta, 'package.json'), 'utf-8'));
  return path.join(carpeta, typeof bin === 'string' ? bin : bin[comando]);
}

function principal(): number {
  for (const carpeta of ['allure-results', 'allure-report']) {
    fs.rmSync(path.join(RAIZ, carpeta), { recursive: true, force: true });
  }

  const generacion =
    ejecutar('tsx', 'tsx', ['src/utils/generarFeatures.ts']) || ejecutar('playwright-bdd', 'bddgen', []);
  if (generacion !== 0) {
    return generacion;
  }

  const { argumentos, entorno } = interpretarOpciones(process.argv.slice(2));
  const pruebas = ejecutar('@playwright/test', 'playwright', ['test', ...argumentos], entorno);
  const reporte = ejecutar('allure', 'allure', ['generate', 'allure-results']);
  return pruebas || reporte;
}

/** Convierte las opciones propias en argumentos y variables para Playwright; las demás pasan sin cambios. */
function interpretarOpciones(recibidos: string[]): { argumentos: string[]; entorno: NodeJS.ProcessEnv } {
  const argumentos = recibidos.filter((opcion) => opcion !== '--visible' && opcion !== '--evidencias');
  const entorno: NodeJS.ProcessEnv = {};
  if (recibidos.includes('--visible')) {
    argumentos.push('--headed', '--workers=1');
    entorno.PAUSA_MS = process.env.PAUSA_MS ?? PAUSA_VISIBLE_MS;
  }
  // Lo que se ejecuta a la vista también queda grabado, para auditoría.
  if (recibidos.includes('--visible') || recibidos.includes('--evidencias')) {
    entorno.EVIDENCIAS = 'siempre';
  }
  return { argumentos, entorno };
}

process.exitCode = principal();
