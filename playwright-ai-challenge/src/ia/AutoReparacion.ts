import { errors, type Locator, type Page, test } from '@playwright/test';
import { type Actor, ConsultarIA, NavegarEnLaWeb, type Target } from '../screenplay';

export type TipoDeAccion = 'clic' | 'escritura';

/** Tiempo del primer intento con el localizador normal, antes de considerar que el selector cambió. */
const TIEMPO_PRIMER_INTENTO = 5_000;
const TIEMPO_CARGA_DE_LA_PAGINA = 15_000;

export const TIEMPO_CON_AUTOREPARACION = 60_000;
const LIMITE_DEL_HTML = 8_000;
const INSTRUCCIONES =
  'Eres experto en selectores para pruebas web. Te doy la descripción de un elemento, el selector que dejó de ' +
  'funcionar y el HTML actual del contenedor donde está. Propón el selector CSS (o XPath si necesitas el texto ' +
  'visible) que, buscado dentro de ese contenedor, encuentre exactamente un elemento: el descrito. Prefiere ' +
  'atributos estables (name, placeholder, type, texto visible) a clases de estilo. Responde solo con un objeto ' +
  'JSON: {"selector": "...", "razon": "máximo 15 palabras"}.';

export const ELEMENTOS_REPARADOS = 'selectores reparados por IA';

export async function actuarConAutoReparacion(
  actor: Actor,
  elemento: Target,
  tipo: TipoDeAccion,
  accion: (localizador: Locator) => Promise<void>,
): Promise<void> {
  const { page } = NavegarEnLaWeb.como(actor);
  const nombre = elemento.toString();
  const reparados = selectoresReparados(actor);
  const yaReparado = reparados.get(nombre);
  if (yaReparado && (await esUtilizable(yaReparado, tipo)) === null) {
    return accion(yaReparado);
  }

  const original = elemento.resolveFor(page);
  if (await aparece(original, TIEMPO_PRIMER_INTENTO)) {
    return accion(original);
  }
  await page.waitForLoadState('networkidle', { timeout: TIEMPO_CARGA_DE_LA_PAGINA }).catch(() => undefined);
  if (await aparece(original, 0)) {
    return accion(original);
  }

  const ia = consultorDe(actor);
  if (!ia) {
    return accion(original);
  }
  const reparado = await test.step(`IA repara el selector de ${nombre}`, () =>
    repararSelector(ia, page, elemento, String(original), tipo),
  );
  reparados.set(nombre, reparado);
  await accion(reparado);
}

async function aparece(localizador: Locator, tiempo: number): Promise<boolean> {
  try {
    await localizador.first().waitFor({ state: 'visible', timeout: tiempo || 1 });
    return true;
  } catch (error) {
    if (error instanceof errors.TimeoutError) {
      return false;
    }
    throw error;
  }
}

function consultorDe(actor: Actor): ConsultarIA | undefined {
  try {
    return ConsultarIA.como(actor);
  } catch {
    return undefined;
  }
}

async function repararSelector(
  ia: ConsultarIA,
  page: Page,
  elemento: Target,
  original: string,
  tipo: TipoDeAccion,
): Promise<Locator> {
  const nombre = elemento.toString();
  const contenedor = await contenedorVisible(page, elemento.contenedor);
  const html = await htmlResumido(contenedor ?? page.locator('body'));
  const descripcion = tipo === 'clic' ? 'botón o enlace' : 'campo de texto';
  const { selector, razon } = await ia.pedirJson<{ selector?: string; razon?: string }>({
    instrucciones: INSTRUCCIONES,
    mensaje:
      `Elemento: ${nombre} (${descripcion}).\nSelector que falló: ${original}\n` +
      `Contenedor: ${contenedor ? elemento.contenedor : 'body'}\nHTML del contenedor:\n${html}`,
    temperatura: 0,
    maximoDeTokens: 200,
  });
  if (!selector) {
    throw new Error(`La IA no propuso un selector para ${nombre}.`);
  }
  const { localizador, problema } = await elegirLocalizador(page, contenedor, selector, tipo);
  if (!localizador) {
    throw new Error(`La IA propuso "${selector}" para ${nombre}, pero ${problema}. No se usó.`);
  }
  const ubicacion = contenedor ? `${elemento.contenedor} >> ${selector}` : selector;
  await test.info().attach(`selector reparado: ${nombre}`, {
    contentType: 'application/json',
    body: JSON.stringify({ elemento: nombre, selectorOriginal: original, selectorNuevo: ubicacion, razon }, null, 2),
  });
  test.info().annotations.push({
    type: 'selector reparado por IA',
    description: `${nombre}: ${original} → ${ubicacion}. Revise si la página cambió.`,
  });
  return localizador;
}

