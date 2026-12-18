import { test } from '@playwright/test';
import type { Ability, TipoDeAbility } from './Ability';
import type { Performable } from './Performable';
import type { Question } from './Question';

/** Persona que usa la aplicación. Cada escenario tiene su propio actor. */
export class Actor {
  private readonly habilidades: Ability[] = [];
  private readonly memoria = new Map<string, unknown>();

  private constructor(private readonly nombre: string) {}

  static named(nombre: string): Actor {
    return new Actor(nombre);
  }

  whoCan(...habilidades: Ability[]): this {
    this.habilidades.push(...habilidades);
    return this;
  }

  abilityTo<T extends Ability>(tipo: TipoDeAbility<T>): T {
    const habilidad = this.habilidades.find((candidata): candidata is T => candidata instanceof tipo);
    if (!habilidad) {
      throw new Error(`${this.nombre} no tiene la habilidad ${tipo.name}. Agréguela en src/steps/fixtures.ts`);
    }
    return habilidad;
  }

  /** Ejecuta las actividades en orden y registra cada una como paso del reporte. */
  async attemptsTo(...actividades: Performable[]): Promise<void> {
    for (const actividad of actividades) {
      await test.step(`${this.nombre} ${actividad}`, () => actividad.performAs(this));
    }
  }

  async asksFor<T>(pregunta: Question<T>): Promise<T> {
    return test.step(`${this.nombre} consulta ${pregunta}`, () => pregunta.answeredBy(this));
  }

  /** Guarda un dato para usarlo en otro paso del mismo escenario. */
  remember(clave: string, valor: unknown): void {
    this.memoria.set(clave, valor);
  }

  recall<T>(clave: string): T {
    if (!this.memoria.has(clave)) {
      throw new Error(`${this.nombre} no recuerda "${clave}".`);
    }
    return this.memoria.get(clave) as T;
  }

  toString(): string {
    return this.nombre;
  }
}
