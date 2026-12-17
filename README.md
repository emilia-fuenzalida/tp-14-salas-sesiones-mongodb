# TP14 – Registro, autenticación y sesiones de usuarios

## Descripción

Se amplió la aplicación de reservas desarrollada en los trabajos prácticos anteriores mediante la incorporación de un sistema de registro de usuarios, autenticación y administración de sesiones.

Se mantuvieron las funcionalidades de consulta, búsqueda, filtrado, ordenamiento, paginación y gestión de reservas, incorporando mecanismos de protección para las operaciones que modifican la información.

La aplicación permite registrar usuarios, iniciar y cerrar sesión, conservar la sesión activa y restringir las operaciones de creación, modificación, actualización de estado y eliminación de reservas a usuarios autenticados.

La información de reservas y usuarios se almacena en MongoDB Atlas, mientras que las sesiones se mantienen en una colección específica de MongoDB.

## Funcionalidades implementadas

- **Registro de usuarios:** permite crear cuentas mediante un email y una contraseña.
- **Validación de datos:** verifica que los datos ingresados cumplan con los formatos y condiciones establecidos.
- **Email único:** evita registrar más de una cuenta con la misma dirección de correo electrónico.
- **Protección de contraseñas:** las contraseñas se almacenan mediante hashing con bcrypt, sin guardar el texto original.
- **Inicio de sesión:** permite autenticar usuarios mediante sus credenciales.
- **Administración de sesiones:** mantiene la sesión del usuario autenticado mediante cookies y almacenamiento en MongoDB.
- **Consulta de sesión:** permite comprobar si existe una sesión activa y obtener los datos públicos del usuario autenticado.
- **Cierre de sesión:** destruye la sesión almacenada y elimina la cookie correspondiente.
- **Protección de operaciones:** restringe la creación, modificación, actualización de estado y eliminación de reservas a usuarios autenticados.
- **Consultas públicas:** permite consultar reservas, buscar, filtrar, ordenar y paginar resultados sin necesidad de iniciar sesión.
- **Persistencia de sesiones:** permite conservar las sesiones activas durante reinicios del servidor, siempre que la cookie siga vigente y se mantenga la configuración de sesión.

## Registro y autenticación

Se implementó un sistema de registro y autenticación utilizando bcryptjs y express-session.

Durante el registro se valida el email y la contraseña. El email se normaliza y se comprueba que no exista previamente en la base de datos.

Las contraseñas deben tener al menos 12 caracteres y no superar los 72 bytes. Antes de almacenarlas, se genera un hash mediante bcrypt.

Durante el inicio de sesión, la aplicación busca al usuario por su email y compara la contraseña ingresada con el hash almacenado utilizando bcrypt.

Cuando las credenciales son correctas, se genera una nueva sesión y se guarda la información pública del usuario autenticado.

La aplicación no inicia sesión automáticamente después del registro.

## Gestión de sesiones

Las sesiones se administran mediante express-session y connect-mongo.

Se utiliza una colección de MongoDB denominada `sesiones`, donde se almacena la información correspondiente a las sesiones activas.

La cookie de sesión se configura con las siguientes características:

- Nombre: `reservas.sid`.
- HttpOnly: activado.
- SameSite: Lax.
- Duración: una hora.
- Secure: habilitado en entornos de producción.

La cookie contiene el identificador de sesión firmado, no los datos completos del usuario ni su contraseña.

El identificador permite recuperar la sesión almacenada en MongoDB.

Al iniciar sesión, la aplicación regenera la sesión para evitar reutilizar una sesión anterior. Luego almacena los datos públicos del usuario y guarda la sesión antes de responder.

Al cerrar sesión, la aplicación destruye la sesión almacenada y elimina la cookie del cliente.

## Rutas implementadas

### Rutas web de autenticación

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/auth/registro` | Muestra el formulario de registro. |
| `POST` | `/auth/registro` | Registra un usuario nuevo. |
| `GET` | `/auth/login` | Muestra el formulario de inicio de sesión. |
| `POST` | `/auth/login` | Autentica al usuario e inicia una sesión. |
| `POST` | `/auth/salir` | Cierra la sesión activa. |

### Rutas de la API de autenticación

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/auth/registro` | Registra un usuario mediante JSON. |
| `POST` | `/api/auth/login` | Autentica al usuario e inicia una sesión. |
| `GET` | `/api/auth/sesion` | Consulta la sesión activa. |
| `POST` | `/api/auth/salir` | Destruye la sesión y cierra la autenticación. |

### Rutas de reservas

Se conservaron las rutas de consulta y gestión de reservas desarrolladas anteriormente.

Las consultas GET permanecen públicas, mientras que las operaciones que modifican datos requieren una sesión activa.

