const Reserva = require("../modelos/reserva");

const salasPermitidas = ["Sala Norte", "Sala Sur", "Sala Multimedia"];

function convertirReserva(reserva) {
  if (!reserva) {
    return null;
  }

  return {
    id: reserva._id.toString(),
    estudiante: reserva.estudiante,
    email: reserva.email,
    sala: reserva.sala,
    fecha: reserva.fecha,
    turno: reserva.turno,
    personas: reserva.personas,
    estado: reserva.estado,
  };
}

async function obtenerTodas(filtros = {}) {
  const reservas = await Reserva.find(filtros).lean();

  return reservas.map(convertirReserva);
}

async function obtenerPorId(id) {
  const reserva = await Reserva.findById(id).lean();

  return convertirReserva(reserva);
}

async function contar() {
  return Reserva.countDocuments();
}

async function crear(datos) {
  const nuevaReserva = await Reserva.create(datos);

  return convertirReserva(nuevaReserva);
}

async function reemplazar(id, datos) {
  const reemplazo = {
    estudiante: datos.estudiante,
    email: datos.email,
    sala: datos.sala,
    fecha: datos.fecha,
    turno: datos.turno,
    personas: datos.personas,
    estado: datos.estado,
  };

  const reserva = await Reserva.findOneAndReplace({ _id: id }, reemplazo, {
    runValidators: true,
    returnDocument: "after",
    upsert: false,
  });

  return convertirReserva(reserva);
}

async function actualizar(id, datos) {
  const cambios = {};

  for (const campo of ["personas", "estado"]) {
    if (Object.hasOwn(datos, campo)) {
      cambios[campo] = datos[campo];
    }
  }

  if (Object.keys(cambios).length === 0) {
    const error = new Error("No se recibieron campos para actualizar.");
    error.codigo = "ENTRADA_INVALIDA";
    throw error;
  }

  const reserva = await Reserva.findOneAndUpdate(
    { _id: id },
    { $set: cambios },
    {
      runValidators: true,
      returnDocument: "after",
      upsert: false,
    },
  );

  return convertirReserva(reserva);
}

async function eliminar(id) {
  const resultado = await Reserva.deleteOne({ _id: id });

  return resultado.deletedCount === 1;
}

async function buscar(criterios = {}) {
  const {
    q = "",
    sala = "",
    orden = "estudiante",
    pagina = 1,
    limite = 2,
  } = criterios;

  const filtro = {};

  // Buscar fragmentos del nombre del estudiante.
  if (q) {
    const fragmento = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filtro.estudiante = {
      $regex: fragmento,
      $options: "i",
    };
  }

  // Filtrar por sala exacta.
  if (sala) {
    filtro.sala = sala;
  }

  const ordenes = {
    estudiante: { estudiante: 1, _id: 1 },
    "personas-asc": { personas: 1, _id: 1 },
    "personas-desc": { personas: -1, _id: 1 },
  };

  const total = await Reserva.countDocuments(filtro);

  const salto = (pagina - 1) * limite;

  const reservas = await Reserva.find(filtro)
    .select("estudiante email sala fecha turno personas estado")
    .sort(ordenes[orden])
    .skip(salto)
    .limit(limite)
    .lean();

  return {
    datos: reservas.map(convertirReserva),
    pagina,
    limite,
    total,
    paginas: Math.ceil(total / limite),
  };
}

async function consultar(sala, orden = "estudiante", pagina = 1, limite = 2) {
  const filtro = {};

  if (sala !== undefined) {
    filtro.sala = sala.trim();
  }

  const ordenes = {
    estudiante: { estudiante: 1, _id: 1 },
    "personas-asc": { personas: 1, _id: 1 },
    "personas-desc": { personas: -1, _id: 1 },
  };

  const salto = (pagina - 1) * limite;

  const total = await Reserva.countDocuments(filtro);

  const reservas = await Reserva.find(filtro)
    .select("estudiante email sala fecha turno personas estado")
    .sort(ordenes[orden])
    .skip(salto)
    .limit(limite)
    .lean();

  return {
    datos: reservas.map(convertirReserva),
    pagina,
    limite,
    total,
    paginas: Math.ceil(total / limite),
  };
}

function obtenerSalasPermitidas() {
  return salasPermitidas;
}

module.exports = {
  obtenerTodas,
  obtenerPorId,
  contar,
  crear,
  reemplazar,
  actualizar,
  eliminar,
  consultar,
  buscar,
  obtenerSalasPermitidas,
};
