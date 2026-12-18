import { EscribirFecha } from '../interactions/EscribirFecha';
import { TIEMPO_CON_AUTOREPARACION } from '../ia/AutoReparacion';
import { HacerClic } from '../interactions/HacerClic';
import type { Estancia } from '../models/Estancia';
import { type Actor, NavegarEnLaWeb, Task } from '../screenplay';
import { PaginaInicio } from '../userinterfaces/PaginaInicio';

type RespuestaDeHabitaciones = { rooms?: { type: string }[] };

export class BuscarDisponibilidad extends Task {
  static readonly TIPOS_LIBRES = 'tipos libres';

  private constructor(private readonly estancia: Estancia) {
    super();
  }

  static para(estancia: Estancia): BuscarDisponibilidad {
    return new BuscarDisponibilidad(estancia);
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      EscribirFecha.con(this.estancia.entrada).en(PaginaInicio.FECHA_DE_ENTRADA),
      EscribirFecha.con(this.estancia.salida).en(PaginaInicio.FECHA_DE_SALIDA),
    );

    const { entrada, salida } = this.estancia;
    // El clic puede pasar por la auto-reparación (opción A), que tarda más que el tiempo normal de una acción.
    // Se espera cualquier búsqueda y después se comparan las fechas: si el sitio buscó otras, falla de inmediato y lo
    // dice, en lugar de esperar una respuesta que no va a llegar.
    const respuesta = NavegarEnLaWeb.como(actor).page.waitForResponse(
      (candidata) => {
        const url = new URL(candidata.url());
        return url.pathname.endsWith('/room') && url.searchParams.has('checkin');
      },
      { timeout: TIEMPO_CON_AUTOREPARACION },
    );
    const [resultado] = await Promise.all([
      respuesta,
      actor.attemptsTo(HacerClic.en(PaginaInicio.CONSULTAR_DISPONIBILIDAD)),
    ]);
    const buscadas = new URL(resultado.url()).searchParams;
    if (buscadas.get('checkin') !== entrada || buscadas.get('checkout') !== salida) {
      throw new Error(
        `El sitio buscó del ${buscadas.get('checkin')} al ${buscadas.get('checkout')}, no del ${entrada} al ${salida}.`,
      );
    }

    const { rooms = [] }: RespuestaDeHabitaciones = await resultado.json();
    actor.remember(BuscarDisponibilidad.TIPOS_LIBRES, rooms.map(({ type }) => type));
  }

  toString(): string {
    return `busca disponibilidad para ${this.estancia}`;
  }
}
