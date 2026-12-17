const express = require("express");

const exigirSesion = require("../middleware/exigir-sesion");

const {
  validarApiReserva,
  validarReemplazoReserva,
  validarActualizacionReserva,
} = require("../middleware/validar-api-reserva");

const {
  listarApi,
  consultarApi,
  obtenerReserva,
  crearReserva,
  reemplazarReserva,
  actualizarReserva,
  eliminarReserva,
} = require("../controladores/api-reservas");

const apiReservasRouter = express.Router();

// Consultas públicas.
apiReservasRouter.get("/", listarApi);
apiReservasRouter.get("/consulta", consultarApi);
apiReservasRouter.get("/:id", obtenerReserva);

// Operaciones protegidas: requieren iniciar sesión.
apiReservasRouter.post("/", exigirSesion, validarApiReserva, crearReserva);

apiReservasRouter.put(
  "/:id",
  exigirSesion,
  validarReemplazoReserva,
  reemplazarReserva,
);

apiReservasRouter.patch(
  "/:id",
  exigirSesion,
  validarActualizacionReserva,
  actualizarReserva,
);

apiReservasRouter.delete("/:id", exigirSesion, eliminarReserva);

module.exports = apiReservasRouter;
