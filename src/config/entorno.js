const puertoTexto = process.env.PORT || "3000";
const PORT = Number(puertoTexto);
const NODE_ENV = process.env.NODE_ENV || "development";
const MONGODB_URI = process.env.MONGODB_URI || "";
const SESSION_SECRET = process.env.SESSION_SECRET || "";

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error(
    `PORT inválido: "${puertoTexto}". Debe ser un número entero entre 1 y 65535.`,
  );
}

if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
  throw new Error(
    "SESSION_SECRET debe estar definido y tener al menos 32 caracteres.",
  );
}

module.exports = {
  PORT,
  NODE_ENV,
  MONGODB_URI,
  SESSION_SECRET,
};
