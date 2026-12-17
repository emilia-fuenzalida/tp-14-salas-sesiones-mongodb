const express = require("express");
const controladorAuth = require("../controladores/auth");

const apiAuthRouter = express.Router();

apiAuthRouter.post("/registro", controladorAuth.registrarApi);

apiAuthRouter.post("/login", controladorAuth.loginApi);
apiAuthRouter.get("/sesion", controladorAuth.consultarSesion);

apiAuthRouter.post("/salir", controladorAuth.cerrarSesionApi);

module.exports = apiAuthRouter;
