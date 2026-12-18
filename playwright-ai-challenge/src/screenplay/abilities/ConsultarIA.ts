import { test } from '@playwright/test';
import { configuracionIA } from '../../config/ambientes';
import type { ClienteIA, Consulta } from '../../ia/ClienteIA';
import { registrarLlamada } from '../../ia/PresupuestoDeLlamadas';
import type { Ability } from '../Ability';
import type { Actor } from '../Actor';

/**
 * Permite al actor consultar la IA y recibir un objeto JSON.
 * Cada consulta cuenta contra AI_MAX_LLAMADAS y se adjunta al reporte (sin la clave).
 */
export class ConsultarIA implements Ability {
  private constructor(private readonly cliente: ClienteIA) {}

  static con(cliente: ClienteIA): ConsultarIA {
    return new ConsultarIA(cliente);
  }

  static como(actor: Actor): ConsultarIA {
    return actor.abilityTo(ConsultarIA);
  }

  async pedirJson<T>(consulta: Consulta): Promise<T> {
    registrarLlamada(configuracionIA().maximoDeLlamadas);
    const respuesta = await this.cliente.consultar(consulta);
    await test.info().attach('consulta a la IA', {
      contentType: 'application/json',
      body: JSON.stringify(
        { proveedor: this.cliente.proveedor, modelo: this.cliente.modelo, ...consulta, respuesta },
        null,
        2,
      ),
    });
    return extraerJson<T>(respuesta.texto);
  }

  toString(): string {
    return `consultar la IA (${this.cliente.proveedor})`;
  }
}

/** Algunos modelos rodean el JSON con texto o bloques de código: se toma desde la primera llave hasta la última. */
function extraerJson<T>(texto: string): T {
  const inicio = texto.indexOf('{');
  const fin = texto.lastIndexOf('}');
  if (inicio < 0 || fin < inicio) {
    throw new Error(`La IA no devolvió un JSON: ${texto.slice(0, 200)}`);
  }
  try {
    return JSON.parse(texto.slice(inicio, fin + 1)) as T;
  } catch {
    throw new Error(`La IA devolvió un JSON inválido: ${texto.slice(0, 200)}`);
  }
}
