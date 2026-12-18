import { type Actor, Interaction, NavegarEnLaWeb, type Target } from '../screenplay';

/** Espera a que aparezca al menos un elemento del Target. Sin tiempo propio, usa el de las acciones. */
export class EsperarElemento extends Interaction {
  private constructor(
    private readonly elemento: Target,
    private readonly tiempo?: number,
  ) {
    super();
  }

  static visible(elemento: Target): EsperarElemento {
    return new EsperarElemento(elemento);
  }

  /** Para elementos que dependen de una respuesta lenta de la API. */
  hasta(milisegundos: number): EsperarElemento {
    return new EsperarElemento(this.elemento, milisegundos);
  }

  async performAs(actor: Actor): Promise<void> {
    await this.elemento
      .resolveFor(NavegarEnLaWeb.como(actor).page)
      .first()
      .waitFor({ state: 'visible', timeout: this.tiempo });
  }

  toString(): string {
    return `espera a ver ${this.elemento}`;
  }
}