/** El contenedor del elemento, si está declarado y aparece en la página. */
async function contenedorVisible(page: Page, selector?: string): Promise<Locator | undefined> {
  if (!selector) {
    return undefined;
  }
  const contenedor = page.locator(selector).first();
  return (await contenedor.isVisible().catch(() => false)) ? contenedor : undefined;
}

/**
 * Busca el selector propuesto primero dentro del contenedor y, si ahí no encuentra un único elemento,
 * en toda la página. Un XPath que empieza en "//" se vuelve relativo al contenedor.
 */
async function elegirLocalizador(
  page: Page,
  contenedor: Locator | undefined,
  selector: string,
  tipo: TipoDeAccion,
): Promise<{ localizador?: Locator; problema: string }> {
  const relativo = selector.startsWith('//') ? `xpath=.${selector}` : selector;
  const candidatos = contenedor ? [contenedor.locator(relativo), page.locator(selector)] : [page.locator(selector)];
  let problema = '';
  for (const candidato of candidatos) {
    problema = (await esUtilizable(candidato, tipo)) ?? '';
    if (!problema) {
      return { localizador: candidato, problema };
    }
  }
  return { problema };
}

/** Devuelve el problema del selector, o null si encuentra un único elemento visible y del tipo esperado. */
async function esUtilizable(localizador: Locator, tipo: TipoDeAccion): Promise<string | null> {
  const cantidad = await localizador.count().catch(() => -1);
  if (cantidad !== 1) {
    return cantidad < 0 ? 'el selector no es válido' : `encuentra ${cantidad} elementos en lugar de uno`;
  }
  if (!(await localizador.isVisible())) {
    return 'el elemento no es visible';
  }
  const esDelTipo = await localizador.evaluate((nodo, esperado) => {
    const etiqueta = nodo.tagName.toLowerCase();
    const rol = nodo.getAttribute('role');
    if (esperado === 'clic') {
      const tipoDeInput = (nodo as HTMLInputElement).type;
      return (
        ['button', 'a'].includes(etiqueta) ||
        ['button', 'link'].includes(rol ?? '') ||
        (etiqueta === 'input' && ['button', 'submit'].includes(tipoDeInput))
      );
    }
    return etiqueta === 'textarea' || (etiqueta === 'input' && !['button', 'submit', 'checkbox', 'radio'].includes((nodo as HTMLInputElement).type));
  }, tipo);
  return esDelTipo ? null : `el elemento no es un ${tipo === 'clic' ? 'botón o enlace' : 'campo de texto'}`;
}

/** HTML del contenedor sin lo que no ayuda a elegir un selector, para enviar pocos tokens. */
async function htmlResumido(contenedor: Locator): Promise<string> {
  const html = await contenedor.evaluate((nodo) => {
    const copia = nodo.cloneNode(true) as HTMLElement;
    copia
      .querySelectorAll('script, style, svg, img, iframe, noscript, nav, footer, .rbc-calendar')
      .forEach((nodo) => nodo.remove());
    const permitidos = ['id', 'class', 'name', 'type', 'role', 'placeholder', 'href', 'for'];
    copia.querySelectorAll('*').forEach((nodo) => {
      for (const atributo of Array.from(nodo.attributes)) {
        if (!permitidos.includes(atributo.name) && !atributo.name.startsWith('aria-')) {
          nodo.removeAttribute(atributo.name);
        }
      }
    });
    return copia.outerHTML.replace(/\s+/g, ' ');
  });
  return html.length > LIMITE_DEL_HTML ? `${html.slice(0, LIMITE_DEL_HTML)}…` : html;
}

export function selectoresReparados(actor: Actor): Map<string, Locator> {
  try {
    return actor.recall<Map<string, Locator>>(ELEMENTOS_REPARADOS);
  } catch {
    const nuevos = new Map<string, Locator>();
    actor.remember(ELEMENTOS_REPARADOS, nuevos);
    return nuevos;
  }
}
