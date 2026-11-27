import {
    normalizarTexto
} from "./coincidenciasService.js";

import {
    validarAnalisis
} from "../utils/validarAnalisis.js";

import {
    detectarRiesgosCriticos
} from "./riesgoCriticoService.js";

// Obtener analisis validos
function obtenerAnalisisValidos(gemini, groq) {

    return [gemini, groq].filter(resultado =>

        resultado?.estado === "correcto" &&

        validarAnalisis(resultado.analisis).valido

    );
}

// Determinar nivel de riesgo combinado
export function determinarRiesgoCombinado(niveles) {

    if (niveles.length === 0) {
        return "indeterminado";
    }

    if (niveles.includes("alto")) {
        return "alto";
    }

    if (niveles.includes("indeterminado")) {
        return "indeterminado";
    }

    if (niveles.includes("medio")) {
        return "medio";
    }

    if (niveles.every(nivel => nivel === "bajo")) {
        return "bajo";
    }

    return "indeterminado";
}

// Unificar advertencias sin duplicados
export function unificarAdvertencias(analisisValidos) {

    const advertencias = new Map();

    for (const resultado of analisisValidos) {

        const listaAdvertencias = Array.isArray(resultado)

            ? resultado

            : typeof resultado === "string"

                ? [resultado]

                : resultado?.analisis?.advertenciasSeguridad
                    ?? resultado?.advertenciasSeguridad
                    ?? [];

        for (const advertencia of listaAdvertencias) {

            if (typeof advertencia !== "string") {
                continue;
            }

            const clave = normalizarTexto(advertencia);

            if (clave && !advertencias.has(clave)) {

                advertencias.set(
                    clave,
                    advertencia.trim()
                );

            }

        }

    }

    return [...advertencias.values()];
}

// Generar recomendacion preventiva
export function generarRecomendacion(nivelRiesgo) {

    switch (nivelRiesgo) {

        case "alto":

            return "Suspenda el uso de la motocicleta y solicite una inspección profesional. Evite encender el motor hasta descartar una falla peligrosa.";

        case "medio":

            return "Evite utilizar la motocicleta hasta recibir una valoración profesional que permita descartar riesgos.";

        case "bajo":

            return "Realice una revisión preventiva. Esta clasificación no garantiza que sea seguro conducir la motocicleta.";

        default:

            return "No existe información suficiente para determinar la gravedad del problema. Evite utilizar la motocicleta hasta recibir una valoración profesional.";

    }
}

// Generar informe de seguridad
export function generarInformeSeguridad(
    gemini,
    groq,
    sintomas = ""
) {

    const analisisValidos = obtenerAnalisisValidos(
        gemini,
        groq
    );

    const cantidadProveedores =
        analisisValidos.length;

    const niveles = analisisValidos.map(
        resultado => resultado.analisis.nivelRiesgo
    );

    // Riesgo determinado por las IA
    const nivelRiesgoIA =
        determinarRiesgoCombinado(niveles);

    // Evaluacion independiente de las IA
    const riesgoPreventivo =
        detectarRiesgosCriticos(sintomas);

    // Priorizar riesgos criticos
    const nivelRiesgo = riesgoPreventivo.riesgoCritico
        ? "alto"
        : nivelRiesgoIA;

    // Identificar si las reglas elevaron el riesgo
    const riesgoElevadoPorReglas =
        riesgoPreventivo.riesgoCritico &&
        nivelRiesgoIA !== "alto";

    // Advertencias generales
    const advertenciasSistema = [

        "Este análisis es orientativo y no reemplaza una inspección mecánica profesional.",

        "No realice pruebas peligrosas ni desmonte componentes internos sin conocimientos técnicos.",

        "Las hipótesis generadas por inteligencia artificial pueden contener errores."

    ];

    if (cantidadProveedores < 2) {

        advertenciasSistema.push(
            "No fue posible obtener una evaluación completa de ambos proveedores."
        );

    }

    // Advertencias por riesgos criticos
    if (riesgoPreventivo.riesgoCritico) {

        advertenciasSistema.push(
            "El sistema detectó expresiones relacionadas con una posible situación de peligro."
        );

        advertenciasSistema.push(
            "No conduzca la motocicleta hasta recibir una inspección profesional."
        );

        advertenciasSistema.push(
            "Solicite asistencia o transporte especializado para trasladar la motocicleta."
        );

    }

    const recomendacion = riesgoPreventivo.riesgoCritico

        ? riesgoPreventivo.recomendacion +
          " No conduzca la motocicleta para llevarla al taller; solicite transporte especializado."

        : generarRecomendacion(nivelRiesgo);

    return {

        disponible:
            cantidadProveedores > 0 ||
            riesgoPreventivo.riesgoCritico,

        analisisParcial:
            cantidadProveedores === 1,

        cantidadProveedores,

        nivelRiesgo,

        nivelRiesgoIA,

        riesgoElevadoPorReglas,

        riesgoCriticoDetectado:
            riesgoPreventivo.riesgoCritico,

        evaluacionPreventiva:
            riesgoPreventivo,

        fuenteRiesgo:
            riesgoPreventivo.riesgoCritico
                ? cantidadProveedores > 0
                    ? "reglas_preventivas_e_ia"
                    : "reglas_preventivas"
                : cantidadProveedores > 0
                    ? "inteligencia_artificial"
                    : "sin_informacion_suficiente",

        existeDiferenciaRiesgo:
            cantidadProveedores === 2 &&
            niveles[0] !== niveles[1],

        recomendacion,

        advertenciasSistema,

        advertenciasProveedores:
            unificarAdvertencias(analisisValidos),

        requiereRevisionProfesional: true

    };
}