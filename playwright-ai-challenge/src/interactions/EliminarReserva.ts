import { llamarApi, TIEMPO_DE_LA_API } from '../red/llamarApi';
import { type Actor, ConsumirApi, Interaction } from '../screenplay';

export class EliminarReserva extends Interaction {
  private constructor(private readonly numero: number) {
    super();
  }

  static numero(numero: number): EliminarReserva {
    return new EliminarReserva(numero);
  }

  async performAs(actor: Actor): Promise<void> {
    const ruta = `/ui-api/booking/${this.numero}`;
    const { request } = ConsumirApi.como(actor);
    const respuesta = await llamarApi(`DELETE ${ruta}`, () => request.delete(ruta, { timeout: TIEMPO_DE_LA_API }));
    if (!respuesta.ok()) {
      throw new Error(`No se pudo borrar la reserva ${this.numero}: ${respuesta.status()} ${await respuesta.text()}`);
    }
  }

  toString(): string {
    return `borra la reserva ${this.numero}`;
  }
}
