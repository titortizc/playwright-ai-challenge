/** Una consulta a la IA. Se piden respuestas cortas en JSON para gastar pocos tokens. */
export type Consulta = {
  instrucciones: string;
  mensaje: string;

  temperatura: number;
  maximoDeTokens: number;
};

export type Respuesta = {
  texto: string;
  tokensDeEntrada?: number;
  tokensDeSalida?: number;
};

/** Proveedor de IA. Claude y Ollama implementan la misma interfaz y se eligen con AI_PROVIDER. */
export interface ClienteIA {
  readonly proveedor: string;
  readonly modelo: string;
  consultar(consulta: Consulta): Promise<Respuesta>;
}
