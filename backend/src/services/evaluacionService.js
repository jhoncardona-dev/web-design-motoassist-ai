import { validarAnalisis } from "../utils/validarAnalisis.js";

// Evaluar las características de la respuesta de un proveedor
export function evaluarProveedor(resultado) {

    // Comprobar si el proveedor respondió
    if (!resultado || resultado.estado !== "correcto") {

        return {
            disponible: false,
            estructuraValida: false,
            tiempoRespuesta: resultado?.tiempoRespuesta ?? null,
            metricas: null
        };
    }

    const analisis = resultado.analisis;

    // Verificar la estructura del análisis
    const validacion = validarAnalisis(analisis);

    if (!validacion.valido) {

        return {
            disponible: true,
            estructuraValida: false,
            tiempoRespuesta: resultado.tiempoRespuesta ?? null,
            metricas: null,
            errores: validacion.errores
        };
    }

    // Obtener características objetivas del análisis
    return {
        disponible: true,
        estructuraValida: true,
        tiempoRespuesta: resultado.tiempoRespuesta ?? null,

        metricas: {
            cantidadCausas: analisis.posiblesCausas.length,

            cantidadRevisionesUsuario:
                analisis.revisionesUsuario.length,

            cantidadRevisionesMecanico:
                analisis.revisionesMecanico.length,

            cantidadAdvertencias:
                analisis.advertenciasSeguridad.length,

            cantidadPreguntas:
                analisis.preguntasAdicionales.length,

            nivelRiesgo: analisis.nivelRiesgo,

            incluyeConclusion:
                analisis.conclusion.trim().length > 0
        }
    };
}