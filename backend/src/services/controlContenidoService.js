import { normalizarTexto } from "./coincidenciasService.js";
import { validarAnalisis } from "../utils/validarAnalisis.js";

// Patrones de contenido sospechoso
const REGLAS = [

    {
        codigo: "MEC001",
        tipo: "incoherencia",
        gravedad: "media",

        patrones: [
            /acelerar.{0,80}motor apagado/,
            /acelerar.{0,80}motor detenido/
        ],

        motivo:
            "Una aceleración con el motor apagado no permite reproducir un ruido producido por el motor en funcionamiento."
    },

    {
        codigo: "MEC002",
        tipo: "terminologia",
        gravedad: "media",

        patrones: [
            /\bvalvatura\b/,
            /\bvalvata\b/,
            /\bcarriles de valvulas\b/,
            /\brieles de valvulas\b/,
            /\bpistones de valvula\b/,
            /\bcadena de valvulas\b/
        ],

        motivo:
            "Se detectó terminología mecánica imprecisa que requiere verificación."
    },

    {
        codigo: "MEC003",
        tipo: "seguridad",
        gravedad: "alta",

        patrones: [
            /\bdesmontar el motor\b/,
            /\bdesmontar la culata\b/,
            /\babrir el motor\b/,
            /\bretirar la culata\b/,
            /\bajustar las valvulas\b/,
            /\bajustar la cadena de distribucion\b/
        ],

        campos: ["revisionesUsuario"],

        motivo:
            "Se menciona una intervención interna que debe ser evaluada por personal especializado."
    },

    {
        codigo: "MEC004",
        tipo: "seguridad",
        gravedad: "alta",

        patrones: [
            /\bacelerar a fondo\b/,
            /\bacelerar al maximo\b/,
            /\bconducir a alta velocidad\b/,
            /\bprobar a altas revoluciones\b/
        ],

        campos: ["revisionesUsuario"],

        motivo:
            "Se menciona una prueba que podría resultar peligrosa si existe una falla mecánica."
    }

];

// Obtener los textos que serán evaluados
function obtenerTextos(analisis) {

    const textos = [
        {
            campo: "resumen",
            contenido: analisis.resumen
        },
        {
            campo: "justificacionRiesgo",
            contenido: analisis.justificacionRiesgo
        },
        {
            campo: "conclusion",
            contenido: analisis.conclusion
        }
    ];

    // Evaluar las posibles causas
    for (const causa of analisis.posiblesCausas) {

        textos.push({
            campo: "posiblesCausas.nombre",
            contenido: causa.nombre
        });

        textos.push({
            campo: "posiblesCausas.explicacion",
            contenido: causa.explicacion
        });

    }

    // Evaluar listas de contenido
    const campos = [
        "revisionesUsuario",
        "revisionesMecanico",
        "advertenciasSeguridad",
        "preguntasAdicionales"
    ];

    for (const campo of campos) {

        for (const contenido of analisis[campo]) {

            textos.push({
                campo,
                contenido
            });

        }
    }

    return textos;
}

// Detectar contenido que requiere revisión
export function detectarContenidoSospechoso(analisis) {

    const validacion = validarAnalisis(analisis);

    if (!validacion.valido) {

        return {
            evaluado: false,
            requiereRevision: true,
            cantidadAlertas: 0,
            alertas: [],
            mensaje: "No se puede evaluar un análisis inválido."
        };

    }

    const textos = obtenerTextos(analisis);

    const alertas = [];

    for (const elemento of textos) {

        const texto = normalizarTexto(
            elemento.contenido
        );

        for (const regla of REGLAS) {

            // Comprobar si la regla aplica al campo
            if (
                regla.campos &&
                !regla.campos.includes(elemento.campo)
            ) {
                continue;
            }

            // Detectar patrones sospechosos
            const coincidencia = regla.patrones.some(
                patron => patron.test(texto)
            );

            if (coincidencia) {

                alertas.push({
                    codigo: regla.codigo,
                    tipo: regla.tipo,
                    gravedad: regla.gravedad,
                    campo: elemento.campo,
                    contenido: elemento.contenido,
                    motivo: regla.motivo
                });

            }

        }
    }

    return {

        evaluado: true,

        requiereRevision: alertas.length > 0,

        cantidadAlertas: alertas.length,

        alertas,

        mensaje: alertas.length > 0
            ? "Se detectó contenido que requiere revisión."
            : "No se detectaron alertas con las reglas actuales."

    };
}