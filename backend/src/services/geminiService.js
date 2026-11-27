import { GoogleGenAI } from "@google/genai";
import { setTimeout as esperar } from "node:timers/promises";
import { generarPromptMecanico } from "./promptService.js";
import { validarAnalisis } from "../utils/validarAnalisis.js";

// Analizar síntomas con Gemini
export async function analizarSintomas(datos, signal) {

    // Verificar la clave API
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("La clave de Gemini no está configurada.");
    }

    // Crear conexión con Gemini
    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    });

    // Obtener las instrucciones compartidas
    const instrucciones = generarPromptMecanico(datos);

    // Realizar hasta tres intentos
    for (let intento = 1; intento <= 3; intento++) {

        try {

            // Verificar cancelación
            signal?.throwIfAborted();

            console.log(`Intento de conexión con Gemini: ${intento}`);

            const respuesta = await ai.models.generateContent({
                model: "gemini-3.1-flash-lite",
                contents: instrucciones,

                config: {
                    abortSignal: signal,

                    // Solicitar una respuesta JSON
                    responseMimeType: "application/json"
                }
            });

            // Obtener la primera respuesta generada
            const candidato = respuesta.candidates?.[0];

            if (!candidato) {
                throw new Error(
                    "Gemini no devolvió una respuesta disponible."
                );
            }

            // Verificar motivo de finalización
            const motivo = candidato.finishReason;

            console.log(
                "Motivo de finalización de Gemini:",
                motivo
            );

            if (motivo === "MAX_TOKENS") {
                throw new Error(
                    "Gemini generó un análisis incompleto por alcanzar el límite de tokens."
                );
            }

            if (motivo === "SAFETY") {
                throw new Error(
                    "La respuesta de Gemini fue bloqueada por seguridad."
                );
            }

            if (motivo !== "STOP") {
                throw new Error(
                    `Gemini finalizó de forma inesperada: ${motivo}`
                );
            }

            // Obtener el contenido generado
            const contenido = respuesta.text;

            if (
                typeof contenido !== "string" ||
                !contenido.trim()
            ) {
                throw new Error(
                    "Gemini no devolvió un análisis válido."
                );
            }

            // Convertir el JSON en un objeto
            let analisis;

            try {

                analisis = JSON.parse(contenido);

            } catch {

                throw new Error(
                    "Gemini devolvió un JSON inválido."
                );

            }

            // Validar la estructura del análisis
            const validacion = validarAnalisis(analisis);

            if (!validacion.valido) {

                console.error(
                    "Errores de validación de Gemini:",
                    validacion.errores
                );

                throw new Error(
                    "El análisis de Gemini no cumple la estructura requerida."
                );
            }

            console.log(
                "Gemini generó un análisis JSON válido."
            );

            // Devolver el objeto validado
            return analisis;

        } catch (error) {

            // Detener los intentos si hubo cancelación
            if (signal?.aborted) {

                console.log("Solicitud de Gemini cancelada.");

                throw new Error(
                    "La solicitud de Gemini fue cancelada."
                );
            }

            const erroresTemporales = [
                429, 500, 502, 503, 504
            ];

            if (
                !erroresTemporales.includes(error?.status) ||
                intento === 3
            ) {
                throw error;
            }

            const tiempoEspera = intento * 2000;

            console.log(
                `Gemini no está disponible. Nuevo intento en ${tiempoEspera / 1000} segundos.`
            );

            await esperar(
                tiempoEspera,
                undefined,
                { signal }
            );
        }
    }
}