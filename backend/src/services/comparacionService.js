import { analizarSintomas } from "./geminiService.js";
import { analizarSintomasGroq } from "./groqService.js";
import { validarAnalisis } from "../utils/validarAnalisis.js";
import { evaluarProveedor } from "./evaluacionService.js";
import { generarInformeSeguridad } from "./seguridadService.js";
import { generarConclusionCombinada } from "./conclusionService.js";
import { detectarContenidoSospechoso } from "./controlContenidoService.js";
import { generarInformeProteccion } from "./proteccionService.js";
import { generarOrientacionPublica } from "./orientacionPublicaService.js";
import { generarComparacionPublica } from "./comparacionPublicaService.js";

// Tiempos maximos de espera
const TIMEOUT_GEMINI = 35000;
const TIMEOUT_GROQ = 20000;

// Ejecutar proveedor con timeout y cancelacion
export async function ejecutarProveedor(
    nombre,
    funcion,
    datos,
    limite
) {

    const inicio = Date.now();

    const controller = new AbortController();

    let temporizador;

    try {

        const timeout = new Promise((_, reject) => {

            temporizador = setTimeout(() => {

                const error = new Error(
                    `${nombre} superó el tiempo máximo de espera.`
                );

                reject(error);

                controller.abort(error);

                console.log(
                    `Tiempo agotado. Cancelando solicitud de ${nombre}.`
                );

            }, limite);

        });

        const analisis = await Promise.race([
            funcion(datos, controller.signal),
            timeout
        ]);

        const validacion = validarAnalisis(analisis);

        if (!validacion.valido) {

            console.error(
                `Errores de validación de ${nombre}:`,
                validacion.errores
            );

            throw new Error(
                `${nombre} no devolvió un análisis válido.`
            );

        }

        const tiempoRespuesta = Date.now() - inicio;

        console.log(
            `${nombre} respondió en ${tiempoRespuesta} ms`
        );

        return {
            estado: "correcto",
            tiempoRespuesta,
            analisis
        };

    } catch (error) {

        const tiempoRespuesta = Date.now() - inicio;

        console.log(
            `${nombre} finalizó con error después de ${tiempoRespuesta} ms`
        );

        return {
            estado: "error",
            tiempoRespuesta,
            mensaje: error?.message || "Error desconocido del proveedor"
        };

    } finally {

        clearTimeout(temporizador);

    }
}

// Identificar proveedor mas rapido
export function identificarMasRapido(gemini, groq) {

    if (
        gemini.estado !== "correcto" ||
        groq.estado !== "correcto"
    ) {
        return null;
    }

    if (gemini.tiempoRespuesta === groq.tiempoRespuesta) {
        return "empate";
    }

    return gemini.tiempoRespuesta < groq.tiempoRespuesta
        ? "gemini"
        : "groq";
}

// Evaluar contenido de un proveedor
function evaluarContenidoProveedor(resultado) {

    if (resultado?.estado !== "correcto") {

        return {
            evaluado: false,
            requiereRevision: true,
            cantidadAlertas: 0,
            alertas: [],
            mensaje: "El proveedor no generó un análisis válido."
        };

    }

    return detectarContenidoSospechoso(
        resultado.analisis
    );
}

