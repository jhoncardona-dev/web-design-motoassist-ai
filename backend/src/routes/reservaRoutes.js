import { Router } from "express";

import {
    listarReservas,
    registrarReserva,
    consultarReservasPorPlaca,
    eliminarReserva,
    consultarDisponibilidad
} from "../controllers/reservaController.js";

const router = Router();

// Consultar todas las reservas
router.get("/", listarReservas);

// Consultar horarios disponibles
router.get("/disponibilidad", consultarDisponibilidad);

// Registrar una reserva
router.post("/", registrarReserva);

// Consultar reservas por placa
router.get("/motocicleta/:placa", consultarReservasPorPlaca);

// Cancelar reserva por ID
router.delete("/:id", eliminarReserva);

export default router;