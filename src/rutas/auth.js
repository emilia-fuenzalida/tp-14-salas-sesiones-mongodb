const express = require("express");
const controladorAuth = require("../controladores/auth");

const authRouter = express.Router();

authRouter.get("/registro", controladorAuth.mostrarRegistro);
authRouter.post("/registro", controladorAuth.registrarWeb);

authRouter.get("/login", controladorAuth.mostrarLogin);
authRouter.post("/login", controladorAuth.loginWeb);

authRouter.post("/salir", controladorAuth.cerrarSesionWeb);

module.exports = authRouter;
