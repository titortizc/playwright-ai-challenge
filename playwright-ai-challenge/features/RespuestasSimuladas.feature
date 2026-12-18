# language: es

@RespuestasSimuladas
Característica: Respuestas simuladas del servidor
  Como equipo de pruebas
  Quiero modificar o cortar las respuestas de la API durante la prueba
  Para validar cómo reacciona la página sin depender de los datos del sitio

  # Las tablas de Ejemplos se generan desde el Excel: los cambios hechos aquí se pierden.
  @HabitacionSimulada
  Esquema del escenario: La portada muestra la habitación <tipo> que agrega el servidor
    Dado que el servidor publica además una habitación "<tipo>" de <precio> libras por noche
    Cuando el huésped consulta las habitaciones disponibles
    Entonces encuentra una habitación de tipo "<tipo>"
    Y la habitación "<tipo>" cuesta <precio> libras por noche

    Ejemplos:
      | tipo   | precio |
      | Family | 180    |

  @ErrorDeValidacion
  Esquema del escenario: El formulario muestra el error "<mensaje>" que devuelve el servidor
    Dado que el huésped eligió la habitación "<tipo>" por <noches> noches en fechas libres
    Y el servidor rechaza la reserva con el mensaje "<mensaje>"
    Cuando confirma la reserva con los datos "<huesped>"
    Entonces ve el mensaje "<mensaje>"
    Y no recibe la confirmación de la reserva

    Ejemplos:
      | tipo   | noches | huesped | mensaje                                     |
      | Single | 1      | AUTO    | Las fechas elegidas ya no están disponibles |

  @FalloDeRed
  Esquema del escenario: Sin conexión, la reserva de la habitación <tipo> no se confirma y se conservan los datos
    Dado que el huésped eligió la habitación "<tipo>" por <noches> noches en fechas libres
    Y se pierde la conexión al enviar la reserva
    Cuando confirma la reserva con los datos "<huesped>"
    Entonces no recibe la confirmación de la reserva
    Y el formulario conserva los datos del huésped

    Ejemplos:
      | tipo   | noches | huesped |
      | Double | 2      | AUTO    |
