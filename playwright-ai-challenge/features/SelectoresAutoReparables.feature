# language: es

@SelectoresAutoReparables
Característica: Selectores auto-reparables con IA
  Como equipo de pruebas
  Quiero que el framework repare un selector que dejó de funcionar
  Para que un cambio en el DOM no detenga la ejecución

  # La tabla de Ejemplos se genera desde el Excel: los cambios hechos aquí se pierden.
  # La página cambia cuatro selectores: el botón "Check Availability", el botón que abre el formulario de reserva
  # y los campos de nombre y apellido. Cada reparación queda registrada en el reporte.
  @SelectoresCambiados @IA
  Esquema del escenario: El huésped reserva la habitación <tipo> aunque cambien los selectores de la página
    Dado que la página cambia los selectores del formulario de reserva
    Y que el huésped eligió la habitación "<tipo>" por <noches> noches en fechas libres
    Cuando confirma la reserva con los datos "<huesped>"
    Entonces recibe la confirmación con las fechas elegidas
    Y la administradora ve la reserva en el panel de la habitación
    Y la IA reparó <reparaciones> selectores

    Ejemplos:
      | tipo   | noches | huesped | reparaciones |
      | Single | 1      | AUTO    | 4            |
