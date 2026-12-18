import type { ReservaCreada } from '../models/ReservaCreada';
import { Target } from '../screenplay';

export const PaginaHabitacionAdmin = {
  ruta: (habitacion: number) => `/admin/room/${habitacion}`,
  // Las filas no tienen rol de tabla: se busca el bloque más interno que contiene los cuatro datos.
  fila: ({ nombre, apellido, entrada, salida }: ReservaCreada) =>
    Target.the(`la reserva de ${nombre} ${apellido}`).locatedBy((page) =>
      page
        .locator('div')
        .filter({ has: page.getByText(nombre, { exact: true }) })
        .filter({ has: page.getByText(apellido, { exact: true }) })
        .filter({ has: page.getByText(entrada, { exact: true }) })
        .filter({ has: page.getByText(salida, { exact: true }) })
        .last(),
    ),
};
