import fs from 'node:fs';
import path from 'node:path';
import type { Credenciales } from '../config/ambientes';
import { SinRespuestaDeLaApi } from './SinRespuestaDeLaApi';

const INTENTOS = 2;
const TIEMPO_POR_INTENTO = 30_000;

export type EstadoDeLaSesion = 'vigente' | 'renovada';


export async function asegurarSesion(
  baseURL: string,
  ruta: string,
  credenciales: () => Credenciales,
  { forzar = false } = {},
): Promise<EstadoDeLaSesion> {
  const guardado = forzar ? undefined : leerToken(ruta);
  if (guardado && (await tokenVigente(baseURL, guardado))) {
    return 'vigente';
  }
  const token = await iniciarSesion(baseURL, credenciales());
  guardarSesion(ruta, baseURL, token);
  return 'renovada';
}

async function tokenVigente(baseURL: string, token: string): Promise<boolean> {
  const respuesta = await enviar(baseURL, '/ui-api/auth/validate', { token });
  return respuesta.ok;
}

async function iniciarSesion(baseURL: string, { usuario, clave }: Credenciales): Promise<string> {
  const respuesta = await enviar(baseURL, '/ui-api/auth/login', { username: usuario, password: clave });
  const { token } = (await respuesta.json().catch(() => ({}))) as { token?: string };
  if (!respuesta.ok || !token) {
    throw new Error(
      `No se pudo iniciar sesión en el panel (estado ${respuesta.status}). Revise ADMIN_USUARIO y ADMIN_CLAVE en .env.`,
    );
  }
  return token;
}

/** POST con reintento ante fallas de conexión. Los errores muestran solo el método y la ruta, nunca el cuerpo. */
async function enviar(baseURL: string, rutaApi: string, cuerpo: object): Promise<Response> {
  for (let intento = 1; ; intento++) {
    try {
      return await fetch(new URL(rutaApi, baseURL), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cuerpo),
        signal: AbortSignal.timeout(TIEMPO_POR_INTENTO),
      });
    } catch {
      if (intento >= INTENTOS) {
        throw new SinRespuestaDeLaApi(`POST ${rutaApi}`, TIEMPO_POR_INTENTO / 1000);
      }
    }
  }
}

function leerToken(ruta: string): string | undefined {
  try {
    const { cookies } = JSON.parse(fs.readFileSync(ruta, 'utf8')) as { cookies: { name: string; value: string }[] };
    return cookies.find((cookie) => cookie.name === 'token')?.value;
  } catch {
    return undefined;
  }
}

/** Escribe la sesión con el formato de `storageState`: la misma cookie que crea el formulario del panel. */
function guardarSesion(ruta: string, baseURL: string, token: string): void {
  const { hostname } = new URL(baseURL);
  const cookie = {
    name: 'token',
    value: token,
    domain: hostname,
    path: '/',
    expires: -1,
    httpOnly: false,
    secure: false,
    sameSite: 'Lax',
  };
  fs.mkdirSync(path.dirname(ruta), { recursive: true });
  // Se escribe en un archivo temporal y se renombra: otro worker nunca lee una sesión a medio escribir.
  const temporal = `${ruta}.${process.pid}.tmp`;
  fs.writeFileSync(temporal, JSON.stringify({ cookies: [cookie], origins: [] }, null, 2));
  fs.renameSync(temporal, ruta);
}
