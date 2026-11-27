
import { Router } from "express";

import {
    analizarMotocicleta
} from "../controllers/geminiController.js";

const router = Router();

router.post("/analizar", analizarMotocicleta);

export default router;
