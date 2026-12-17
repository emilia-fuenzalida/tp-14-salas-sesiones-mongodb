const servicioReservas = require("../servicios/reservas");
const { leerCriterios } = require("../middleware/criterios-reservas");

function validarId(id) {
  return /^[a-fA-F0-9]{24}$/.test(id);
}

const listarApi = async (req, res, next) => {
  try {
    const { sala, orden, pagina, limite } = req.query;

    const parametrosPermitidos = ["sala", "orden", "pagina", "limite"];

    if (
      Object.keys(req.query).some(
        (parametro) => !parametrosPermitidos.includes(parametro),
      )
    ) {
      return res.status(400).json({
        error: "Parámetro de consulta desconocido.",
      });
    }

    if (sala !== undefined && typeof sala !== "string") {
      return res.status(400).json({
        error: "El parámetro sala debe enviarse una sola vez y como texto.",
      });
    }

    if (sala !== undefined && sala.trim() === "") {
      return res.status(400).json({
        error: "El parámetro sala no puede estar vacío.",
      });
    }

    if (orden !== undefined && typeof orden !== "string") {
      return res.status(400).json({
        error: "El parámetro orden debe enviarse una sola vez y como texto.",
      });
    }

    const ordenesPermitidos = ["estudiante", "personas-asc", "personas-desc"];

    if (orden !== undefined && !ordenesPermitidos.includes(orden)) {
      return res.status(400).json({
        error: "El valor del parámetro orden no es válido.",
      });
    }

    if (pagina !== undefined && typeof pagina !== "string") {
      return res.status(400).json({
        error: "El parámetro pagina debe enviarse una sola vez y como texto.",
      });
    }

    if (limite !== undefined && typeof limite !== "string") {
      return res.status(400).json({
        error: "El parámetro limite debe enviarse una sola vez y como texto.",
      });
    }

    const paginaNumero = pagina === undefined ? 1 : Number(pagina);
    const limiteNumero = limite === undefined ? 2 : Number(limite);

    if (
      !Number.isInteger(paginaNumero) ||
      paginaNumero < 1 ||
      paginaNumero > 1000
    ) {
      return res.status(400).json({
        error: "El parámetro pagina debe ser un entero entre 1 y 1000.",
      });
    }

    if (
      !Number.isInteger(limiteNumero) ||
      limiteNumero < 1 ||
      limiteNumero > 20
    ) {
      return res.status(400).json({
        error: "El parámetro limite debe ser un entero entre 1 y 20.",
      });
    }

    const reservas = await servicioReservas.consultar(
      sala,
      orden,
      paginaNumero,
      limiteNumero,
    );

    res.json(reservas);
  } catch (error) {
    next(error);
  }
};

const consultarApi = async (req, res, next) => {
  try {
    const criterios = leerCriterios(req.query);

    const resultado = await servicioReservas.buscar(criterios);

    res.json(resultado);
  } catch (error) {
    next(error);
  }
};

const obtenerReserva = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!validarId(id)) {
      return res.status(400).json({
        error: "El identificador de la reserva no tiene un formato válido.",
      });
    }

    const reserva = await servicioReservas.obtenerPorId(id);

    if (!reserva) {
      return res.status(404).json({
        error: "La reserva solicitada no existe.",
      });
    }

    res.json(reserva);
  } catch (error) {
    next(error);
  }
};

const crearReserva = async (req, res, next) => {
  try {
    const nuevaReserva = await servicioReservas.crear(req.reservaValidada);

    res
      .location(`/api/reservas/${nuevaReserva.id}`)
      .status(201)
      .json(nuevaReserva);
  } catch (error) {
    next(error);
  }
};

const reemplazarReserva = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!validarId(id)) {
      return res.status(400).json({
        error: "El identificador de la reserva no tiene un formato válido.",
      });
    }

    const reserva = await servicioReservas.reemplazar(id, req.reservaValidada);

    if (!reserva) {
      return res.status(404).json({
        error: "La reserva solicitada no existe.",
      });
    }

    res.json(reserva);
  } catch (error) {
    next(error);
  }
};

const actualizarReserva = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!validarId(id)) {
      return res.status(400).json({
        error: "El identificador de la reserva no tiene un formato válido.",
      });
    }

    const reserva = await servicioReservas.actualizar(id, req.cambiosValidados);

    if (!reserva) {
      return res.status(404).json({
        error: "La reserva solicitada no existe.",
      });
    }

    res.json(reserva);
  } catch (error) {
    next(error);
  }
};

const eliminarReserva = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!validarId(id)) {
      return res.status(400).json({
        error: "El identificador de la reserva no tiene un formato válido.",
      });
    }

    const eliminado = await servicioReservas.eliminar(id);

    if (!eliminado) {
      return res.status(404).json({
        error: "La reserva solicitada no existe.",
      });
    }

    res.status(204).end();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listarApi,
  consultarApi,
  obtenerReserva,
  crearReserva,
  reemplazarReserva,
  actualizarReserva,
  eliminarReserva,
};
