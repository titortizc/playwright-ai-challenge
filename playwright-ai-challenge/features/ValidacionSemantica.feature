# language: es

@ValidacionSemantica
Característica: Validación semántica de textos con IA
  Como equipo de pruebas
  Quiero validar la intención de textos que cambian
  Para no depender de comparaciones exactas de cadenas

  # Las tablas de Ejemplos se generan desde el Excel: los cambios hechos aquí se pierden.
  # En "descripciones", las variantes se separan con ||; cada ejecución usa una al azar.
  @ConfirmacionSemantica @IA
  Esquema del escenario: La confirmación de la habitación <tipo> cumple la intención esperada
    Dado que el huésped eligió la habitación "<tipo>" por <noches> noches en fechas libres
    Cuando confirma la reserva con los datos "<huesped>"
    Entonces el mensaje de confirmación cumple la intención "<intencion>"

    Ejemplos:
      | tipo   | noches | huesped | intencion                                                              |
      | Single | 1      | AUTO    | confirma que la reserva quedó hecha e indica las fechas de la estancia |

  @DescripcionPositiva @IA
  Esquema del escenario: Una descripción positiva de la habitación <tipo> cumple la intención
    Dado que el servidor publica la habitación "<tipo>" con una de estas descripciones: "<descripciones>"
    Cuando el huésped consulta las habitaciones disponibles
    Entonces la descripción de la habitación "<tipo>" cumple la intención "<intencion>"

    Ejemplos:
      | tipo  | intencion                                                      | descripciones                                                                                                                                                                                                                                                                                                   |
      | Suite | describe la habitación de forma positiva e invita a reservarla | Amplia y luminosa, con vista al jardín y cama extragrande: reserve ya y descanse como se merece. \|\| Una suite tranquila y acogedora, recién renovada. ¿Planea una escapada? Asegure hoy sus fechas. \|\| Espacio elegante con baño privado y desayuno casero incluido; no se quede sin ella, resérvela ahora. |

  @DescripcionNegativa @IA
  Esquema del escenario: Una descripción negativa de la habitación <tipo> no cumple la intención
    Dado que el servidor publica la habitación "<tipo>" con una de estas descripciones: "<descripciones>"
    Cuando el huésped consulta las habitaciones disponibles
    Entonces la descripción de la habitación "<tipo>" no cumple la intención "<intencion>"

    Ejemplos:
      | tipo   | intencion                                                      | descripciones                                                                                                                                                                                   |
      | Double | describe la habitación de forma positiva e invita a reservarla | Habitación ruidosa y con olor a humedad; no la recomendaría. \|\| Las sábanas estaban sucias y el aire acondicionado no funcionaba. \|\| Pequeña, oscura y con un servicio lento y poco amable. |
