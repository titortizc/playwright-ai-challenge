import { HacerClic } from '../interactions/HacerClic';
import { Estancia } from '../models/Estancia';
import { HabitacionAbierta } from '../questions/HabitacionAbierta';
import { type Actor, Task } from '../screenplay';
import { PaginaInicio } from '../userinterfaces/PaginaInicio';
import { BuscarDisponibilidad } from './BuscarDisponibilidad';
import { ConsultarHabitaciones } from './ConsultarHabitaciones';

const INTENTOS = 5;

export class ElegirHabitacion extends Task {
  static readonly ESTANCIA = 'estancia';
  static readonly HABITACION = 'número de habitación';

  private constructor(
    private readonly tipo: string,
    private readonly noches: number,
  ) {
    super();
  }

  static deTipo(tipo: string): { porNoches(noches: number): ElegirHabitacion } {
    return { porNoches: (noches) => new ElegirHabitacion(tipo, noches) };
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(ConsultarHabitaciones.disponibles());
    actor.remember(ElegirHabitacion.ESTANCIA, await this.buscarFechasLibres(actor));
    await actor.attemptsTo(HacerClic.en(PaginaInicio.reservar(this.tipo)));
    actor.remember(ElegirHabitacion.HABITACION, await actor.asksFor(HabitacionAbierta.enLaReserva()));
  }

  private async buscarFechasLibres(actor: Actor): Promise<Estancia> {
    for (let intento = 1; intento <= INTENTOS; intento++) {
      const estancia = Estancia.futura(this.noches);
      await actor.attemptsTo(BuscarDisponibilidad.para(estancia));
      if (actor.recall<string[]>(BuscarDisponibilidad.TIPOS_LIBRES).includes(this.tipo)) {
        return estancia;
      }
    }
    throw new Error(`No se encontraron fechas libres para la habitación ${this.tipo} en ${INTENTOS} intentos.`);
  }

  toString(): string {
    return `elige la habitación ${this.tipo} por ${this.noches} noches`;
  }
}
