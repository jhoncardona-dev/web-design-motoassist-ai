import express from "express";
import { listar, obtener, crear, actualizar, eliminar } from "../controllers/mantenimientoController.js";

const router = express.Router();
router.get("/", listar);
router.post("/", crear);
router.get("/motocicleta/:placa", listar);
router.get("/:id", obtener);
router.put("/:id", actualizar);
router.delete("/:id", eliminar);
export default router;
