
import { Router } from "express";

import {
    analizarMotocicletaGroq
} from "../controllers/groqController.js";

const router = Router();

// Analizar síntomas mediante Groq
router.post("/analizar", analizarMotocicletaGroq);

export default router;
