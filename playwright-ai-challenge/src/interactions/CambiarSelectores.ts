import { type Actor, Interaction, NavegarEnLaWeb } from '../screenplay';

export class CambiarSelectores extends Interaction {
  static delFormularioDeReserva(): CambiarSelectores {
    return new CambiarSelectores();
  }

  async performAs(actor: Actor): Promise<void> {
    await NavegarEnLaWeb.como(actor).page.addInitScript(() => {
      const cambiar = () => {
        for (const boton of Array.from(document.querySelectorAll('button'))) {
          if (boton.textContent?.trim() === 'Check Availability' && !boton.hasAttribute('aria-label')) {
            boton.setAttribute('aria-label', 'boton-consulta');
          }
        }
        const abrir = document.getElementById('doReservation');
        if (abrir) {
          abrir.removeAttribute('id');
          abrir.classList.add('accion-reservar');
        }
        for (const [campo, etiqueta] of [
          ['firstname', 'campo-a'],
          ['lastname', 'campo-b'],
        ]) {
          const entrada = document.querySelector(`input[name="${campo}"]`);
          if (entrada && entrada.getAttribute('aria-label') !== etiqueta) {
            entrada.setAttribute('aria-label', etiqueta ?? '');
          }
        }
      };
      new MutationObserver(cambiar).observe(document, { childList: true, subtree: true });
    });
  }

  toString(): string {
    return 'cambia a propósito los selectores de la página';
  }
}
