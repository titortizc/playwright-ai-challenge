import { type Actor, Interaction, NavegarEnLaWeb, type Target } from '../screenplay';

export class EnviarReserva extends Interaction {
  static readonly ACEPTADA = 'reserva aceptada';
  static readonly NUMERO = 'número de la reserva';

  private constructor(private readonly boton: Target) {
    super();
  }

  static con(boton: Target): EnviarReserva {
    return new EnviarReserva(boton);
  }

  async performAs(actor: Actor): Promise<void> {
    const { page } = NavegarEnLaWeb.como(actor);
    const [peticion] = await Promise.all([
      page.waitForRequest(
        (candidata) => candidata.method() === 'POST' && new URL(candidata.url()).pathname === '/ui-api/booking',
      ),
      this.boton.resolveFor(page).click(),
    ]);
    const respuesta = await peticion.response();
    const aceptada = respuesta?.ok() ?? false;
    actor.remember(EnviarReserva.ACEPTADA, aceptada);
    if (respuesta && aceptada) {
      const { bookingid } = (await respuesta.json().catch(() => ({}))) as { bookingid?: number };
      actor.remember(EnviarReserva.NUMERO, bookingid);
    }
  }

  toString(): string {
    return `envía la reserva con ${this.boton}`;
  }
}
