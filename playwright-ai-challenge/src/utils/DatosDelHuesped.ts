import { fakerES as faker } from '@faker-js/faker';
import type { Huesped } from '../models/Huesped';
import { LONGITUD_APELLIDO, LONGITUD_NOMBRE } from '../models/ReglasDelHuesped';

/** Interpreta la columna `huesped` del Excel. `AUTO` genera datos nuevos en cada ejecución. */
export function datosDelHuesped(valor: string): Huesped {
  if (valor !== 'AUTO') {
    throw new Error(`El valor "${valor}" de la columna huesped no es válido. Use AUTO.`);
  }
  return generarHuesped();
}

function generarHuesped(): Huesped {
  const nombre = generarConLongitud(() => faker.person.firstName(), LONGITUD_NOMBRE);
  const apellido = generarConLongitud(() => faker.person.lastName(), LONGITUD_APELLIDO);
  return {
    nombre,
    apellido,
    correo: faker.internet.email({ firstName: nombre, lastName: apellido, provider: 'example.com' }).toLowerCase(),
    // Rango 07700 900xxx: números del Reino Unido reservados para uso ficticio.
    telefono: `07700900${faker.string.numeric(3)}`,
  };
}

function generarConLongitud(generar: () => string, { minimo, maximo }: { minimo: number; maximo: number }): string {
  const valor = generar();
  return valor.length >= minimo && valor.length <= maximo
    ? valor
    : generarConLongitud(generar, { minimo, maximo });
}
