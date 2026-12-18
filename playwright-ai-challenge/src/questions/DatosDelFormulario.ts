import type { Huesped } from '../models/Huesped';
import { type Actor, NavegarEnLaWeb, Question } from '../screenplay';
import { PaginaReserva } from '../userinterfaces/PaginaReserva';

/** Valores que tiene escritos el formulario de reserva. */
export class DatosDelFormulario extends Question<Huesped> {
  static deReserva(): DatosDelFormulario {
    return new DatosDelFormulario();
  }

  async answeredBy(actor: Actor): Promise<Huesped> {
    const { page } = NavegarEnLaWeb.como(actor);
    const [nombre, apellido, correo, telefono] = await Promise.all(
      [PaginaReserva.NOMBRE, PaginaReserva.APELLIDO, PaginaReserva.CORREO, PaginaReserva.TELEFONO].map((campo) =>
        campo.resolveFor(page).inputValue(),
      ),
    );
    return { nombre: nombre ?? '', apellido: apellido ?? '', correo: correo ?? '', telefono: telefono ?? '' };
  }

  toString(): string {
    return 'los datos escritos en el formulario';
  }
}
