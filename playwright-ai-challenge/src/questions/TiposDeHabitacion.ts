import { type Actor, NavegarEnLaWeb, Question } from '../screenplay';
import { PaginaInicio } from '../userinterfaces/PaginaInicio';

export class TiposDeHabitacion extends Question<string[]> {
  static publicados(): TiposDeHabitacion {
    return new TiposDeHabitacion();
  }

  async answeredBy(actor: Actor): Promise<string[]> {
    const { page } = NavegarEnLaWeb.como(actor);
    const textos = await PaginaInicio.TIPOS_DE_HABITACION.resolveFor(page).allInnerTexts();
    return textos.map((texto) => texto.trim());
  }

  toString(): string {
    return 'los tipos de habitación publicados';
  }
}
