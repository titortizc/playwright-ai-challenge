import type { BrowserContext, Request, TestInfo } from '@playwright/test';

const API = '/ui-api/';
const LIMITE_DEL_CUERPO = 4_000;
const ENCABEZADOS_OCULTOS = ['cookie', 'set-cookie', 'authorization'];
const CAMPOS_OCULTOS = /"(password|token|clave)"\s*:\s*"[^"]*"/gi;

type Intercambio = {
  metodo: string;
  url: string;
  estado: number | string;
  encabezadosPeticion: Record<string, string>;
  cuerpoPeticion?: string;
  cuerpoRespuesta?: string;
};

/**
 * Guarda las peticiones y respuestas de la API de la aplicación (`/ui-api/`) y las adjunta al reporte.
 * Oculta cookies, tokens y claves para que no queden en Allure.
 */
export class RegistroDeRed {
  private readonly pendientes: Promise<Intercambio>[] = [];

  observar(contexto: BrowserContext): void {
    contexto.on('requestfinished', (peticion) => this.anotar(peticion));
    contexto.on('requestfailed', (peticion) => this.anotar(peticion));
  }

  async adjuntar(testInfo: TestInfo): Promise<void> {
    const intercambios = await Promise.all(this.pendientes);
    if (intercambios.length > 0) {
      await testInfo.attach('peticiones y respuestas de la API', {
        body: JSON.stringify(intercambios, null, 2),
        contentType: 'application/json',
      });
    }
  }

  private anotar(peticion: Request): void {
    if (peticion.url().includes(API)) {
      this.pendientes.push(describir(peticion));
    }
  }
}

async function describir(peticion: Request): Promise<Intercambio> {
  const respuesta = await peticion.response().catch(() => null);
  return {
    metodo: peticion.method(),
    url: peticion.url(),
    estado: respuesta?.status() ?? `sin respuesta: ${peticion.failure()?.errorText ?? 'desconocido'}`,
    encabezadosPeticion: ocultarEncabezados(peticion.headers()),
    cuerpoPeticion: limpiar(peticion.postData() ?? undefined),
    cuerpoRespuesta: limpiar(await respuesta?.text().catch(() => undefined)),
  };
}

function ocultarEncabezados(encabezados: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(encabezados).map(([nombre, valor]) => [
      nombre,
      ENCABEZADOS_OCULTOS.includes(nombre.toLowerCase()) ? '***' : valor,
    ]),
  );
}

function limpiar(cuerpo?: string): string | undefined {
  if (!cuerpo) {
    return undefined;
  }
  const oculto = cuerpo.replace(CAMPOS_OCULTOS, '"$1":"***"');
  return oculto.length > LIMITE_DEL_CUERPO ? `${oculto.slice(0, LIMITE_DEL_CUERPO)}… (recortado)` : oculto;
}