| Método | Ruta | Acceso |
|---|---|---|
| `GET` | `/reservas` | Público |
| `GET` | `/reservas/:id` | Público |
| `GET` | `/api/reservas` | Público |
| `GET` | `/api/reservas/consulta` | Público |
| `GET` | `/api/reservas/:id` | Público |
| `POST` | `/api/reservas` | Autenticado |
| `PUT` | `/api/reservas/:id` | Autenticado |
| `PATCH` | `/api/reservas/:id` | Autenticado |
| `DELETE` | `/api/reservas/:id` | Autenticado |

También se protegieron los formularios web de creación, edición, cambio de estado y eliminación, así como sus solicitudes de modificación.

## Protección de rutas

Se incorporó un middleware de autenticación que verifica la existencia de una sesión activa antes de permitir el acceso a las operaciones protegidas.

Cuando una solicitud de API intenta realizar una operación sin autenticación, la aplicación devuelve HTTP 401 Unauthorized en formato JSON.

Cuando un usuario intenta acceder desde la web a un formulario protegido sin iniciar sesión, se lo redirige al formulario de autenticación mediante HTTP 303 See Other.

Una vez autenticado, el usuario puede continuar utilizando las operaciones de gestión de reservas, manteniéndose las validaciones y reglas de negocio implementadas anteriormente.

## Manejo de errores y respuestas HTTP

Se incorporaron respuestas para distinguir diferentes situaciones:

- **200 OK:** operación realizada correctamente o consulta exitosa.
- **201 Created:** usuario o reserva creada correctamente.
- **204 No Content:** cierre de sesión o eliminación realizada sin contenido de respuesta.
- **400 Bad Request:** datos ingresados inválidos o solicitud incorrecta.
- **401 Unauthorized:** credenciales incorrectas o intento de realizar una operación protegida sin sesión.
- **409 Conflict:** intento de registrar un usuario con un email existente.
- **404 Not Found:** recurso inexistente o ruta no encontrada.

Las respuestas de la API se devuelven en formato JSON, mientras que las solicitudes web utilizan vistas HTML y redirecciones según corresponda.

## Pruebas realizadas

### Registro y autenticación

- Registro exitoso de usuarios desde la API.
- Registro exitoso desde la web.
- Rechazo de datos inválidos.
- Rechazo de emails duplicados.
- Verificación de que la contraseña no se devuelve en la respuesta.
- Inicio de sesión con credenciales correctas.
- Rechazo de credenciales incorrectas.
- Generación de la cookie `reservas.sid`.
- Consulta de sesión activa.
- Cierre de sesión y destrucción de la sesión.
- Verificación de respuesta 401 al consultar una sesión inexistente.

### Protección de operaciones de reservas

- Rechazo de POST sin sesión.
- Rechazo de PUT sin sesión.
- Rechazo de PATCH sin sesión.
- Rechazo de DELETE sin sesión.
- Acceso público a consultas generales.
- Acceso público a búsquedas y filtros.
- Acceso público a consultas individuales.
- Creación de reservas con sesión activa.
- Reemplazo completo de reservas con sesión activa.
- Actualización de estado con sesión activa.
- Eliminación de reservas con sesión activa.

### Pruebas desde la web

- Visualización del listado sin autenticación.
- Redirección al login al intentar acceder a formularios protegidos.
- Inicio de sesión desde el navegador.
- Registro desde la web sin iniciar sesión automáticamente.
- Creación, edición, cambio de estado y eliminación de reservas autenticadas.
- Cierre de sesión desde la web.
- Verificación de que los formularios vuelven a quedar protegidos después del logout.
- Persistencia de la sesión después de reiniciar el servidor.

## Configuración del entorno

Se utilizan variables de entorno para configurar el puerto, el entorno de ejecución, la conexión a MongoDB Atlas y el secreto de sesión.

La variable `SESSION_SECRET` debe contener un valor aleatorio, privado y estable entre reinicios del servidor.

El archivo `.env` contiene la configuración local y no debe compartirse ni incorporarse al repositorio.

Se incluye un archivo `.env.example` como referencia para configurar el entorno.

La aplicación utiliza la base de datos `reservas_salas_u14`, manteniendo separada la base de datos del trabajo práctico anterior.

## Consideraciones técnicas

Las funcionalidades se implementaron respetando la separación de responsabilidades entre rutas, controladores, middleware, servicios y modelos.

Se utilizaron:

- **Node.js:** entorno de ejecución de JavaScript.
- **Express:** gestión de rutas y solicitudes HTTP.
- **EJS:** renderizado de vistas web.
- **MongoDB Atlas:** almacenamiento de reservas, usuarios y sesiones.
- **Mongoose:** interacción con la base de datos.
- **bcryptjs:** hashing y verificación de contraseñas.
- **express-session:** administración de sesiones.
- **connect-mongo:** almacenamiento persistente de sesiones en MongoDB.
- **Prettier y ESLint:** formato y análisis estático del código.

Se conservaron las funcionalidades desarrolladas en los trabajos prácticos anteriores y se incorporaron los mecanismos de autenticación y protección necesarios para gestionar las reservas mediante usuarios autenticados.

Finalmente, se ejecutó `npm run check` y se verificó que el proyecto superara correctamente los controles de formato y análisis estático del código.
