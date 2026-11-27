import {
    clasificarCausa,
    normalizarTexto
} from "./coincidenciasService.js";

// Obtener las categorías de todas las causas
function obtenerCategorias(causas) {

    return new Set(
        causas.flatMap(causa => clasificarCausa(causa))
    );

}

// Identificar causas sin coincidencias detectadas
function obtenerCausasExclusivas(causas, otrasCausas) {

    const otrasCategorias = obtenerCategorias(otrasCausas);

    const otrosNombres = new Set(
        otrasCausas.map(causa =>
            normalizarTexto(causa.nombre)
        )
    );

    return causas.filter(causa => {

        const nombre = normalizarTexto(causa.nombre);

        // Comprobar coincidencia exacta del nombre
        if (otrosNombres.has(nombre)) {
            return false;
        }

        const categorias = clasificarCausa(causa);

        // Comprobar coincidencia temática
        const tieneCoincidencia = categorias.some(
            categoria => otrasCategorias.has(categoria)
        );

        return !tieneCoincidencia;

    }).map(causa => ({

        nombre: causa.nombre,
        explicacion: causa.explicacion,
        categorias: clasificarCausa(causa)

    }));

}

// Detectar diferencias entre ambos proveedores
export function detectarDiferencias(gemini, groq) {

    if (
        gemini?.estado !== "correcto" ||
        groq?.estado !== "correcto"
    ) {

        return {
            disponible: false,
            soloGemini: [],
            soloGroq: [],
            cantidad: 0,
            diferenciaRiesgo: null,

            mensaje:
                "Se necesitan dos analisis validos."
        };

    }

    const analisisGemini = gemini.analisis;
    const analisisGroq = groq.analisis;

    // Identificar causas exclusivas
    const soloGemini = obtenerCausasExclusivas(
        analisisGemini.posiblesCausas,
        analisisGroq.posiblesCausas
    );

    const soloGroq = obtenerCausasExclusivas(
        analisisGroq.posiblesCausas,
        analisisGemini.posiblesCausas
    );

    // Comparar niveles de riesgo
    const riesgoGemini = analisisGemini.nivelRiesgo;

    const riesgoGroq = analisisGroq.nivelRiesgo;

    const diferenciaRiesgo = {
        existeDiferencia: riesgoGemini !== riesgoGroq,
        gemini: riesgoGemini,
        groq: riesgoGroq
    };

    const cantidad = soloGemini.length + soloGroq.length;

    return {
        disponible: true,

        soloGemini,

        soloGroq,

        cantidad,

        diferenciaRiesgo,

        mensaje:
            cantidad > 0 || diferenciaRiesgo.existeDiferencia
                ? "Se encontraron diferencias entre los analisis."
                : "No se encontraron diferencias con los criterios actuales."
    };
}