import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

async function listarModelos() {

    try {

        if (!process.env.GEMINI_API_KEY) {
            throw new Error("La clave de Gemini no está configurada.");
        }

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

        console.log("--------------------------------");
        console.log("MODELOS DISPONIBLES DE GEMINI");
        console.log("--------------------------------");

        const modelos = await ai.models.list();

        for await (const modelo of modelos) {
            console.log(modelo.name);
        }

        console.log("--------------------------------");
        console.log("Consulta finalizada correctamente.");

    } catch (error) {

        console.error(
            "Error al consultar los modelos:",
            error?.message || "Error desconocido"
        );

    }
}

listarModelos();