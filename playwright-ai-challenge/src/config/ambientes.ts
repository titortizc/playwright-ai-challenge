import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

const RUTA_ENV = path.resolve(__dirname, '../../.env');

// Las variables definidas en la terminal tienen prioridad sobre las del archivo .env.
if (fs.existsSync(RUTA_ENV)) {
  dotenv.config({ path: RUTA_ENV, quiet: true });
}

// La aplicación solo tiene una URL pública; los dos ambientes apuntan a ella.
const URL_POR_AMBIENTE: Record<string, string> = {
  qa: 'https://automationintesting.online',
  dev: 'https://automationintesting.online',
};

export function nombreAmbiente(): string {
  return (process.env.AMBIENTE?.trim() || 'qa').toLowerCase();
}

export function urlBase(): string {
  const ambiente = nombreAmbiente();
  const url = process.env.BASE_URL?.trim() || URL_POR_AMBIENTE[ambiente];
  if (!url) {
    const disponibles = Object.keys(URL_POR_AMBIENTE).join(', ');
    throw new Error(`El ambiente "${ambiente}" no existe. Ambientes disponibles: ${disponibles}`);
  }
  return url;
}

export type Credenciales = { usuario: string; clave: string };

/** Credenciales del panel de administración. Se leen de .env y nunca se guardan en el repositorio. */
export function credencialesAdministrador(): Credenciales {
  const usuario = process.env.ADMIN_USUARIO?.trim();
  const clave = process.env.ADMIN_CLAVE?.trim();
  if (!usuario || !clave) {
    throw new Error('Defina ADMIN_USUARIO y ADMIN_CLAVE en el archivo .env (vea .env.example).');
  }
  return { usuario, clave };
}

export type ConfiguracionIA = {
  proveedor: string;
  clave?: string;
  modelo?: string;
  urlAnthropic: string;
  urlOllama: string;
  maximoDeLlamadas: number;
};

/** Variables de IA del archivo .env. La clave se valida al usarla, para no exigirla a quien no corre escenarios @IA. */
export function configuracionIA(): ConfiguracionIA {
  const maximo = Number(process.env.AI_MAX_LLAMADAS?.trim() || 15);
  if (!Number.isInteger(maximo) || maximo < 0) {
    throw new Error('AI_MAX_LLAMADAS debe ser un número entero mayor o igual a 0.');
  }
  return {
    proveedor: (process.env.AI_PROVIDER?.trim() || 'anthropic').toLowerCase(),
    clave: process.env.AI_API_KEY?.trim() || undefined,
    modelo: process.env.AI_MODEL?.trim() || undefined,
    urlAnthropic: process.env.AI_BASE_URL?.trim() || 'https://api.anthropic.com',
    urlOllama: process.env.OLLAMA_URL?.trim() || 'http://localhost:11434',
    maximoDeLlamadas: maximo,
  };
}
