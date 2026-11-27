import {
    detectarContenidoSospechoso
} from "./controlContenidoService.js";

import {
    validarAnalisis
} from "../utils/validarAnalisis.js";

// Proteger las recomendaciones destinadas al usuario
export function protegerRecomendaciones(resultado) {

    // Comprobar disponibilidad del proveedor
    if (
        resultado?.estado !== "correcto" ||
        !validarAnalisis(resultado.analisis).valido
    ) {

        return {
            disponible: false,
            cantidadRestringidas: 0,
            recomendacionesUsuario: [],
            contenidoVerificado: false,
            requiereRevisionProfesional: true
        };

    }

    const analisis = resultado.analisis;

    // Evaluar el contenido original
    const control = detectarContenidoSospechoso(
        analisis
    );

    // Identificar alertas en recomendaciones al usuario
    const alertasUsuario = control.alertas.filter(
        alerta => alerta.campo === "revisionesUsuario"
    );

    // Contar recomendaciones originales restringidas
    const cantidadRestringidas =
        analisis.revisionesUsuario.length;

    return {

        disponible: true,

        cantidadRestringidas,

        cantidadAlertasUsuario: alertasUsuario.length,

        requiereRevisionContenido:
            control.requiereRevision,

        recomendacionesUsuario: [
            "Mantener la motocicleta apagada hasta recibir una valoración profesional.",

            "Observar si existen fugas o daños externos visibles, sin desmontar componentes ni tocar superficies calientes.",

            "Registrar cuándo comenzó el problema y los síntomas observados anteriormente, sin intentar reproducirlos.",

            "Consultar el manual del fabricante y solicitar una inspección profesional."
        ],

        contenidoVerificado: false,

        requiereRevisionProfesional: true
    };
}

// Generar un informe general de protección
export function generarInformeProteccion(gemini, groq) {

    const proteccionGemini =
        protegerRecomendaciones(gemini);

    const proteccionGroq =
        protegerRecomendaciones(groq);

    return {

        gemini: proteccionGemini,

        groq: proteccionGroq,

        cantidadRestringidas:
            proteccionGemini.cantidadRestringidas +
            proteccionGroq.cantidadRestringidas,

        proteccionActiva: true,

        permitePruebasDeConduccion: false,

        permiteDesmontajeInterno: false,

        contenidoVerificado: false,

        mensaje:
            "Las recomendaciones originales de las IA requieren revisión técnica antes de ser utilizadas como instrucciones."
    };
}