import { type Actor, NavegarEnLaWeb, Question, type Target } from '../screenplay';
import { PaginaReserva } from '../userinterfaces/PaginaReserva';

export type Resumen = {
  precioPorNoche: number;
  noches: number;
  total: number;
};

export class ResumenDelPrecio extends Question<Resumen> {
  static deLaReserva(): ResumenDelPrecio {
    return new ResumenDelPrecio();
  }

  async answeredBy(actor: Actor): Promise<Resumen> {
    const [precioPorNoche = NaN, noches = NaN] = await leerNumeros(actor, PaginaReserva.PRECIO_POR_NOCHES);
    const [total = NaN] = await leerNumeros(actor, PaginaReserva.TOTAL);
    return { precioPorNoche, noches, total };
  }

  toString(): string {
    return 'el resumen del precio';
  }
}

async function leerNumeros(actor: Actor, elemento: Target): Promise<number[]> {
  const texto = await elemento.resolveFor(NavegarEnLaWeb.como(actor).page).innerText();
  return (texto.match(/\d+/g) ?? []).map(Number);
}
