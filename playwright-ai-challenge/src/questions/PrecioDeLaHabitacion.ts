import { type Actor, NavegarEnLaWeb, Question } from '../screenplay';
import { PaginaInicio } from '../userinterfaces/PaginaInicio';

export class PrecioDeLaHabitacion extends Question<number> {
  private constructor(private readonly tipo: string) {
    super();
  }

  static deTipo(tipo: string): PrecioDeLaHabitacion {
    return new PrecioDeLaHabitacion(tipo);
  }

  async answeredBy(actor: Actor): Promise<number> {
    const texto = await PaginaInicio.precio(this.tipo).resolveFor(NavegarEnLaWeb.como(actor).page).innerText();
    return Number(texto.match(/\d+/)?.[0]);
  }

  toString(): string {
    return `el precio de la habitación ${this.tipo}`;
  }
}
