import { test } from '@playwright/test';
import { type Actor, Interaction, NavegarEnLaWeb } from '../screenplay';

/** Errores del navegador que indican un corte de conexión, no una falla de la aplicación. */
const ERROR_DE_CONEXION = /net::ERR_(CONNECTION_\w+|TIMED_OUT|NETWORK_CHANGED|INTERNET_DISCONNECTED|ADDRESS_UNREACHABLE)/;

export class AbrirRuta extends Interaction {
  private constructor(private readonly ruta: string) {
    super();
  }

  static en(ruta: string): AbrirRuta {
    return new AbrirRuta(ruta);
  }

  async performAs(actor: Actor): Promise<void> {
    const page = NavegarEnLaWeb.como(actor).page;
    try {
      await page.goto(this.ruta);
    } catch (error) {
      const motivo = error instanceof Error ? ERROR_DE_CONEXION.exec(error.message)?.[0] : undefined;
      if (!motivo) {
        throw error;
      }
      await test.info().attach('reintento de red', { body: `${this.ruta}: ${motivo}`, contentType: 'text/plain' });
      // Tras el corte, Chrome abre su página de error; se espera a que cargue para no interrumpirla.
      await page.waitForURL(/^chrome-error:/, { timeout: 5_000 }).catch(() => undefined);
      await page.goto(this.ruta);
    }
  }

  toString(): string {
    return `abre la ruta "${this.ruta}"`;
  }
}
