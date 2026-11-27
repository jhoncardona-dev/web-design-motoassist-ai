import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const MODELOS = [
    "gemini-3.8-flash",
    "gemini-3.7-flash",
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite",
    "gemini-2.5-flash"
];

async function probarModelos() {

    if (!process.env.GEMINI_API_KEY) {
        console.error("La clave de Gemini no está configurada.");
        return;
    }

    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    });

    const resultados = [];

    console.log("--------------------------------");
    console.log("PRUEBA DE MODELOS GEMINI");
    console.log("--------------------------------");

    for (const modelo of MODELOS) {

        const inicio = Date.now();

        console.log(`\nProbando: ${modelo}`);

        try {

            const respuesta = await ai.models.generateContent({
                model: modelo,

                contents: `
                    Devuelve únicamente este objeto JSON:
                    {"estado":"funcionando"}
                `,

                config: {
                    responseMimeType: "application/json",
                    abortSignal: AbortSignal.timeout(15000)
                }
            });

            const tiempo = Date.now() - inicio;

            const motivo = respuesta.candidates?.[0]?.finishReason;

            if (motivo !== "STOP") {
                throw new Error(`Finalización inesperada: ${motivo}`);
            }

            const contenido = JSON.parse(respuesta.text);

            if (contenido.estado !== "funcionando") {
                throw new Error("Respuesta JSON inesperada.");
            }

            console.log(`Correcto: ${tiempo} ms`);

            resultados.push({
                modelo,
                estado: "Disponible",
                tiempo: `${tiempo} ms`
            });

        } catch (error) {

            const tiempo = Date.now() - inicio;

            console.log(`Error: ${error?.message || "Error desconocido"}`);

            resultados.push({
                modelo,
                estado: "Error",
                tiempo: `${tiempo} ms`
            });

        }
    }

    console.log("\n--------------------------------");
    console.log("RESULTADOS FINALES");
    console.log("--------------------------------");

    console.table(resultados);
}

probarModelos();