// Preparar analisis publico protegido
export function prepararAnalisisPublico(
    resultado,
    proteccion,
    seguridad
) {

    if (resultado?.estado !== "correcto") {

        return {
            estado: "error",
            tiempoRespuesta: resultado?.tiempoRespuesta ?? null,
            mensaje: "El proveedor no está disponible."
        };

    }

    const orientacion = generarOrientacionPublica(
        resultado
    );

    if (
        !proteccion?.disponible ||
        !orientacion.disponible
    ) {

        return {
            estado: "error",
            tiempoRespuesta: resultado.tiempoRespuesta,
            mensaje: "No fue posible preparar un análisis protegido."
        };

    }

    return {

        estado: "correcto",

        tiempoRespuesta: resultado.tiempoRespuesta,

        analisis: {

            resumen:
                "Se evaluaron los síntomas reportados de la motocicleta.",

            posiblesCausas:
                orientacion.sistemasPosibles.map(sistema => ({
                    nombre: sistema.nombre,
                    explicacion: sistema.explicacion
                })),

            revisionesUsuario: [
                ...proteccion.recomendacionesUsuario
            ],

            revisionesMecanico: [
                "Solicitar una inspección mecánica profesional."
            ],

            nivelRiesgo: seguridad.nivelRiesgo,

            justificacionRiesgo:
                "Clasificación preventiva orientativa, pendiente de verificación profesional.",

            advertenciasSeguridad: [
                ...seguridad.advertenciasSistema
            ],

            preguntasAdicionales: [
                ...orientacion.preguntasAdicionales
            ],

            conclusion: seguridad.recomendacion

        },

        orientacionPublica: orientacion,

        recomendacionesProtegidas: true,

        contenidoVerificado: false,

        diagnosticoConfirmado: false

    };
}

// Proteger contenido de las alertas
function prepararControlPublico(control) {

    return {

        ...control,

        alertas: control.alertas.map(alerta => ({

            codigo: alerta.codigo,
            tipo: alerta.tipo,
            gravedad: alerta.gravedad,
            campo: alerta.campo,
            motivo: alerta.motivo

        }))

    };
}

