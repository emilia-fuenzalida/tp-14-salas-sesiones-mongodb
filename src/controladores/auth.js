const servicioUsuarios = require("../servicios/usuarios");

const mostrarRegistro = (req, res) => {
  res.render("auth/registro", {
    title: "Crear cuenta",
    error: null,
    valores: {},
  });
};

const mostrarLogin = (req, res) => {
  res.render("auth/login", {
    title: "Iniciar sesión",
    error: null,
    valores: {},
  });
};

async function registrarApi(req, res, next) {
  try {
    const usuario = await servicioUsuarios.registrar(req.body);

    return res.status(201).json({
      mensaje: "Usuario registrado correctamente.",
      usuario,
    });
  } catch (error) {
    next(error);
  }
}

async function registrarWeb(req, res, next) {
  const valores = {
    email: typeof req.body.email === "string" ? req.body.email : "",
  };

  try {
    const usuario = await servicioUsuarios.registrar(req.body);

    return res.status(201).render("auth/registro-exitoso", {
      title: "Registro exitoso",
      usuario,
    });
  } catch (error) {
    if (
      error.codigo === "ENTRADA_INVALIDA" ||
      error.codigo === "EMAIL_DUPLICADO"
    ) {
      const estado = error.codigo === "EMAIL_DUPLICADO" ? 409 : 400;

      return res.status(estado).render("auth/registro", {
        title: "Crear cuenta",
        error: error.message,
        valores,
      });
    }

    next(error);
  }
}

function regenerarSesion(req, usuario) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) {
        return reject(error);
      }

      req.session.usuario = usuario;

      req.session.save((errorGuardar) => {
        if (errorGuardar) {
          return reject(errorGuardar);
        }

        resolve();
      });
    });
  });
}

async function loginApi(req, res, next) {
  try {
    const usuario = await servicioUsuarios.autenticar(req.body);

    await regenerarSesion(req, usuario);

    return res.status(200).json({
      mensaje: "Inicio de sesión correcto.",
      usuario,
    });
  } catch (error) {
    next(error);
  }
}

async function loginWeb(req, res, next) {
  const valores = {
    email: typeof req.body.email === "string" ? req.body.email : "",
  };

  try {
    const usuario = await servicioUsuarios.autenticar(req.body);

    await regenerarSesion(req, usuario);

    return res.redirect("/reservas");
  } catch (error) {
    if (
      error.codigo === "ENTRADA_INVALIDA" ||
      error.codigo === "CREDENCIALES_INVALIDAS"
    ) {
      const estado = error.codigo === "CREDENCIALES_INVALIDAS" ? 401 : 400;

      return res.status(estado).render("auth/login", {
        title: "Iniciar sesión",
        error: error.message,
        valores,
      });
    }

    next(error);
  }
}

function consultarSesion(req, res) {
  if (!req.session.usuario) {
    return res.status(401).json({
      mensaje: "No hay una sesión iniciada.",
    });
  }

  return res.status(200).json({
    usuario: req.session.usuario,
  });
}

function cerrarSesionWeb(req, res, next) {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }

    res.clearCookie("reservas.sid", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });

    return res.redirect("/reservas");
  });
}

function cerrarSesionApi(req, res, next) {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }

    res.clearCookie("reservas.sid", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });

    return res.status(204).end();
  });
}

module.exports = {
  mostrarRegistro,
  mostrarLogin,
  registrarApi,
  registrarWeb,
  loginApi,
  loginWeb,
  consultarSesion,
  cerrarSesionWeb,
  cerrarSesionApi,
};
