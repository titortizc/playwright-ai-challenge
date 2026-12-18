import type { Request } from '@playwright/test';

/** Lista de habitaciones de la portada, con o sin fechas. No incluye `/ui-api/room/{id}`. */
export const esListaDeHabitaciones = (url: URL) => url.pathname === '/ui-api/room';

/** Envío de una reserva desde el formulario. */
export const esEnvioDeReserva = (peticion: Request) =>
  peticion.method() === 'POST' && new URL(peticion.url()).pathname === '/ui-api/booking';
