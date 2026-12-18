import type { ClienteIA, Consulta, Respuesta } from './ClienteIA';

const VERSION_DE_LA_API = '2023-06-01';
const TIEMPO_MAXIMO = 60_000;

type RespuestaDeClaude = {
  content?: { type: string; text?: string }[];
  stop_reason?: string;
  usage?: { input_tokens?: number; output_tokens?: number };
  error?: { message?: string };
};

/** Cliente de la API de mensajes de Claude. La clave viaja solo en el encabezado y nunca se muestra. */
export class ClienteClaude implements ClienteIA {
  readonly proveedor = 'anthropic';

  constructor(
    private readonly clave: string | undefined,
    readonly modelo: string,
    private readonly url: string,
  ) {}

  // La temperatura no se envía: los modelos actuales de Claude rechazan con 400 cualquier valor distinto del de
  // por defecto. La estabilidad del veredicto (opción B) se logra con instrucciones precisas.
  async consultar({ instrucciones, mensaje, maximoDeTokens }: Consulta): Promise<Respuesta> {
    if (!this.clave) {
      throw new Error('Defina AI_API_KEY en el archivo .env para usar Claude.');
    }
    const respuesta = await fetch(`${this.url}/v1/messages`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': this.clave,
        'anthropic-version': VERSION_DE_LA_API,
      },
      body: JSON.stringify({
        model: this.modelo,
        max_tokens: maximoDeTokens,
        // Haiku 5.5 piensa por defecto y ese razonamiento consume max_tokens antes de responder.
        // Para respuestas cortas en JSON no hace falta: se apaga y se ahorran tokens.
        thinking: { type: 'disabled' },
        system: instrucciones,
        messages: [{ role: 'user', content: mensaje }],
      }),
      signal: AbortSignal.timeout(TIEMPO_MAXIMO),
    });
    const cuerpo = (await respuesta.json().catch(() => ({}))) as RespuestaDeClaude;
    if (!respuesta.ok) {
      throw new Error(explicarError(respuesta.status, cuerpo.error?.message));
    }
    const texto = (cuerpo.content ?? [])
      .filter((parte) => parte.type === 'text')
      .map((parte) => parte.text ?? '')
      .join('');
    if (!texto && cuerpo.stop_reason === 'max_tokens') {
      throw new Error(`Claude agotó los ${maximoDeTokens} tokens permitidos antes de responder.`);
    }
    return {
      texto,
      tokensDeEntrada: cuerpo.usage?.input_tokens,
      tokensDeSalida: cuerpo.usage?.output_tokens,
    };
  }
}

function explicarError(estado: number, detalle = 'sin detalle'): string {
  const causa: Record<number, string> = {
    401: 'la clave no es válida. Revise AI_API_KEY en .env',
    403: 'la clave no tiene permiso para este modelo',
    404: 'el modelo no existe. Revise AI_MODEL en .env',
    429: 'se superó el límite de uso o el saldo. Revise Claude Console',
  };
  return `Claude respondió ${estado}: ${(causa[estado] ?? detalle).replace(/\.+$/, '')}.`;
}
