import { analizarSintomas } from "../services/geminiService.js";

import {
    generarAnalisisIndividual
} from "../services/analisisIndividualService.js";

// Tiempo maximo de espera
const TIMEOUT_GEMINI = 35000;

// Analizar los sintomas de una motocicleta
export async function analizarMotocicleta(req, res) {

    try {

        const {
            marca,
            modelo,
            anio,
            kilometraje,
            sintomas
        } = req.body ?? {};

        // Validar campos obligatorios
        if (
            typeof marca !== "string" ||
            typeof modelo !== "string" ||
            typeof sintomas !== "string"
        ) {

            return res.status(400).json({
                error: "Datos invalidos",
                mensaje: "La marca, el modelo y los sintomas deben ser texto."
            });

        }

        // Validar contenido
        if (
            !marca.trim() ||
            !modelo.trim() ||
            !sintomas.trim() ||
            sintomas.length > 2000
        ) {

            return res.status(400).json({
                error: "Datos invalidos",
                mensaje: "Verifica los campos y limita los sintomas a 2000 caracteres."
            });

        }

        // Validar año de la motocicleta
        const anioActual = new Date().getFullYear();

        if (
            anio != null &&
            (
                !Number.isInteger(anio) ||
                anio < 1900 ||
                anio > anioActual + 1
            )
        ) {

            return res.status(400).json({
                error: "Anio invalido",
                mensaje: "El anio de la motocicleta no es valido."
            });

        }

        // Validar kilometraje
        if (
            kilometraje != null &&
            (
                !Number.isFinite(kilometraje) ||
                kilometraje < 0
            )
        ) {

            return res.status(400).json({
                error: "Kilometraje invalido",
                mensaje: "El kilometraje debe ser un numero mayor o igual a cero."
            });

        }

        // Preparar datos
        const datos = {
            marca: marca.trim(),
            modelo: modelo.trim(),
            anio,
            kilometraje,
            sintomas: sintomas.trim()
        };

        // Ejecutar analisis protegido y guardar historial
        const resultado = await generarAnalisisIndividual(
            "Gemini",
            analizarSintomas,
            datos,
            TIMEOUT_GEMINI,
            true
        );

        // Controlar errores del proveedor
        if (!resultado.disponible) {

            return res.status(503).json({
                error: "Servicio de IA no disponible",
                ...resultado
            });

        }

        // Respuesta exitosa y protegida
        return res.status(200).json({

            mensaje: "Analisis realizado correctamente con Gemini",

            modelo: "gemini-3.1-flash-lite",

            ...resultado

        });

    } catch (error) {

        console.error(
            "Error interno al analizar con Gemini."
        );

        return res.status(500).json({
            error: "Error en el analisis",
            mensaje: "No fue posible analizar los sintomas con Gemini."
        });

    }
}