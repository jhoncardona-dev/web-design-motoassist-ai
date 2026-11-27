import express from "express";

import {
    consultarHistorial,
    consultarDiagnostico,
    borrarDiagnostico
} from "../controllers/historialDiagnosticosController.js";

const router = express.Router();

// Consultar y filtrar historial
router.get("/", consultarHistorial);

// Consultar un diagnostico por ID
router.get("/:id", consultarDiagnostico);

// Eliminar un diagnostico por ID
router.delete("/:id", borrarDiagnostico);

export default router;