import type { Locator, Page } from '@playwright/test';

type Localizador = (page: Page) => Locator;

/** Elemento de la pantalla con un nombre legible para los reportes.
 * Puede indicar su contenedor (un selector CSS estable): si el localizador falla, la auto-reparación
 * envía a la IA solo el HTML de ese contenedor y busca el selector nuevo dentro de él.*/

export class Target {
  private constructor(
    private readonly nombre: string,
    private readonly localizador: Localizador,
    readonly contenedor?: string,
  ) {}

  static the(nombre: string): { locatedBy(localizador: Localizador): Target } {
    return { locatedBy: (localizador) => new Target(nombre, localizador) };
  }

  dentroDe(contenedor: string): Target {
    return new Target(this.nombre, this.localizador, contenedor);
  }

  resolveFor(page: Page): Locator {
    return this.localizador(page);
  }

  toString(): string {
    return this.nombre;
  }
}
