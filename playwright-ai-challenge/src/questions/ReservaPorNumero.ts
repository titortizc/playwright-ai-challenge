import { llamarApi, TIEMPO_DE_LA_API } from '../red/llamarApi';
import { type Actor, ConsumirApi, Question } from '../screenplay';

export type ReservaDelPanel = {
  bookingid: number;
  roomid: number;
  firstname: string;
  lastname: string;
  bookingdates: { checkin: string; checkout: string };
};

/** Consulta una reserva por su número. Devuelve `null` si ya no existe. Requiere la sesión de administrador. */
export class ReservaPorNumero extends Question<ReservaDelPanel | null> {
  private constructor(private readonly numero: number) {
    super();
  }

  static numero(numero: number): ReservaPorNumero {
    return new ReservaPorNumero(numero);
  }

  async answeredBy(actor: Actor): Promise<ReservaDelPanel | null> {
    const ruta = `/ui-api/booking/${this.numero}`;
    const { request } = ConsumirApi.como(actor);
    const respuesta = await llamarApi(`GET ${ruta}`, () => request.get(ruta, { timeout: TIEMPO_DE_LA_API }));
    if (respuesta.status() === 404) {
      return null;
    }
    const cuerpo = await respuesta.text();
    if (!respuesta.ok()) {
      throw new Error(`La consulta de la reserva ${this.numero} respondió ${respuesta.status()}: ${cuerpo.slice(0, 200)}`);
    }
    return JSON.parse(cuerpo) as ReservaDelPanel;
  }

  toString(): string {
    return `la reserva número ${this.numero}`;
  }
}
