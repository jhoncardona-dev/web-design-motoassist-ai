import {
    filtrarHistorial,
    obtenerDiagnosticoPorId,
    eliminarDiagnostico
} from "../services/historialDiagnosticosService.js";

// Consultar y filtrar historial
export function consultarHistorial(req, res) {

    try {

        const {
            marca,
            modelo,
            nivelRiesgo,
            tipo
        } = req.query;

        // Validar tipos de filtros
        const filtros = {
            marca,
            modelo,
            nivelRiesgo,
            tipo
        };

        for (const valor of Object.values(filtros)) {

            if (
                valor !== undefined &&
                typeof valor !== "string"
            ) {

                return res.status(400).json({
                    error: "Filtros inválidos",
                    mensaje: "Los filtros deben ser texto."
                });

            }

        }

        // Validar nivel de riesgo
        const nivelesPermitidos = [
            "bajo",
            "medio",
            "alto",
            "indeterminado"
        ];

        if (
            nivelRiesgo !== undefined &&
            !nivelesPermitidos.includes(nivelRiesgo)
        ) {

            return res.status(400).json({
                error: "Nivel de riesgo inválido"
            });

        }

        // Validar tipo de analisis
        const tiposPermitidos = [
            "comparacion",
            "gemini",
            "groq"
        ];

        if (
            tipo !== undefined &&
            !tiposPermitidos.includes(tipo)
        ) {

            return res.status(400).json({
                error: "Tipo de análisis inválido"
            });

        }

        const historial = filtrarHistorial(filtros);

        return res.status(200).json({

            mensaje: "Historial consultado correctamente",

            cantidad: historial.length,

            historial

        });

    } catch (error) {

        console.error("Error al consultar el historial.");

        return res.status(500).json({

            error: "Error interno",

            mensaje: "No fue posible consultar el historial."

        });

    }
}

// Consultar un diagnostico por ID
export function consultarDiagnostico(req, res) {

    try {

        const { id } = req.params;

        const diagnostico = obtenerDiagnosticoPorId(id);

        if (!diagnostico) {

            return res.status(404).json({

                error: "Registro no encontrado",

                mensaje: "El análisis solicitado no existe."

            });

        }

        return res.status(200).json({

            mensaje: "Análisis encontrado correctamente",

            diagnostico

        });

    } catch (error) {

        console.error("Error al consultar el análisis.");

        return res.status(500).json({

            error: "Error interno",

            mensaje: "No fue posible consultar el análisis."

        });

    }
}

// Eliminar un diagnostico por ID
export function borrarDiagnostico(req, res) {

    try {

        const { id } = req.params;

        const eliminado = eliminarDiagnostico(id);

        if (!eliminado) {

            return res.status(404).json({

                error: "Registro no encontrado",

                mensaje: "El análisis solicitado no existe."

            });

        }

        return res.status(200).json({

            mensaje: "Análisis eliminado correctamente",

            id

        });

    } catch (error) {

        console.error("Error al eliminar el análisis.");

        return res.status(500).json({

            error: "Error interno",

            mensaje: "No fue posible eliminar el análisis."

        });

    }
}