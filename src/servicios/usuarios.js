const bcrypt = require("bcryptjs");
const Usuario = require("../modelos/usuario");

function validarDatos(datos) {
  const { email, clave } = datos || {};

  if (typeof email !== "string" || typeof clave !== "string") {
    const error = new Error("El email y la contraseña son obligatorios.");
    error.codigo = "ENTRADA_INVALIDA";
    throw error;
  }

  const emailNormalizado = email.trim().toLowerCase();

  if (
    !emailNormalizado ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)
  ) {
    const error = new Error("El email ingresado no tiene un formato válido.");
    error.codigo = "ENTRADA_INVALIDA";
    throw error;
  }

  if (clave.length < 12) {
    const error = new Error("La contraseña debe tener al menos 12 caracteres.");
    error.codigo = "ENTRADA_INVALIDA";
    throw error;
  }

  if (Buffer.byteLength(clave, "utf8") > 72) {
    const error = new Error("La contraseña no puede superar los 72 bytes.");
    error.codigo = "ENTRADA_INVALIDA";
    throw error;
  }

  return { email: emailNormalizado, clave };
}

async function registrar(datos) {
  const { email, clave } = validarDatos(datos);

  const claveHash = await bcrypt.hash(clave, 10);

  try {
    const usuario = await Usuario.create({
      email,
      claveHash,
    });

    return {
      id: usuario.id,
      email: usuario.email,
    };
  } catch (error) {
    if (error.code === 11000) {
      const duplicado = new Error("Ya existe una cuenta con ese email.");
      duplicado.codigo = "EMAIL_DUPLICADO";
      throw duplicado;
    }

    throw error;
  }
}

async function autenticar(datos) {
  const { email, clave } = validarDatos(datos);

  const usuario = await Usuario.findOne({ email }).select("+claveHash");

  if (!usuario) {
    const error = new Error("Email o contraseña incorrectos.");
    error.codigo = "CREDENCIALES_INVALIDAS";
    throw error;
  }

  const coincide = await bcrypt.compare(clave, usuario.claveHash);

  if (!coincide) {
    const error = new Error("Email o contraseña incorrectos.");
    error.codigo = "CREDENCIALES_INVALIDAS";
    throw error;
  }

  return {
    id: usuario.id,
    email: usuario.email,
  };
}

module.exports = {
  registrar,
  autenticar,
};
