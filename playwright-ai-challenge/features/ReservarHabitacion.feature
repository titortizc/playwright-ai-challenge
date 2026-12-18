# language: es

@ReservarHabitacion
Característica: Reservar una habitación
  Como huésped
  Quiero reservar una habitación en las fechas que elija
  Para asegurar mi estancia

  # Las tablas de Ejemplos se generan desde el Excel: los cambios hechos aquí se pierden.
  @ReservaConfirmada
  Esquema del escenario: El huésped reserva la habitación <tipo> por <noches> noches
    Dado que el huésped eligió la habitación "<tipo>" por <noches> noches en fechas libres
    Cuando confirma la reserva con los datos "<huesped>"
    Entonces recibe la confirmación con las fechas elegidas

    Ejemplos:
      | tipo   | noches | huesped |
      | Single | 2      | AUTO    |
      | Suite  | 3      | AUTO    |

  @ReservaEnElPanel
  Esquema del escenario: La administradora ve en el panel la reserva de la habitación <tipo>
    Dado que el huésped eligió la habitación "<tipo>" por <noches> noches en fechas libres
    Cuando confirma la reserva con los datos "<huesped>"
    Entonces la administradora ve la reserva en el panel de la habitación

    Ejemplos:
      | tipo   | noches | huesped |
      | Double | 2      | AUTO    |

  @ReservaConDatosDeIA @IA
  Esquema del escenario: El huésped reserva la habitación <tipo> con datos generados por IA para "<perfil>"
    Dado que el huésped eligió la habitación "<tipo>" por <noches> noches en fechas libres
    Cuando confirma la reserva con datos generados por IA para el perfil "<perfil>"
    Entonces recibe la confirmación con las fechas elegidas
    Y la administradora ve la reserva en el panel de la habitación

    Ejemplos:
      | tipo   | noches | perfil                                    |
      | Single | 2      | huésped de Colombia que viaja por trabajo |
      | Double | 3      | huésped de Brasil que viaja en familia    |

  @TotalDeLaReserva
  Esquema del escenario: El total de la habitación <tipo> por <noches> noches incluye los cargos
    Dado que el huésped eligió la habitación "<tipo>" por <noches> noches en fechas libres
    Entonces el total es el precio de <noches> noches más <cargos> libras de cargos

    Ejemplos:
      | tipo   | noches | cargos |
      | Double | 4      | 40     |
