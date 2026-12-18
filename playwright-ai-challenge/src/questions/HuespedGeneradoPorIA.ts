import { randomUUID } from 'node:crypto';
import type { Huesped } from '../models/Huesped';
import { problemasDelHuesped } from '../models/ReglasDelHuesped';
import { type Actor, ConsultarIA, Question } from '../screenplay';

const INSTRUCCIONES = 'Generas datos de prueba ficticios. Responde solo con un objeto JSON, sin texto adicional.';


export class HuespedGeneradoPorIA extends Question<Huesped> {
  private constructor(private readonly perfil: string) {
    super();
  }

  static conPerfil(perfil: string): HuespedGeneradoPorIA {
    return new HuespedGeneradoPorIA(perfil);
  }

  async answeredBy(actor: Actor): Promise<Huesped> {
    const huesped = await ConsultarIA.como(actor).pedirJson<Partial<Huesped>>({
      instrucciones: INSTRUCCIONES,
      // El identificador al azar evita que el modelo repita el mismo huésped en cada ejecución.
      mensaje:
        `Perfil: ${this.perfil}. Variación: ${randomUUID().slice(0, 8)}.\n` +
        'Devuelve {"nombre","apellido","correo","telefono"}: nombre de 3 a 18 letras y apellido de 3 a 30, ' +
        'típicos del país del perfil y escritos con el alfabeto latino; correo en el dominio example.com; teléfono de ese país solo con dígitos, ' +
        'con indicativo, de 11 a 21 dígitos. No uses el código de variación en los datos.',
      temperatura: 1,
      maximoDeTokens: 150,
    });
    const problemas = problemasDelHuesped(huesped);
    if (problemas.length > 0) {
      throw new Error(`La IA generó datos inválidos para "${this.perfil}": ${problemas.join('; ')}.`);
    }
    return huesped as Huesped;
  }

  toString(): string {
    return `un huésped generado por IA con el perfil "${this.perfil}"`;
  }
}
