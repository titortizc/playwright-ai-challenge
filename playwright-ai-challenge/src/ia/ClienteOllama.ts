import type { ClienteIA, Consulta, Respuesta } from './ClienteIA';

const TIEMPO_MAXIMO = 120_000;

type RespuestaDeOllama = {
  message?: { content?: string };
  prompt_eval_count?: number;
  eval_count?: number;
  error?: string;
};

/** Cliente de un modelo local de Ollama. No necesita clave. */
export class ClienteOllama implements ClienteIA {
  readonly proveedor = 'ollama';

  constructor(
    readonly modelo: string,
    private readonly url: string,
  ) {}

  async consultar({ instrucciones, mensaje, temperatura, maximoDeTokens }: Consulta): Promise<Respuesta> {
    const respuesta = await fetch(`${this.url}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model: this.modelo,
        stream: false,
        format: 'json',
        options: { temperature: temperatura, num_predict: maximoDeTokens },
        messages: [
          { role: 'system', content: instrucciones },
          { role: 'user', content: mensaje },
        ],
      }),
      signal: AbortSignal.timeout(TIEMPO_MAXIMO),
    }).catch(() => {
      throw new Error(`Ollama no responde en ${this.url}. Verifique que esté en ejecución.`);
    });
    const cuerpo = (await respuesta.json().catch(() => ({}))) as RespuestaDeOllama;
    if (!respuesta.ok) {
      throw new Error(`Ollama respondió ${respuesta.status}: ${cuerpo.error ?? 'sin detalle'}.`);
    }
    return {
      texto: cuerpo.message?.content ?? '',
      tokensDeEntrada: cuerpo.prompt_eval_count,
      tokensDeSalida: cuerpo.eval_count,
    };
  }
}
