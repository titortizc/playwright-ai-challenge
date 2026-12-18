import { expect, test } from '@playwright/test';
import type { ConsultarIA } from '../screenplay';

const LIMITE_DEL_TEXTO = 1_500;
const INSTRUCCIONES =
  'Evalúas si un texto cumple una intención. Sé estricto: si el texto contradice la intención o no la cumple ' +
  'por completo, la respuesta es false. Responde solo con un objeto JSON: ' +
  '{"cumple": true o false, "razon": "explicación en español de máximo 20 palabras"}.';

export type Veredicto = { cumple: boolean; razon: string };

/** Aserción semántica: `expectAI(texto, intencion)` y su negación `expectAI.not(texto, intencion)`. */
export type ExpectAI = ((texto: string, intencion: string) => Promise<void>) & {
  not: (texto: string, intencion: string) => Promise<void>;
};

/**
 * Opción B: en lugar de comparar el texto exacto, la IA decide si el texto cumple la intención.
 * Si no se cumple lo esperado, la prueba falla con la razón que dio la IA.
 */
export function crearExpectAI(ia: ConsultarIA): ExpectAI {
  const afirmar = (esperado: boolean) => async (texto: string, intencion: string) => {
    const nombre = `expectAI${esperado ? '' : '.not'}: "${intencion}"`;
    await test.step(nombre, async () => {
      const { cumple, razon } = await evaluar(ia, texto, intencion);
      const descripcion = esperado ? 'cumpliera' : 'no cumpliera';
      expect(cumple, `Se esperaba que el texto ${descripcion} la intención. La IA respondió: ${razon}`).toBe(esperado);
    });
  };
  return Object.assign(afirmar(true), { not: afirmar(false) });
}

async function evaluar(ia: ConsultarIA, texto: string, intencion: string): Promise<Veredicto> {
  const veredicto = await ia.pedirJson<Partial<Veredicto>>({
    instrucciones: INSTRUCCIONES,
    mensaje: `Intención: ${intencion}\nTexto:\n"""${texto.slice(0, LIMITE_DEL_TEXTO)}"""`,
    temperatura: 0,
    maximoDeTokens: 100,
  });
  if (typeof veredicto.cumple !== 'boolean') {
    throw new Error(`La IA no indicó si el texto cumple la intención: ${JSON.stringify(veredicto)}`);
  }
  return { cumple: veredicto.cumple, razon: veredicto.razon ?? 'sin razón' };
}
