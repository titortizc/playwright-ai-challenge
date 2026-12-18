import { expect } from '@playwright/test';
import { selectoresReparados } from '../ia/AutoReparacion';
import { CambiarSelectores } from '../interactions/CambiarSelectores';
import { Dado, Entonces } from './fixtures';

Dado('que la página cambia los selectores del formulario de reserva', async ({ huesped }) => {
  await huesped.attemptsTo(CambiarSelectores.delFormularioDeReserva());
});

Entonces('la IA reparó {int} selectores', async ({ huesped }, cantidad: number) => {
  expect([...selectoresReparados(huesped).keys()], 'elementos reparados por IA').toHaveLength(cantidad);
});
