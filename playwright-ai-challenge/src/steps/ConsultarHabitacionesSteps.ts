import { expect } from '@playwright/test';
import { TiposDeHabitacion } from '../questions/TiposDeHabitacion';
import { ConsultarHabitaciones } from '../tasks/ConsultarHabitaciones';
import { Cuando, Entonces } from './fixtures';

Cuando('el huésped consulta las habitaciones disponibles', async ({ huesped }) => {
  await huesped.attemptsTo(ConsultarHabitaciones.disponibles());
});

Entonces('encuentra una habitación de tipo {string}', async ({ huesped }, tipo: string) => {
  expect(await huesped.asksFor(TiposDeHabitacion.publicados())).toContain(tipo);
});