// Comparar ambos proveedores
export async function compararAnalisis(datos) {

    const inicioComparacion = Date.now();

    const [resultadoGemini, resultadoGroq] = await Promise.all([

        ejecutarProveedor(
            "Gemini",
            analizarSintomas,
            datos,
            TIMEOUT_GEMINI
        ),

        ejecutarProveedor(
            "Groq",
            analizarSintomasGroq,
            datos,
            TIMEOUT_GROQ
        )

    ]);

    // Evaluar respuestas originales
    const evaluacionGemini =
        evaluarProveedor(resultadoGemini);

    const evaluacionGroq =
        evaluarProveedor(resultadoGroq);

    // Evaluar contenido
    const contenidoGemini =
        evaluarContenidoProveedor(resultadoGemini);

    const contenidoGroq =
        evaluarContenidoProveedor(resultadoGroq);

    const controlContenido = {

        gemini: prepararControlPublico(contenidoGemini),

        groq: prepararControlPublico(contenidoGroq),

        cantidadAlertas:
            contenidoGemini.cantidadAlertas +
            contenidoGroq.cantidadAlertas,

        ambosEvaluados:
            contenidoGemini.evaluado &&
            contenidoGroq.evaluado,

        requiereRevision:
            contenidoGemini.requiereRevision ||
            contenidoGroq.requiereRevision,

        contieneAlertasGraves:
            [...contenidoGemini.alertas, ...contenidoGroq.alertas]
                .some(alerta => alerta.gravedad === "alta"),

        contenidoVerificado: false
    };

    // Identificar proveedor mas rapido
    const proveedorMasRapido = identificarMasRapido(
        resultadoGemini,
        resultadoGroq
    );

    // Generar comparacion publica controlada
    const comparacionPublica = generarComparacionPublica(
        resultadoGemini,
        resultadoGroq
    );

    const coincidenciasMecanicas =
        comparacionPublica.coincidenciasMecanicas;

    const ambosDisponibles =
        comparacionPublica.proveedoresUtilizados.length === 2;

    // Conservar diferencia de riesgo
    const diferenciasMecanicas = {

        ...comparacionPublica.diferenciasMecanicas,

        diferenciaRiesgo: ambosDisponibles
            ? {
                existeDiferencia:
                    resultadoGemini.analisis.nivelRiesgo !==
                    resultadoGroq.analisis.nivelRiesgo,

                gemini: resultadoGemini.analisis.nivelRiesgo,

                groq: resultadoGroq.analisis.nivelRiesgo
            }
            : null
    };

    // Generar informe de seguridad
   const seguridadOriginal = generarInformeSeguridad(
    resultadoGemini,
    resultadoGroq,
    datos.sintomas
);

    // Generar informe de proteccion
    const informeProteccion = generarInformeProteccion(
        resultadoGemini,
        resultadoGroq
    );

    // Preparar respuestas publicas
    const geminiPublico = prepararAnalisisPublico(
        resultadoGemini,
        informeProteccion.gemini,
        seguridadOriginal
    );

    const groqPublico = prepararAnalisisPublico(
        resultadoGroq,
        informeProteccion.groq,
        seguridadOriginal
    );

    // Restringir advertencias originales
    const informeSeguridad = {

        ...seguridadOriginal,

        advertenciasProveedores: [],

        advertenciasOriginalesRestringidas:
            seguridadOriginal.advertenciasProveedores.length
    };

    // Generar conclusion interna
    const conclusionOriginal = generarConclusionCombinada(
        resultadoGemini,
        resultadoGroq,
        coincidenciasMecanicas,
        diferenciasMecanicas,
        seguridadOriginal
    );

    // Unificar preguntas controladas
    const preguntasControladas = [

        ...new Set([

            ...comparacionPublica.orientacion.gemini.preguntasAdicionales,

            ...comparacionPublica.orientacion.groq.preguntasAdicionales

        ])

    ];

    // Preparar conclusion publica
    const conclusionCombinada = {

        ...conclusionOriginal,
        

        preguntasAdicionales: preguntasControladas,

        cantidadDiferencias:
            diferenciasMecanicas.disponible
                ? diferenciasMecanicas.cantidad
                : null,

        conclusion: comparacionPublica.disponible

            ? `Se obtuvieron ${comparacionPublica.proveedoresUtilizados.length} análisis de inteligencia artificial. ` +

              `Se identificaron ${comparacionPublica.sistemasPosibles.length} posibles sistemas de revisión. ` +

              `La clasificación preventiva es: ${informeSeguridad.nivelRiesgo}. ` +

              informeSeguridad.recomendacion +

              " Los sistemas mencionados no constituyen diagnósticos confirmados."

            : "No fue posible obtener un análisis válido. " +
              informeSeguridad.recomendacion,

        diagnosticoConfirmado: false,

        contenidoVerificado: false
    };

    // Registrar resultados
    console.log(
        `Sistemas identificados: ${comparacionPublica.sistemasPosibles.length}`
    );

    console.log(
        `Coincidencias temáticas: ${coincidenciasMecanicas.cantidad}`
    );

    console.log(
        `Diferencias entre sistemas: ${diferenciasMecanicas.cantidad}`
    );

    console.log(
        `Alertas de contenido: ${controlContenido.cantidadAlertas}`
    );

    console.log(
        `Nivel de riesgo combinado: ${informeSeguridad.nivelRiesgo}`
    );

    console.log(
        `Recomendaciones restringidas: ${informeProteccion.cantidadRestringidas}`
    );

    console.log(
        "Orientación pública controlada generada."
    );

    const tiempoTotal = Date.now() - inicioComparacion;

    console.log("Comparación finalizada.");

    return {

        motocicleta: {
            marca: datos.marca,
            modelo: datos.modelo,
            anio: datos.anio ?? null,
            kilometraje: datos.kilometraje ?? null
        },

        comparacion: {
            gemini: geminiPublico,
            groq: groqPublico
        },

        evaluacion: {
            gemini: evaluacionGemini,
            groq: evaluacionGroq
        },

        estadisticas: {
            tiempoTotal,
            proveedorMasRapido,
            ambosDisponibles
        },

        coincidenciasMecanicas,

        diferenciasMecanicas,

        comparacionPublica,

        informeSeguridad,

        conclusionCombinada,

        controlContenido,

        informeProteccion

    };
}