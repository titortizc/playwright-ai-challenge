import type { Huesped } from './Huesped';

/** Límites que acepta el formulario de reserva. */
export const LONGITUD_NOMBRE = { minimo: 3, maximo: 18 };
export const LONGITUD_APELLIDO = { minimo: 3, maximo: 30 };
export const LONGITUD_TELEFONO = { minimo: 11, maximo: 21 };

const CORREO = /^[^\s@]+@example\.com$/;
const SOLO_DIGITOS = /^\d+$/;

/** Devuelve los problemas de los datos; una lista vacía significa que son válidos. */
export function problemasDelHuesped(huesped: Partial<Huesped>): string[] {
  const { nombre = '', apellido = '', correo = '', telefono = '' } = huesped;
  return [
    fueraDeRango(nombre, LONGITUD_NOMBRE) && `nombre "${nombre}" debe tener de 3 a 18 caracteres`,
    fueraDeRango(apellido, LONGITUD_APELLIDO) && `apellido "${apellido}" debe tener de 3 a 30 caracteres`,
    !CORREO.test(correo) && `correo "${correo}" debe ser del dominio example.com`,
    (!SOLO_DIGITOS.test(telefono) || fueraDeRango(telefono, LONGITUD_TELEFONO)) &&
      `teléfono "${telefono}" debe tener de 11 a 21 dígitos`,
  ].filter((problema): problema is string => typeof problema === 'string');
}

function fueraDeRango(valor: string, { minimo, maximo }: { minimo: number; maximo: number }): boolean {
  return valor.length < minimo || valor.length > maximo;
}
