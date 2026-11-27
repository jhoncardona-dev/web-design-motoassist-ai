import {
    ejecutarProveedor,
    prepararAnalisisPublico
} from "./comparacionService.js";

import {
    protegerRecomendaciones
} from "./proteccionService.js";

import {
    generarInformeSeguridad
} from "./seguridadService.js";

import {
    detectarContenidoSospechoso
} from "./controlContenidoService.js";

import {
    guardarDiagnostico
} from "./historialDiagnosticosService.js";

// Guardar analisis individual en el historial
function guardarHistorialIndividual(datos, resultado, proveedor) {

    if (
        !resultado.disponible &&
        !resultado.informeSeguridad?.riesgoCriticoDetectado
    ) {

        return {
            guardado: false,
            id: null,
            fecha: null,
            mensaje: "No se obtuvo un análisis ni una alerta crítica para almacenar."
        };

    }

    try {

        const registro = guardarDiagnostico(
            datos,
            resultado,
            proveedor.toLowerCase()
        );

        console.log(
            `Análisis de ${proveedor} guardado: ${registro.id}`
        );

        return {
            guardado: true,
            id: registro.id,
            fecha: registro.fecha,
            mensaje: "Análisis guardado correctamente en el historial."
        };

    } catch (error) {

        console.error(
            "No fue posible guardar el análisis individual."
        );

        return {
            guardado: false,
            id: null,
            fecha: null,
            mensaje: "El informe fue generado, pero no pudo guardarse en el historial."
        };

    }
}

// Generar analisis individual protegido
export async function generarAnalisisIndividual(
    proveedor,
    funcion,
    datos,
    tiempoMaximo,
    guardarHistorial = false
) {

    const resultado = await ejecutarProveedor(
        proveedor,
        funcion,
        datos,
        tiempoMaximo
    );

    const noConsultado = {
        estado: "no_consultado"
    };

    // Evaluar seguridad incluso cuando falla la IA
    const seguridad = generarInformeSeguridad(
        resultado,
        noConsultado,
        datos.sintomas
    );

    // Proteger las advertencias originales
    const informeSeguridad = {

        ...seguridad,

        advertenciasSistema:
            seguridad.advertenciasSistema.map(
                advertencia =>
                    advertencia ===
                    "No fue posible obtener una evaluación completa de ambos proveedores."
                        ? "Esta consulta utiliza un único proveedor de inteligencia artificial."
                        : advertencia
            ),

        advertenciasProveedores: [],

        advertenciasOriginalesRestringidas:
            seguridad.advertenciasProveedores.length

    };

    // Datos de la motocicleta
    const motocicleta = {
        marca: datos.marca,
        modelo: datos.modelo,
        anio: datos.anio ?? null,
        kilometraje: datos.kilometraje ?? null
    };

    // Preparar respuesta y guardar cuando corresponda
    function finalizarRespuesta(respuesta) {

        if (!guardarHistorial) {
            return respuesta;
        }

        return {

            ...respuesta,

            historial: guardarHistorialIndividual(
                datos,
                respuesta,
                proveedor
            )

        };
    }

    // Controlar proveedor no disponible
    if (resultado.estado !== "correcto") {

        return finalizarRespuesta({

            disponible: false,

            proveedor,

            motocicleta,

            tiempoRespuesta: resultado.tiempoRespuesta,

            mensaje:
                "El proveedor no está disponible temporalmente.",

            informeSeguridad,

            diagnosticoConfirmado: false

        });

    }

    // Evaluar contenido original
    const control = detectarContenidoSospechoso(
        resultado.analisis
    );

    // Proteger recomendaciones
    const proteccion = protegerRecomendaciones(
        resultado
    );

    // Preparar respuesta publica
    const resultadoPublico = prepararAnalisisPublico(
        resultado,
        proteccion,
        informeSeguridad
    );

    if (resultadoPublico.estado !== "correcto") {

        return finalizarRespuesta({

            disponible: false,

            proveedor,

            motocicleta,

            tiempoRespuesta: resultado.tiempoRespuesta,

            mensaje:
                "No fue posible preparar un análisis protegido.",

            informeSeguridad,

            diagnosticoConfirmado: false

        });

    }

    return finalizarRespuesta({

        disponible: true,

        proveedor,

        motocicleta,

        tiempoRespuesta: resultado.tiempoRespuesta,

        analisis: resultadoPublico.analisis,

        orientacionPublica:
            resultadoPublico.orientacionPublica,

        controlContenido: {

            evaluado: control.evaluado,

            requiereRevision: control.requiereRevision,

            cantidadAlertas: control.cantidadAlertas,

            alertas: control.alertas.map(alerta => ({

                codigo: alerta.codigo,

                tipo: alerta.tipo,

                gravedad: alerta.gravedad,

                campo: alerta.campo,

                motivo: alerta.motivo

            })),

            contenidoVerificado: false

        },

        informeProteccion: proteccion,

        informeSeguridad,

        recomendacionesProtegidas: true,

        contenidoVerificado: false,

        diagnosticoConfirmado: false,

        analisisIndividual: true

    });
}