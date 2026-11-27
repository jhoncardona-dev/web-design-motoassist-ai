
import { Router } from "express";

import {
    compararMotocicletas
} from "../controllers/comparacionController.js";

const router = Router();

// Comparar los análisis de Gemini y Groq
router.post("/analizar", compararMotocicletas);

export default router;
