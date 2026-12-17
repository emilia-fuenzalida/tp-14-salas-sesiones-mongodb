const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const path = require("node:path");
const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const morgan = require("morgan");
const servicioReservas = require("./servicios/reservas");
const manejarErrores = require("./middleware/errores");
const apiReservasRouter = require("./rutas/api-reservas");
const reservasRouter = require("./rutas/reservas");
const apiAuthRouter = require("./rutas/api-auth");
const authRouter = require("./rutas/auth");

const { NODE_ENV, SESSION_SECRET } = require("./config/entorno");

const {
  identificarSolicitud,
  medirDuracion,
} = require("./middleware/solicitudes");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "..", "views"));
app.set("layout", "layouts/main");

app.use(morgan(NODE_ENV === "production" ? "combined" : "dev"));

app.use(identificarSolicitud);
app.use(medirDuracion);

app.use(expressLayouts);

app.use(express.static(path.join(__dirname, "..", "public")));

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use(
  session({
    name: "reservas.sid",
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      client: mongoose.connection.getClient(),
      collectionName: "sesiones",
      ttl: 60 * 60,
    }),
    cookie: {
      maxAge: 60 * 60 * 1000,
      httpOnly: true,
      sameSite: "lax",
      secure: NODE_ENV === "production",
    },
  }),
);

app.use((req, res, next) => {
  res.locals.usuario = req.session.usuario || null;
  next();
});

app.get("/", (req, res) => {
  res.render("inicio", {
    title: "Inicio",
  });
});

app.get("/estado", async (req, res, next) => {
  try {
    const cantidadReservas = await servicioReservas.contar();

    res.json({
      servicio: "activo",
      reservas: cantidadReservas,
      solicitudId: res.locals.solicitudId,
    });
  } catch (error) {
    next(error);
  }
});

app.use("/reservas", reservasRouter);
app.use("/api/reservas", apiReservasRouter);
app.use("/api/auth", apiAuthRouter);
app.use("/auth", authRouter);

app.use("/api", (req, res) => {
  res.status(404).json({
    error: "Ruta de API no encontrada.",
  });
});

app.use((req, res) => {
  res.status(404).render("no-encontrado", {
    titulo: "Página no encontrada",
    mensaje: "La dirección solicitada no existe.",
  });
});

app.use((req, res) => {
  res.status(404).render("no-encontrado", {
    titulo: "Página no encontrada",
    mensaje: "La dirección solicitada no existe.",
  });
});

app.use(manejarErrores);

module.exports = app;
