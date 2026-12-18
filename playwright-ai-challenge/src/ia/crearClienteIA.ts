import { configuracionIA } from '../config/ambientes';
import { ClienteClaude } from './ClienteClaude';
import type { ClienteIA } from './ClienteIA';
import { ClienteOllama } from './ClienteOllama';

const MODELO_POR_DEFECTO: Record<string, string> = {
  anthropic: 'claude-haiku-5-5',
  ollama: 'llama3.2:1b',
};

/** Crea el cliente según AI_PROVIDER: anthropic (Claude) u ollama. */
export function crearClienteIA(): ClienteIA {
  const { proveedor, clave, modelo, urlAnthropic, urlOllama } = configuracionIA();
  const elegido = modelo ?? MODELO_POR_DEFECTO[proveedor] ?? '';
  switch (proveedor) {
    case 'anthropic':
      return new ClienteClaude(clave, elegido, urlAnthropic);
    case 'ollama':
      return new ClienteOllama(elegido, urlOllama);
    default:
      throw new Error(`AI_PROVIDER "${proveedor}" no es válido. Use anthropic u ollama.`);
  }
}
