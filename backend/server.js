import express from "express";
import dotenv from "dotenv";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Importar rutas
import motocicletaRoutes from "./src/routes/motocicletaRoutes.js";
import reservaRoutes from "./src/routes/reservaRoutes.js";
import geminiRoutes from "./src/routes/geminiRoutes.js";
import groqRoutes from "./src/routes/groqRoutes.js";
import comparacionRoutes from "./src/routes/comparacionRoutes.js";
import historialDiagnosticosRoutes from "./src/routes/historialDiagnosticosRoutes.js";
import mantenimientoRoutes from "./src/routes/mantenimientoRoutes.js";
import googleSheetsRoutes from "./src/routes/googleSheetsRoutes.js";

// Cargar variables de entorno
dotenv.config();

// Crear aplicación Express
const app = express();

const PORT = Number(process.env.PORT) || 3000;

// Permitir recibir JSON
app.use(express.json({ limit: "32kb" }));

// Ruta principal
app.get("/", (req, res) => {
    res.status(200).json({
        proyecto: "MotoAssist AI",
        mensaje: "Bienvenido al sistema de gestión de motocicletas",
        estado: "Servidor funcionando correctamente"
    });
});

// Estado de la API
app.get("/api/estado", (req, res) => {
    res.status(200).json({
        estado: "Activo",
        servicio: "MotoAssist AI API",
        version: "1.0.0"
    });
});

// Registrar rutas
app.use("/api/motocicletas", motocicletaRoutes);
app.use("/api/reservas", reservaRoutes);
app.use("/api/gemini", geminiRoutes);
app.use("/api/groq", groqRoutes);
app.use("/api/comparar", comparacionRoutes);
app.use("/api/historial", historialDiagnosticosRoutes);
app.use("/api/mantenimientos", mantenimientoRoutes);
app.use("/api/google-sheets", googleSheetsRoutes);

// Crear los almacenes vacíos si una instalación nueva aún no tiene datos.
async function iniciarServidor() {
    const rutaDatos = fileURLToPath(new URL("./src/data/", import.meta.url));
    await fs.mkdir(rutaDatos, { recursive: true });
    for (const archivo of ["motocicletas.json", "reservas.json", "historialDiagnosticos.json", "mantenimientos.json"]) {
        try {
            await fs.writeFile(path.join(rutaDatos, archivo), "[]\n", { encoding: "utf8", flag: "wx" });
        } catch (error) {
            if (error.code !== "EEXIST") throw error;
        }
    }

    const servidor = app.listen(PORT, "127.0.0.1", () => {
        console.log("--------------------------------");
        console.log("       MOTOASSIST AI");
        console.log("--------------------------------");
        console.log(`Servidor: http://127.0.0.1:${PORT}`);
        console.log("Estado: Funcionando correctamente");
        console.log("Puerto abierto y escuchando");
        console.log("--------------------------------");
    });

    servidor.on("error", (error) => {
        console.error("Error al iniciar el servidor:", error);
        process.exitCode = 1;
    });
}

iniciarServidor().catch((error) => {
    console.error("Error al preparar el almacenamiento local.", error);
    process.exitCode = 1;
});
