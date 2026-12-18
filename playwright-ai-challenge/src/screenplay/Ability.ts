/** Algo que el actor sabe hacer, como navegar en la web o consultar una IA. */
export interface Ability {
  toString(): string;
}

/** Clase de una habilidad. Se describe por su prototipo para admitir constructores privados. */
export type TipoDeAbility<T extends Ability> = Function & { prototype: T };
