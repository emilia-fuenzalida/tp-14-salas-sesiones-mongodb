const ordenesPermitidos = ["estudiante", "personas-asc", "personas-desc"];

function leerCriterios(query) {
  const permitidos = ["q", "sala", "orden", "pagina", "limite"];

  // Rechazar parámetros desconocidos.
  for (const clave of Object.keys(query)) {
    if (!permitidos.includes(clave)) {
      throw crearErrorCriterios(`El parámetro "${clave}" no está permitido.`);
    }
  }

  // Rechazar parámetros repetidos o que no sean texto.
  for (const clave of permitidos) {
    if (Object.hasOwn(query, clave) && typeof query[clave] !== "string") {
      throw crearErrorCriterios(
        `El parámetro "${clave}" debe aparecer una sola vez y ser texto.`,
      );
    }
  }

  const q = (query.q ?? "").trim();
  const sala = (query.sala ?? "").trim();
  const orden = query.orden ?? "estudiante";

  if (q.length > 60) {
    throw crearErrorCriterios(
      "La búsqueda no puede superar los 60 caracteres.",
    );
  }

  if (sala.length > 80) {
    throw crearErrorCriterios(
      "El nombre de la sala no puede superar los 80 caracteres.",
    );
  }

  if (!ordenesPermitidos.includes(orden)) {
    throw crearErrorCriterios("El criterio de ordenamiento no es válido.");
  }

  function leerEntero(clave, valorPorDefecto, minimo, maximo) {
    const valor = query[clave];

    if (valor === undefined) {
      return valorPorDefecto;
    }

    if (!/^\d+$/.test(valor)) {
      throw crearErrorCriterios(
        `El parámetro "${clave}" debe ser un número entero.`,
      );
    }

    const numero = Number(valor);

    if (numero < minimo || numero > maximo) {
      throw crearErrorCriterios(
        `El parámetro "${clave}" debe estar entre ${minimo} y ${maximo}.`,
      );
    }

    return numero;
  }

  const pagina = leerEntero("pagina", 1, 1, 1000);
  const limite = leerEntero("limite", 2, 1, 20);

  return {
    q,
    sala,
    orden,
    pagina,
    limite,
  };
}

function crearErrorCriterios(mensaje) {
  const error = new Error(mensaje);
  error.codigo = "CRITERIOS_INVALIDOS";
  return error;
}

module.exports = {
  leerCriterios,
  crearErrorCriterios,
};
