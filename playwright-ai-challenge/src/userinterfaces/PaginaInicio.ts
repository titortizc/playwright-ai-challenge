import type { Page } from '@playwright/test';
import { Target } from '../screenplay';

const tarjeta = (page: Page, tipo: string) =>
  page.locator('#rooms .room-card').filter({ has: page.getByRole('heading', { name: tipo, exact: true }) });

export const PaginaInicio = {
  RUTA: '/',
  // Las etiquetas no están asociadas a los campos de fecha, por eso se ubican por su orden.
  FECHA_DE_ENTRADA: Target.the('la fecha de entrada').locatedBy((page) =>
    page.locator('#booking').getByRole('textbox').first(),
  ),
  FECHA_DE_SALIDA: Target.the('la fecha de salida').locatedBy((page) =>
    page.locator('#booking').getByRole('textbox').last(),
  ),
  CONSULTAR_DISPONIBILIDAD: Target.the('el botón de consultar disponibilidad')
    .locatedBy((page) => page.getByRole('button', { name: 'Check Availability' }))
    .dentroDe('#booking'),
  TIPOS_DE_HABITACION: Target.the('los tipos de habitación').locatedBy((page) =>
    page.locator('#rooms').getByRole('heading', { level: 5 }),
  ),
  descripcion: (tipo: string) =>
    Target.the(`la descripción de la habitación ${tipo}`).locatedBy((page) => tarjeta(page, tipo).locator('p.card-text')),
  precio: (tipo: string) =>
    Target.the(`el precio de la habitación ${tipo}`).locatedBy((page) =>
      tarjeta(page, tipo).getByText(/^£\d+/).first(),
    ),
  reservar: (tipo: string) =>
    Target.the(`la opción de reservar la habitación ${tipo}`).locatedBy((page) =>
      tarjeta(page, tipo).getByRole('link', { name: 'Book now' }).first(),
    ),
};
