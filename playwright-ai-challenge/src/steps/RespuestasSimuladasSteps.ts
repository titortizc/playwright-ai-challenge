import { expect } from '@playwright/test';
import { AgregarHabitacionALaRespuesta } from '../interactions/AgregarHabitacionALaRespuesta';
import { CortarConexion } from '../interactions/CortarConexion';
import { RechazarReserva } from '../interactions/RechazarReserva';
import type { Huesped } from '../models/Huesped';
import { ConfirmacionVisible } from '../questions/ConfirmacionVisible';
import { DatosDelFormulario } from '../questions/DatosDelFormulario';
import { MensajeVisible } from '../questions/MensajeVisible';
import { PrecioDeLaHabitacion } from '../questions/PrecioDeLaHabitacion';
import { Dado, Entonces } from './fixtures';
import { DATOS_DEL_HUESPED } from './memoria';

Dado(
  'que el servidor publica además una habitación {string} de {int} libras por noche',
  async ({ huesped }, tipo: string, precio: number) => {
    await huesped.attemptsTo(AgregarHabitacionALaRespuesta.deTipo(tipo).conPrecio(precio));
  },
);

Dado('el servidor rechaza la reserva con el mensaje {string}', async ({ huesped }, mensaje: string) => {
  await huesped.attemptsTo(RechazarReserva.conMensaje(mensaje));
});

Dado('se pierde la conexión al enviar la reserva', async ({ huesped }) => {
  await huesped.attemptsTo(CortarConexion.alEnviarLaReserva());
});

Entonces('la habitación {string} cuesta {int} libras por noche', async ({ huesped }, tipo: string, precio: number) => {
  expect(await huesped.asksFor(PrecioDeLaHabitacion.deTipo(tipo))).toBe(precio);
});

Entonces('ve el mensaje {string}', async ({ huesped }, mensaje: string) => {
  expect(await huesped.asksFor(MensajeVisible.conTexto(mensaje))).toBe(true);
});

Entonces('no recibe la confirmación de la reserva', async ({ huesped }) => {
  expect(await huesped.asksFor(ConfirmacionVisible.enLaPagina())).toBe(false);
});

Entonces('el formulario conserva los datos del huésped', async ({ huesped }) => {
  expect(await huesped.asksFor(DatosDelFormulario.deReserva())).toEqual(huesped.recall<Huesped>(DATOS_DEL_HUESPED));
});
