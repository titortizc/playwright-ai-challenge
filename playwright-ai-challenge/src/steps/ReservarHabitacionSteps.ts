import { expect } from '@playwright/test';
import { AbrirRuta } from '../interactions/AbrirRuta';
import type { Estancia } from '../models/Estancia';
import type { Huesped } from '../models/Huesped';
import { FechasConfirmadas } from '../questions/FechasConfirmadas';
import { HuespedGeneradoPorIA } from '../questions/HuespedGeneradoPorIA';
import { ReservaListada } from '../questions/ReservaListada';
import { ResumenDelPrecio } from '../questions/ResumenDelPrecio';
import { ConfirmarReserva } from '../tasks/ConfirmarReserva';
import { ElegirHabitacion } from '../tasks/ElegirHabitacion';
import { PaginaHabitacionAdmin } from '../userinterfaces/PaginaHabitacionAdmin';
import { datosDelHuesped } from '../utils/DatosDelHuesped';
import { Cuando, Dado, Entonces } from './fixtures';
import { DATOS_DEL_HUESPED } from './memoria';

Dado(
  'que el huésped eligió la habitación {string} por {int} noches en fechas libres',
  async ({ huesped }, tipo: string, noches: number) => {
    await huesped.attemptsTo(ElegirHabitacion.deTipo(tipo).porNoches(noches));
  },
);

Cuando('confirma la reserva con los datos {string}', async ({ huesped }, datos: string) => {
  const datosGenerados = datosDelHuesped(datos);
  huesped.remember(DATOS_DEL_HUESPED, datosGenerados);
  await huesped.attemptsTo(ConfirmarReserva.aNombreDe(datosGenerados));
});

Cuando('confirma la reserva con datos generados por IA para el perfil {string}', async ({ huesped }, perfil: string) => {
  const datosGenerados = await huesped.asksFor(HuespedGeneradoPorIA.conPerfil(perfil));
  huesped.remember(DATOS_DEL_HUESPED, datosGenerados);
  await huesped.attemptsTo(ConfirmarReserva.aNombreDe(datosGenerados));
});

Entonces('recibe la confirmación con las fechas elegidas', async ({ huesped }) => {
  const estancia = huesped.recall<Estancia>(ElegirHabitacion.ESTANCIA);
  expect(await huesped.asksFor(FechasConfirmadas.deLaReserva())).toBe(estancia.toString());
});

Entonces(
  'el total es el precio de {int} noches más {int} libras de cargos',
  async ({ huesped }, noches: number, cargos: number) => {
    const resumen = await huesped.asksFor(ResumenDelPrecio.deLaReserva());
    expect(resumen.noches).toBe(noches);
    expect(resumen.total).toBe(resumen.precioPorNoche * noches + cargos);
  },
);

Entonces('la administradora ve la reserva en el panel de la habitación', async ({ huesped, administradora }) => {
  const { nombre, apellido } = huesped.recall<Huesped>(DATOS_DEL_HUESPED);
  const { entrada, salida } = huesped.recall<Estancia>(ElegirHabitacion.ESTANCIA);
  const habitacion = huesped.recall<number>(ElegirHabitacion.HABITACION);

  await administradora.attemptsTo(AbrirRuta.en(PaginaHabitacionAdmin.ruta(habitacion)));
  const reserva = { habitacion, nombre, apellido, entrada, salida };
  expect(await administradora.asksFor(ReservaListada.enElPanel(reserva))).toBe(true);
});
