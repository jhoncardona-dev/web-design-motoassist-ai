import express from "express";
import { estado, exportar } from "../controllers/googleSheetsController.js";
const router = express.Router();
router.get("/estado", estado);
router.post("/exportar", exportar);
export default router;

