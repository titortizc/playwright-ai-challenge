/** Datos con los que se identifica, en el panel, una reserva hecha por las pruebas. */
export type ReservaCreada = {
  /** Número que devuelve el sitio al crear la reserva. */
  numero?: number;
  habitacion: number;
  nombre: string;
  apellido: string;
  entrada: string;
  salida: string;
};
