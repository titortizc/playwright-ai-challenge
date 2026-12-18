import { EsperarElemento } from '../interactions/EsperarElemento';
import { ReemplazarDescripcion } from '../interactions/ReemplazarDescripcion';
import { TextoVisible } from '../questions/TextoVisible';
import { PaginaInicio } from '../userinterfaces/PaginaInicio';
import { PaginaReserva } from '../userinterfaces/PaginaReserva';
import { elegirAlAzar } from '../utils/elegirAlAzar';
import { Dado, Entonces } from './fixtures';

Dado(
  'que el servidor publica la habitación {string} con una de estas descripciones: {string}',
  async ({ huesped }, tipo: string, descripciones: string) => {
    await huesped.attemptsTo(ReemplazarDescripcion.deLaHabitacion(tipo).por(elegirAlAzar(descripciones)));
  },
);

Entonces('el mensaje de confirmación cumple la intención {string}', async ({ huesped, expectAI }, intencion: string) => {
  await huesped.attemptsTo(EsperarElemento.visible(PaginaReserva.TITULO_CONFIRMACION));
  await expectAI(await huesped.asksFor(TextoVisible.de(PaginaReserva.CONFIRMACION)), intencion);
});

Entonces(
  'la descripción de la habitación {string} cumple la intención {string}',
  async ({ huesped, expectAI }, tipo: string, intencion: string) => {
    await expectAI(await huesped.asksFor(TextoVisible.de(PaginaInicio.descripcion(tipo))), intencion);
  },
);

Entonces(
  'la descripción de la habitación {string} no cumple la intención {string}',
  async ({ huesped, expectAI }, tipo: string, intencion: string) => {
    await expectAI.not(await huesped.asksFor(TextoVisible.de(PaginaInicio.descripcion(tipo))), intencion);
  },
);
