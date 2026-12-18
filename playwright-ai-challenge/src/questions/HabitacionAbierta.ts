import { type Actor, NavegarEnLaWeb, Question } from '../screenplay';

/** Número de la habitación que muestra la página de reserva. */
export class HabitacionAbierta extends Question<number> {
  static enLaReserva(): HabitacionAbierta {
    return new HabitacionAbierta();
  }

  async answeredBy(actor: Actor): Promise<number> {
    const { page } = NavegarEnLaWeb.como(actor);
    await page.waitForURL(/\/reservation\/\d+/);
    return Number(new URL(page.url()).pathname.split('/').pop());
  }

  toString(): string {
    return 'la habitación abierta';
  }
}
