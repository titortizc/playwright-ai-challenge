import type { Page } from '@playwright/test';
import { Target } from '../screenplay';

const PANEL = '.booking-card';
const panel = (page: Page) => page.locator(PANEL);

export const PaginaReserva = {
  // El mismo texto "Reserve Now" abre el formulario y, después, envía la reserva.
  ABRIR_FORMULARIO: Target.the('el botón de iniciar la reserva')
    .locatedBy((page) => page.locator('#doReservation'))
    .dentroDe(PANEL),
  ENVIAR_RESERVA: Target.the('el botón de confirmar la reserva').locatedBy((page) =>
    panel(page).getByRole('button', { name: 'Reserve Now' }).and(page.locator(':not(#doReservation)')),
  ).dentroDe(PANEL),
  NOMBRE: Target.the('el nombre').locatedBy((page) => panel(page).getByLabel('Firstname')).dentroDe(PANEL),
  APELLIDO: Target.the('el apellido').locatedBy((page) => panel(page).getByLabel('Lastname')).dentroDe(PANEL),
  CORREO: Target.the('el correo').locatedBy((page) => panel(page).getByLabel('Email')).dentroDe(PANEL),
  TELEFONO: Target.the('el teléfono').locatedBy((page) => panel(page).getByLabel('Phone')).dentroDe(PANEL),
  PRECIO_POR_NOCHES: Target.the('el precio por noches').locatedBy((page) =>
    panel(page).getByText(/^£\d+ x \d+ nights$/),
  ),
  TOTAL: Target.the('el total').locatedBy((page) =>
    panel(page).getByText('Total', { exact: true }).locator('xpath=following-sibling::*'),
  ),
  TITULO_CONFIRMACION: Target.the('la confirmación de la reserva').locatedBy((page) =>
    panel(page).getByRole('heading', { name: 'Booking Confirmed' }),
  ),
  mensaje: (texto: string) =>
    Target.the(`el mensaje "${texto}"`).locatedBy((page) => panel(page).getByText(texto, { exact: true })),
  CONFIRMACION: Target.the('el mensaje de confirmación').locatedBy((page) => panel(page)),
  FECHAS_CONFIRMADAS: Target.the('las fechas confirmadas').locatedBy((page) => panel(page).locator('strong')),
};
