import {
    generarOrientacionPublica
} from "./orientacionPublicaService.js";

// Comparar los sistemas mecanicos controlados
export function generarComparacionPublica(gemini, groq) {

    const orientacionGemini =
        generarOrientacionPublica(gemini);

    const orientacionGroq =
        generarOrientacionPublica(groq);

    const ambosDisponibles =
        orientacionGemini.disponible &&
        orientacionGroq.disponible;

    const sistemasGemini =
        orientacionGemini.sistemasPosibles;

    const sistemasGroq =
        orientacionGroq.sistemasPosibles;

    let coincidencias = [];
    let soloGemini = [];
    let soloGroq = [];

    // Comparar cuando ambos proveedores estan disponibles
    if (ambosDisponibles) {

        coincidencias = sistemasGemini.filter(
            sistema => sistemasGroq.some(
                otro => otro.categoria === sistema.categoria
            )
        );

        soloGemini = sistemasGemini.filter(
            sistema => !sistemasGroq.some(
                otro => otro.categoria === sistema.categoria
            )
        );

        soloGroq = sistemasGroq.filter(
            sistema => !sistemasGemini.some(
                otro => otro.categoria === sistema.categoria
            )
        );

    }

    // Unificar sistemas sin repetir categorias
    const sistemasUnificados = new Map();

    for (const sistema of [
        ...sistemasGemini,
        ...sistemasGroq
    ]) {

        sistemasUnificados.set(
            sistema.categoria,
            sistema
        );

    }

    // Identificar proveedores disponibles
    const proveedoresUtilizados = [];

    if (orientacionGemini.disponible) {
        proveedoresUtilizados.push("Gemini");
    }

    if (orientacionGroq.disponible) {
        proveedoresUtilizados.push("Groq");
    }

    return {

        disponible: proveedoresUtilizados.length > 0,

        analisisParcial:
            proveedoresUtilizados.length === 1,

        proveedoresUtilizados,

        orientacion: {
            gemini: orientacionGemini,
            groq: orientacionGroq
        },

        sistemasPosibles: [
            ...sistemasUnificados.values()
        ],

        coincidenciasMecanicas: {

            disponible: ambosDisponibles,

            cantidad: coincidencias.length,

            coincidencias,

            mensaje: ambosDisponibles
                ? "Comparación de sistemas mecánicos mencionados."
                : "Se necesitan dos análisis válidos."

        },

        diferenciasMecanicas: {

            disponible: ambosDisponibles,

            cantidad: soloGemini.length + soloGroq.length,

            soloGemini,

            soloGroq,

            mensaje: ambosDisponibles
                ? "Diferencias entre los sistemas mencionados."
                : "No existe información suficiente para comparar."

        },

        contenidoVerificado: false,

        diagnosticoConfirmado: false,

        mensaje:
            "Las coincidencias entre inteligencias artificiales no confirman una avería mecánica."

    };
}