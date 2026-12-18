# language: es

@ConsultarHabitaciones
Característica: Consultar habitaciones
  Como huésped
  Quiero ver las habitaciones disponibles
  Para elegir la que voy a reservar

  # La tabla de Ejemplos se genera desde el Excel: los cambios hechos aquí se pierden.
  @HabitacionPublicada
  Esquema del escenario: El huésped encuentra la habitación <tipo>
    Cuando el huésped consulta las habitaciones disponibles
    Entonces encuentra una habitación de tipo "<tipo>"

    Ejemplos:
      | tipo   |
      | Single |
      | Double |
      | Suite  |
