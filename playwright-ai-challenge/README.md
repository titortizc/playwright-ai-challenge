# playwright-ai-challenge

Automatización de la reserva de habitaciones de [Restful-Booker Platform](https://automationintesting.online)
con Playwright, TypeScript, Cucumber, Allure, arquitectura Screenplay e integración con IA (Claude).

## Objetivo y cómo se cumple

El proyecto automatiza una reserva de principio a fin (buscar fechas libres, elegir la habitación, llenar el
formulario, confirmar y verificar la reserva en el panel de administración) y supera los tres obstáculos del reto:

| Obstáculo | Solución | Escenario |
|---|---|---|
| Cambios deliberados en los selectores del DOM | Opción A: selectores auto-reparables con IA | `@SelectoresCambiados` |
| Textos que cambian pero deben mantener una intención | Opción B: aserción semántica `expectAI` | `@ConfirmacionSemantica`, `@DescripcionPositiva`, `@DescripcionNegativa` |
| Datos sintéticos válidos, sin valores fijos | Opción C: huéspedes generados por IA según un perfil, y Faker en el resto de escenarios | `@ReservaConDatosDeIA` |

## Stack

| Componente | Herramienta |
|---|---|
| Lenguaje | TypeScript (Node.js) |
| Pruebas | Playwright Test |
| BDD | Cucumber en español, con `playwright-bdd` |
| Arquitectura | Screenplay (núcleo propio en `src/screenplay`) |
| Reportes | Allure 3 y reporte HTML de Playwright |
| IA | Claude (Anthropic) por defecto; Ollama como alternativa |
| Datos | Excel (`read-excel-file`), Faker e IA |

## Requisitos previos

- **Node.js 22 o superior** y npm. El enunciado pide Node 18 o superior, pero las versiones actuales de las
  herramientas exigen más: Playwright pide Node 20 y Allure 3 pide Node 22. Node 18 ya no tiene soporte.
- Git.
- Una clave de API de Claude para los escenarios `@IA`, o una instancia local de Ollama. Sin clave se puede ejecutar
  todo lo demás (ver [Ejecución sin IA](#ejecución)).

## Configuración

### 1. Clonar el repositorio e instalar dependencias

```bat
git clone https://github.com/titortizc/playwright-ai-challenge.git
cd playwright-ai-challenge/playwright-ai-challenge
npm install
npx playwright install --with-deps chromium
```

El proyecto está dentro de la carpeta `playwright-ai-challenge` del repositorio, por eso el `cd` entra dos niveles.
`npm install` también genera los escenarios desde el Excel. El proyecto solo usa Chromium;
`npx playwright install --with-deps`, sin el nombre del navegador, también funciona, pero descarga los tres.

### 2. Configurar las variables de entorno

```bat
copy .env.example .env
```

En Linux o macOS: `cp .env.example .env`. El archivo `.env` no se sube al repositorio. Variables:

| Variable | Obligatoria | Descripción |
|---|---|---|
| `AMBIENTE` | No | `qa` (por defecto) o `dev`, definidos en `src/config/ambientes.ts` |
| `BASE_URL` | No | Reemplaza la URL del ambiente |
| `ADMIN_USUARIO`, `ADMIN_CLAVE` | Sí | Credenciales de demostración del panel, publicadas en la guía de [restful-booker-platform](https://github.com/mwinteringham/restful-booker-platform) |
| `AI_PROVIDER` | No | `anthropic` (Claude, por defecto) u `ollama` |
| `AI_API_KEY` | Para `@IA` con Claude | Clave de API de Claude. Ollama no la necesita |
| `AI_MODEL` | No | Modelo. Por defecto `claude-haiku-5-5`; con Ollama, `llama3.2:1b` |
| `AI_MAX_LLAMADAS` | No | Tope de llamadas a la IA por ejecución. Por defecto 15 |
| `AI_BASE_URL` | No | Otra dirección para la API de Claude, por ejemplo un proxy de la empresa |
| `OLLAMA_URL` | No | Dirección de Ollama. Por defecto `http://localhost:11434` |

## Ejecución

| Comando | Qué hace |
|---|---|
| `npx playwright test` | Ejecuta las pruebas sin interfaz (*headless*) |
| `npx playwright test --ui` | Abre el modo interfaz. En el filtro **Projects** debe estar marcado `chromium` |
| `npx playwright show-report` | Abre el reporte HTML de Playwright |
| `npm test` | Genera los escenarios desde el Excel, ejecuta las pruebas y crea el reporte de Allure |
| `npm run test:visible` | Navegador visible, un escenario a la vez, pausa de 400 ms entre acciones y todas las evidencias |
| `npm run test:evidencias` | Sin interfaz, pero con video, captura y traza de todos los escenarios |
| `npm test -- --grep "@ReservarHabitacion"` | Solo los escenarios con ese tag |
| `npm test -- --grep-invert "@IA"` | Todo menos los escenarios que llaman a la IA: no gasta saldo ni necesita clave |
| `npm run verificar` | Revisa los tipos y lista los escenarios, sin abrir el navegador |

Después de cambiar el Excel o un feature, ejecute `npm run generar` antes de `npx playwright test` o del modo UI;
`npm test` lo hace solo. La pausa del modo visible se cambia con la variable `PAUSA_MS`.

### Por ambiente

```bat
set "AMBIENTE=qa" && npm test
```

En Linux o macOS: `AMBIENTE=qa npm test`. `qa` y `dev` usan la misma URL, porque la aplicación solo tiene una
pública.

## Escenarios

| Feature | Tag | Qué valida |
|---|---|---|
| ConsultarHabitaciones | `@HabitacionPublicada` | Los tipos de habitación publicados |
| ReservarHabitacion | `@ReservaConfirmada` | La reserva completa y las fechas de la confirmación |
| ReservarHabitacion | `@ReservaEnElPanel` | La reserva aparece en el panel de administración |
| ReservarHabitacion | `@ReservaConDatosDeIA` `@IA` | Reserva con huéspedes generados por IA para dos perfiles y verificación en el panel |
| ReservarHabitacion | `@TotalDeLaReserva` | El total: precio por noches más cargos, sin reservar |
| RespuestasSimuladas | `@HabitacionSimulada` | La portada muestra una habitación que la prueba agrega a la respuesta real del servidor |
| RespuestasSimuladas | `@ErrorDeValidacion` | El formulario muestra el error 400 que devuelve el servidor |
| RespuestasSimuladas | `@FalloDeRed` | Si se corta la conexión, no aparece una confirmación falsa y no se pierden los datos |
| ValidacionSemantica | `@ConfirmacionSemantica` `@IA` | El mensaje de confirmación cumple la intención esperada, sin comparar el texto exacto |
| ValidacionSemantica | `@DescripcionPositiva` `@IA` | Una descripción positiva, distinta en cada ejecución, cumple la intención "invita a reservar" |
| ValidacionSemantica | `@DescripcionNegativa` `@IA` | Una descripción negativa no cumple esa intención: demuestra que la aserción también rechaza |
| SelectoresAutoReparables | `@SelectoresCambiados` `@IA` | La página cambia cuatro selectores a propósito; la IA los repara y la reserva se completa |

Cada reserva usa fechas libres al azar, entre 30 y 330 días después de la ejecución, porque el sitio es compartido.

## Requisitos técnicos de Playwright

### Custom fixtures

`src/steps/fixtures.ts` extiende el objeto `test` de Playwright:

| Fixture | Qué inyecta |
|---|---|
| `ia` | Cliente de IA encapsulado (Claude u Ollama, según `AI_PROVIDER`) |
| `expectAI` | Aserción semántica `expectAI(texto, intencion)` y `expectAI.not(texto, intencion)` |
| `huesped` | Actor de Screenplay con su página y la habilidad de consultar la IA |
| `administradora` | Actor con la sesión guardada por el setup. Si la sesión venció o no existe, la renueva |
| `registroDeRed` | Automático: adjunta al reporte las peticiones y respuestas de la API |

### Intercepción de red

Las interacciones usan `page.route` para cambiar las respuestas durante la prueba:

| Interacción | Qué hace |
|---|---|
| `AgregarHabitacionALaRespuesta` | Pide la lista real de habitaciones y le agrega una al inicio (la portada muestra solo las tres primeras) |
| `ReemplazarDescripcion` | Pide la lista real y cambia la descripción de una habitación (opción B) |
| `RechazarReserva` | Responde al envío de la reserva con un error 400, sin llegar al servidor |
| `CortarConexion` | Corta el envío de la reserva, como si se perdiera la conexión |

Los escenarios con la reserva interceptada no crean reservas en el sitio. Para modificar una respuesta, Playwright
pide la respuesta real desde Node (`route.fetch`); si esa conexión falla, se reintenta una vez
(`src/red/obtenerRespuestaReal.ts`). De la misma forma, `AbrirRuta` reintenta una vez si el navegador no logra
conectarse (`net::ERR_CONNECTION_*` o `net::ERR_TIMED_OUT`) y adjunta el reintento al reporte.

### Global Setup & Teardown con `storageState.json`

Playwright ofrece dos formas de preparar y limpiar una ejecución completa: las opciones `globalSetup` y
`globalTeardown` de la configuración, o proyectos de dependencia con `dependencies` y `teardown`. Este proyecto usa
la segunda, porque el inicio de sesión y la limpieza aparecen como pasos en los reportes y pueden usar fixtures.

| Proyecto | Qué hace |
|---|---|
| `chromium` | Ejecuta los escenarios. Depende de `setup` |
| `setup` | Inicia sesión en el panel una sola vez, por API, y guarda la sesión en `.auth/storageState.json` |
| `limpieza` | Al final borra las reservas creadas por las pruebas, y solo esas, y elimina la sesión guardada |

Los escenarios que revisan el panel (`@ReservaEnElPanel`, `@ReservaConDatosDeIA` y `@SelectoresCambiados`) usan la
sesión guardada sin volver a iniciar sesión.

El inicio de sesión usa la misma API que el formulario del panel (`/ui-api/auth/login`), con el `fetch` de Node
(`src/red/sesionDeAdministrador.ts`). Así la clave no aparece en los pasos del reporte ni en las trazas: Playwright
muestra el texto escrito en cada campo como nombre del paso.

El sitio reinicia su base de datos periódicamente, y con ella las sesiones. Por eso el fixture `administradora` y la
limpieza validan la sesión guardada (`/ui-api/auth/validate`) antes de usarla y, si venció o no existe, inician
sesión de nuevo y lo adjuntan al reporte. Esto también cubre el modo UI, donde el setup no se repite en cada
ejecución.

Cada reserva aceptada se anota en `.auth/reservas-creadas.jsonl` con el número que devuelve el sitio. La limpieza
consulta cada número y borra la reserva solo si coinciden habitación, nombre, apellido y fechas: el sitio reinicia sus
datos y reutiliza los números, así que un número antiguo puede pertenecer ya a otro huésped. Si el sitio no responde
en 30 segundos, la limpieza no falla: conserva la lista y la próxima ejecución borra esas reservas. En el modo UI la
limpieza no corre en cada ejecución; las reservas pendientes se borran en el siguiente `npm test`.

### Observabilidad y depuración

`playwright.config.ts` usa los valores del enunciado: `trace: 'retain-on-failure'`, `screenshot: 'only-on-failure'`,
`video: 'retain-on-failure'` y el reporte HTML de Playwright. Con `npm run test:evidencias` o `npm run test:visible`
las evidencias se guardan en todos los escenarios. El video de la administradora también se adjunta, porque su
navegador usa otra sesión.

Por seguridad, la clave nunca se escribe en el navegador (el inicio de sesión es por API), el setup y la limpieza no
guardan traza (registrarían la cookie de sesión) y los errores de conexión con la API muestran solo el método y la
ruta, sin encabezados ni cuerpo.

## Integración con inteligencia artificial

Se implementaron las **tres opciones** (el enunciado pide al menos dos):

| Opción | Dónde |
|---|---|
| A. Selectores auto-reparables | `src/ia/AutoReparacion.ts`, usada por `HacerClic` y `EscribirTexto` |
| B. Aserciones semánticas | `src/ia/expectAI.ts` y fixture `expectAI` |
| C. Datos sintéticos | `src/questions/HuespedGeneradoPorIA.ts` |

### Proveedores

`AI_PROVIDER=anthropic` usa Claude (modelo por defecto `claude-haiku-5-5`) y `AI_PROVIDER=ollama` usa un modelo local.
Los dos implementan la misma interfaz (`src/ia/ClienteIA.ts`). La integración con Claude se probó en ejecuciones
reales; la de Ollama está implementada pero no se probó, porque el equipo de desarrollo no tenía memoria suficiente
para un modelo local.

### Opción A: selectores auto-reparables

1. `HacerClic` y `EscribirTexto` intentan con el localizador normal durante 5 s.
2. Si falla con `TimeoutError`, esperan a que la página termine de cargar y vuelven a intentar, para no gastar una
   llamada por una página lenta.
3. Si sigue sin aparecer, envían a la IA la descripción del elemento, el selector que falló y el HTML **del contenedor
   objetivo**, sin scripts, estilos, imágenes ni calendario. Cada elemento declara su contenedor con
   `Target...dentroDe(selector)`: el panel de reserva (`.booking-card`) o el buscador (`#booking`).
4. La IA propone un selector CSS o XPath. Se usa solo si encuentra **un único elemento, visible y del tipo esperado**
   (botón o enlace para hacer clic; campo de texto para escribir). Si no, la prueba falla con el motivo.
5. La interacción continúa sin detener la ejecución. La reparación se adjunta al reporte (elemento, selector original,
   selector nuevo y razón) y agrega una advertencia al escenario, para que el cambio en la página quede a la vista.

El escenario `@SelectoresCambiados` cambia el DOM a propósito (`CambiarSelectores`), sin alterar lo que ve el usuario:
el botón "Check Availability" recibe otro `aria-label`, el botón que abre el formulario pierde su
`id="doReservation"` y los campos de nombre y apellido reciben otras etiquetas accesibles. Al final valida que se
repararon los cuatro elementos.

### Opción B: aserciones semánticas

`expectAI(texto, intencion)` envía el texto de la página a la IA, que responde si cumple la intención y por qué. Si no
ocurre lo esperado, la prueba falla con esa razón. `expectAI.not` comprueba que el texto **no** cumpla la intención.

Los escenarios de descripciones reemplazan, con intercepción de red, la descripción de una habitación por una de las
variantes de la columna `descripciones` del Excel (separadas con `||`), elegida al azar: el texto cambia en cada
ejecución. El escenario negativo demuestra que la aserción también rechaza.

### Opción C: datos sintéticos

En la hoja `ReservarHabitacion`, la columna `perfil` describe al huésped: "huésped de Colombia que viaja por trabajo"
y "huésped de Brasil que viaja en familia". La IA devuelve nombre, apellido, correo y teléfono típicos del país (con
su indicativo), escritos con el alfabeto latino. Antes de usarlos se validan las longitudes que acepta el formulario,
el dominio `example.com` del correo y el teléfono solo con dígitos. Si la IA falla o los datos no son válidos, la
prueba falla con un mensaje claro, sin pasar a Faker en silencio.

### Cómo ejecutar los escenarios de IA

```bat
npm test -- --grep "@IA"
```

Requiere `AI_API_KEY` en `.env` (o Ollama en ejecución con `AI_PROVIDER=ollama`).

### Costo y control

- Un `npm test` completo hace 9 llamadas: dos de la opción C, tres de la opción B y cuatro de la opción A.
- Respuestas cortas en JSON (entre 100 y 200 tokens según la opción) y sin razonamiento extendido.
- La opción A envía solo el HTML del contenedor del elemento; dentro de un escenario, un elemento reparado reutiliza
  su selector sin volver a consultar a la IA.
- `AI_MAX_LLAMADAS` limita las llamadas de toda la ejecución, sumando todos los workers. La cuenta se reinicia al
  comenzar cada ejecución, también en el modo UI.
- Cada consulta se adjunta al reporte con el proveedor, el modelo, el mensaje, la respuesta y los tokens usados. La
  clave nunca se adjunta ni se muestra en los errores.
- No se envía temperatura a Claude: sus modelos actuales la rechazan. Ollama sí la usa (0 para validar y 1 para
  generar datos).

## Reportes

| Reporte | Cómo abrirlo |
|---|---|
| Allure | `allure-report/index.html` o `npm run reporte:allure` |
| HTML de Playwright | `npx playwright show-report` o `npm run reporte:html` |

`npm test` crea el reporte de Allure aunque haya fallos. Con `npx playwright test`, los resultados quedan en
`allure-results`; el reporte se crea con `npx allure generate allure-results`.

En Allure, cada escenario incluye sus pasos de Screenplay, las peticiones y respuestas de la API (con cookies, tokens
y claves reemplazados por `***`), las consultas a la IA, los selectores reparados y, según el modo de ejecución,
video, captura y traza.

## Arquitectura

```text
feature (Gherkin) → step → actor.attemptsTo(Task) → Interactions → Playwright
                          actor.asksFor(Question) → expect / expectAI
```

```text
features/              escenarios en español
test-data/             Excel con los datos de los casos
src/
├── screenplay/        actor, tareas, interacciones, preguntas, Target y habilidades
├── config/            ambientes, credenciales y rutas de la sesión
├── ia/                clientes de Claude y Ollama, auto-reparación, expectAI y tope de llamadas
├── red/               registro de peticiones, reglas de rutas y llamadas a la API
├── models/            huésped, estancia, reglas del formulario y reservas creadas
├── setup/             inicio de sesión (setup) y limpieza (teardown)
├── userinterfaces/    elementos de cada página
├── interactions/      acciones básicas
├── tasks/             objetivos de negocio
├── questions/         consultas sobre la aplicación
├── steps/             fixtures y pasos de Cucumber
└── utils/             Excel, generación de escenarios, datos del huésped y ejecución
```

El núcleo de Screenplay usa los nombres de Serenity BDD (`attemptsTo`, `asksFor`, `whoCan`, `remember`, `recall`).

## Datos de prueba

`test-data/DATA_PLAYWRIGHT_AI.xlsx` contiene los casos:

- Cada hoja alimenta el feature de su mismo nombre, y la columna `Escenario` contiene el tag del esquema, sin la `@`.
- Las demás columnas son los parámetros del escenario. Si un esquema no usa una columna, se deja vacía.
- Las celdas usan formato Texto.
- `AUTO` en la columna `huesped` genera datos nuevos con Faker en cada ejecución; la columna `perfil` pide los datos a
  la IA.

Las claves no van en el Excel: se definen en `.env`.

## Condiciones conocidas del ambiente

- **El sitio es público y compartido.** Otros usuarios cambian datos, y el sitio reinicia sus datos periódicamente.
  Por eso cada prueba crea sus propios datos y la limpieza solo borra reservas propias.
- **Cortes intermitentes de conexión.** En la red donde se desarrolló el proyecto, algunas conexiones TCP al sitio
  tardaron 21 s en abrirse o no se abrieron (prueba con `curl`, 7 intentos: 3 normales, 2 de 21 s y 2 fallidos de
  42 s). Cuando la conexión se abre, el sitio responde en menos de un segundo. Por eso las llamadas a la API tienen
  30 s, la apertura de páginas y la intercepción reintentan una vez y la limpieza conserva las reservas pendientes
  si no hay respuesta. Si una prueba falla por `ETIMEDOUT` después del reintento, conviene repetirla.

Para comprobar la conexión:

```bat
curl -s -o NUL -w "estado %{http_code}  conexion %{time_connect}s  total %{time_total}s\n" https://automationintesting.online/ui-api/room
```

## Hallazgos de la aplicación

- Cuando se corta la conexión al reservar, la página no muestra ningún mensaje: el error solo queda en la consola del
  navegador. La prueba valida lo que sí ocurre (no hay una confirmación falsa y se conservan los datos).
- Las etiquetas "Check In" y "Check Out" del buscador no están asociadas a sus campos, un defecto de accesibilidad.
- Una vez, en el sitio real, el calendario de la fecha de salida descartó la fecha escrita y la búsqueda se hizo con
  la fecha por defecto (mañana). Por eso `EscribirFecha` comprueba que el campo conserve la fecha y reintenta, y
  `BuscarDisponibilidad` falla de inmediato, con las fechas buscadas, si no coinciden con las elegidas.
