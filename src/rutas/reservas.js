const express = require("express");

const exigirSesion = require("../middleware/exigir-sesion");

const {
  listarReservas,
  mostrarFormulario,
  mostrarDetalle,
  mostrarFormularioEdicion,
  mostrarFormularioEstado,
  crearReserva,
  editarReserva,
  cambiarEstado,
  mostrarConfirmacionEliminacion,
  eliminarReserva,
} = require("../controladores/reservas");

const {
  prepararAreaReservas,
  validarReserva,
  validarEstado,
} = require("../middleware/reservas");

const reservasRouter = express.Router();

reservasRouter.use(prepararAreaReservas);

// Consultas públicas.
reservasRouter.get("/", listarReservas);

// Formularios protegidos.
reservasRouter.get("/nueva", exigirSesion, mostrarFormulario);

// Detalle público.
reservasRouter.get("/:id", mostrarDetalle);
reservasRouter.get("/:id/editar", exigirSesion, mostrarFormularioEdicion);
reservasRouter.get("/:id/estado", exigirSesion, mostrarFormularioEstado);
reservasRouter.get(
  "/:id/eliminar",
  exigirSesion,
  mostrarConfirmacionEliminacion,
);

// Operaciones protegidas.
reservasRouter.post("/", exigirSesion, validarReserva, crearReserva);
reservasRouter.post("/:id/editar", exigirSesion, editarReserva);
reservasRouter.post("/:id/estado", exigirSesion, validarEstado, cambiarEstado);
reservasRouter.post("/:id/eliminar", exigirSesion, eliminarReserva);

module.exports = reservasRouter;
