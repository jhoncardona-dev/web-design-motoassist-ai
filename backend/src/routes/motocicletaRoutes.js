import { Router } from "express";

import {
    listarMotocicletas,
    crearMotocicleta,
    consultarMotocicleta,
    editarMotocicleta,
    borrarMotocicleta
} from "../controllers/motocicletaController.js";

const router = Router();

// Consultar todas las motocicletas
router.get("/", listarMotocicletas);

// Registrar motocicleta
router.post("/", crearMotocicleta);

// Consultar motocicleta por placa
router.get("/:placa", consultarMotocicleta);

// Actualizar motocicleta por placa
router.put("/:placa", editarMotocicleta);

// Eliminar motocicleta por placa
router.delete("/:placa", borrarMotocicleta);

export default router;