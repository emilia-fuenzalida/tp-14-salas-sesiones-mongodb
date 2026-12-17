function exigirSesion(req, res, next) {
  if (req.session && req.session.usuario) {
    return next();
  }

  const esApi = req.originalUrl.startsWith("/api/");

  if (esApi) {
    return res.status(401).json({
      mensaje: "Debés iniciar sesión para realizar esta operación.",
    });
  }

  return res.redirect(303, "/auth/login");
}

module.exports = exigirSesion;
