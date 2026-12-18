
export class SinRespuestaDeLaApi extends Error {
  constructor(descripcion: string, segundos: number) {
    super(`La API no respondió en ${segundos} s: ${descripcion}.`);
    this.name = 'SinRespuestaDeLaApi';
  }
}
