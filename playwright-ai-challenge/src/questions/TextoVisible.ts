import { type Actor, NavegarEnLaWeb, Question, type Target } from '../screenplay';

/** Texto que muestra un elemento de la página. Espera a que el elemento sea visible. */
export class TextoVisible extends Question<string> {
  private constructor(private readonly elemento: Target) {
    super();
  }

  static de(elemento: Target): TextoVisible {
    return new TextoVisible(elemento);
  }

  async answeredBy(actor: Actor): Promise<string> {
    const localizador = this.elemento.resolveFor(NavegarEnLaWeb.como(actor).page);
    await localizador.waitFor({ state: 'visible' });
    return (await localizador.innerText()).trim();
  }

  toString(): string {
    return `el texto de ${this.elemento}`;
  }
}
