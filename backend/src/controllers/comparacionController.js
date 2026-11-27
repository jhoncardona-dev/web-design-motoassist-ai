import {
    compararAnalisis
} from "../services/comparacionService.js";

import {
    guardarDiagnostico
} from "../services/historialDiagnosticosService.js";

// Comparar los resultados de Gemini y Groq
export async function compararMotocicletas(req, res) {

    try {

        const {
            marca,
            modelo,
            anio,
            kilometraje,
            sintomas
        } = req.body ?? {};

        // Validar campos obligatorios
        if (!marca || !modelo || !sintomas) {

            return res.status(400).json({
                error: "Datos incompletos",
                mensaje: "La marca, el modelo y los síntomas son obligatorios."
            });

        }

        // Validar tipos de datos
        if (
            typeof marca !== "string" ||
            typeof modelo !== "string" ||
            typeof sintomas !== "string"
        ) {

            return res.status(400).json({
                error: "Datos inválidos",
                mensaje: "La marca, el modelo y los síntomas deben ser texto."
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
                error: "Datos inválidos",
                mensaje: "Verifica los campos y limita los síntomas a 2000 caracteres."
            });

        }

        // Validar año
        if (
            anio !== undefined &&
            (
                !Number.isInteger(anio) ||
                anio < 1900 ||
                anio > new Date().getFullYear() + 1
            )
        ) {

            return res.status(400).json({
                error: "Año inválido",
                mensaje: "El año de fabricación no es válido."
            });

        }

        // Validar kilometraje
        if (
            kilometraje !== undefined &&
            (
                !Number.isFinite(kilometraje) ||
                kilometraje < 0
            )
        ) {

            return res.status(400).json({
                error: "Kilometraje inválido",
                mensaje: "El kilometraje debe ser un número igual o mayor que cero."
            });

        }

        console.log(
            "Iniciando comparación entre Gemini y Groq..."
        );

        // Preparar los datos
        const datos = {
            marca: marca.trim(),
            modelo: modelo.trim(),
            anio,
            kilometraje,
            sintomas: sintomas.trim()
        };

        // Ejecutar comparación
        const resultado = await compararAnalisis(datos);

        // Comprobar disponibilidad de proveedores
        const geminiCorrecto =
            resultado.comparacion.gemini.estado === "correcto";

        const groqCorrecto =
            resultado.comparacion.groq.estado === "correcto";

        const proveedoresFuncionando = {
            gemini: geminiCorrecto,
            groq: groqCorrecto
        };

        // Preparar informacion del historial
        let historial = {

            guardado: false,

            id: null,

            fecha: null,

            mensaje: "No se obtuvo un análisis ni una alerta crítica para almacenar."

        };

        // Guardar analisis o alertas preventivas
        if (
            geminiCorrecto ||
            groqCorrecto ||
            resultado.informeSeguridad.riesgoCriticoDetectado
        ) {

            try {

                const registro = guardarDiagnostico(
                    datos,
                    resultado,
                    "comparacion"
                );

                historial = {

                    guardado: true,

                    id: registro.id,

                    fecha: registro.fecha,

                    mensaje: "Análisis guardado correctamente en el historial."

                };

                console.log(
                    `Análisis guardado en el historial: ${registro.id}`
                );

            } catch (errorHistorial) {

                console.error(
                    "No fue posible guardar el análisis en el historial."
                );

                historial = {

                    guardado: false,

                    id: null,

                    fecha: null,

                    mensaje: "El informe fue generado, pero no pudo guardarse en el historial."

                };

            }

        }

        // Controlar fallo de ambos proveedores
        if (!geminiCorrecto && !groqCorrecto) {

            const riesgoCritico =
                resultado.informeSeguridad.riesgoCriticoDetectado;

            console.log(
                "Ambos proveedores de IA no están disponibles."
            );

            return res.status(503).json({

                error: "Proveedores no disponibles",

                mensaje: riesgoCritico

                    ? "Los proveedores de IA no están disponibles, pero el sistema detectó una posible situación de peligro."

                    : "No fue posible obtener el análisis de Gemini ni de Groq.",

                proveedoresFuncionando,

                ...resultado,

                historial,

                diagnosticoConfirmado: false

            });

        }

        // Identificar análisis parcial
        const analisisParcial =
            !geminiCorrecto || !groqCorrecto;

        return res.status(200).json({

            mensaje: analisisParcial

                ? "Análisis parcial realizado correctamente."

                : "Comparación realizada correctamente.",

            proveedoresFuncionando,

            analisisParcial,

            ...resultado,

            historial,

            diagnosticoConfirmado: false

        });

    } catch (error) {

        console.error(
            "Error interno en la comparación."
        );

        return res.status(500).json({

            error: "Error interno",

            mensaje: "No fue posible realizar la comparación de análisis."

        });

    }
}