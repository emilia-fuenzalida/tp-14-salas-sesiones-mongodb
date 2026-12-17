function manejarErrores(error, req, res, next) {
  // Evitar que Express intente responder nuevamente.
  if (res.headersSent) {
    return next(error);
  }

  console.error("ERROR DETECTADO:", error);

  const esApi = req.originalUrl.startsWith("/api/");

  // Detectar criterios de búsqueda inválidos.
  if (error.codigo === "CRITERIOS_INVALIDOS") {
    if (esApi) {
      return res.status(400).json({
        error: error.message,
      });
    }

    return res.status(400).render("no-encontrado", {
      titulo: "Solicitud inválida",
      mensaje: error.message,
    });
  }

  // Detectar errores del registro de usuarios.
  if (
    error.codigo === "ENTRADA_INVALIDA" ||
    error.codigo === "EMAIL_DUPLICADO"
  ) {
    const estado = error.codigo === "EMAIL_DUPLICADO" ? 409 : 400;

    if (esApi) {
      return res.status(estado).json({
        error: error.message,
      });
    }

    return res.status(estado).render("no-encontrado", {
      titulo: estado === 409 ? "Email ya registrado" : "Solicitud inválida",
      mensaje: error.message,
    });
  }
  // Detectar JSON mal formado.
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    if (esApi) {
      return res.status(400).json({
        error: "El cuerpo de la solicitud contiene JSON inválido.",
      });
    }

    return res.status(400).render("no-encontrado", {
      titulo: "Solicitud inválida",
      mensaje: "Los datos enviados no tienen un formato válido.",
    });
  }

  // Recuperar el formulario de edición si MongoDB rechaza los datos.
  if (
    !esApi &&
    req.method === "POST" &&
    res.locals.edicionReserva &&
    error.name === "ValidationError"
  ) {
    return res.status(400).render("reservas/editar", {
      title: "Editar reserva",
      error: "Los datos ingresados no cumplen con las validaciones.",
      reserva: {
        ...res.locals.edicionReserva.valores,
        id: res.locals.edicionReserva.id,
      },
    });
  }

  // Recuperar el formulario de cambio de estado si MongoDB rechaza los datos.
  if (
    !esApi &&
    req.method === "POST" &&
    res.locals.edicionEstado &&
    error.name === "ValidationError"
  ) {
    return res.status(400).render("reservas/estado", {
      title: "Cambiar estado",
      error: "El estado ingresado no cumple con las validaciones.",
      reserva: res.locals.edicionEstado.reserva,
    });
  }

  if (esApi) {
    return res.status(500).json({
      error: "Ocurrió un error interno del servidor.",
    });
  }

  return res.status(500).render("no-encontrado", {
    titulo: "Error del servidor",
    mensaje:
      "Ocurrió un problema al procesar la solicitud. Intentá nuevamente.",
  });
}

module.exports = manejarErrores;
