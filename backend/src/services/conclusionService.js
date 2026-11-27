import { normalizarTexto } from "./coincidenciasService.js";
import { validarAnalisis } from "../utils/validarAnalisis.js";

// Obtener proveedores con análisis válidos
function obtenerProveedoresValidos(gemini, groq) {

    return [
        { nombre: "Gemini", resultado: gemini },
        { nombre: "Groq", resultado: groq }
    ].filter(proveedor =>

        proveedor.resultado?.estado === "correcto" &&
        validarAnalisis(proveedor.resultado.analisis).valido

    );
}

// Eliminar preguntas repetidas
function unificarPreguntas(preguntas) {

    const registradas = new Set();

    const resultado = [];

    for (const pregunta of preguntas) {

        const texto = normalizarTexto(pregunta);

        if (texto && !registradas.has(texto)) {

            registradas.add(texto);

            resultado.push(pregunta.trim());

        }
    }

    return resultado;
}

// Generar la conclusión combinada
export function generarConclusionCombinada(
    gemini,
    groq,
    coincidencias,
    diferencias,
    seguridad
) {

    const proveedores = obtenerProveedoresValidos(
        gemini,
        groq
    );

    const cantidadProveedores = proveedores.length;

    // Controlar el fallo de ambos proveedores
    if (cantidadProveedores === 0) {

        return {
            disponible: false,
            analisisParcial: false,
            proveedoresUtilizados: [],

            resumen:
                "No fue posible obtener un analisis mecanico valido.",

            sistemasCoincidentes: [],

            cantidadDiferencias: null,

            nivelRiesgo: "indeterminado",

            preguntasAdicionales: [],

            recomendacion: seguridad.recomendacion,

            conclusion:
                "No existen resultados suficientes para formular una orientacion mecanica. " +
                seguridad.recomendacion,

            diagnosticoConfirmado: false
        };
    }

    // Obtener los nombres de los proveedores
    const proveedoresUtilizados = proveedores.map(
        proveedor => proveedor.nombre
    );

    // Obtener los sistemas mecánicos coincidentes
    const sistemasCoincidentes = cantidadProveedores === 2 &&
        coincidencias.disponible
        ? coincidencias.coincidencias.map(
            coincidencia => coincidencia.nombre
        )
        : [];

    // Obtener las preguntas adicionales
    const preguntasOriginales = proveedores.flatMap(
        proveedor =>
            proveedor.resultado.analisis.preguntasAdicionales
    );

    const preguntasAdicionales = unificarPreguntas(
        preguntasOriginales
    );

    const cantidadDiferencias =
        cantidadProveedores === 2 && diferencias.disponible
            ? diferencias.cantidad
            : null;

    // Construir el resumen
    let resumen;

    if (cantidadProveedores === 2) {

        resumen =
            "Se obtuvieron dos analisis mecanicos independientes.";

    } else {

        resumen =
            `Solo fue posible obtener un analisis valido de ${proveedoresUtilizados[0]}.`;

    }

    // Construir la conclusión
    const partesConclusion = [resumen];

    if (cantidadProveedores === 2) {

        if (sistemasCoincidentes.length > 0) {

            partesConclusion.push(
                "Ambos proveedores mencionan posibles problemas relacionados con: " +
                sistemasCoincidentes.join(", ") +
                "."
            );

        } else {

            partesConclusion.push(
                "No se identificaron coincidencias tematicas con los criterios actuales."
            );

        }

        if (cantidadDiferencias > 0) {

            partesConclusion.push(
                `Se encontraron ${cantidadDiferencias} hipotesis sin coincidencia detectada entre los proveedores.`
            );

        }
    }

    if (seguridad.existeDiferenciaRiesgo) {

        partesConclusion.push(
            "Los proveedores presentan diferentes clasificaciones del nivel de riesgo."
        );

    }

    partesConclusion.push(
        "La clasificacion preventiva combinada es: " +
        seguridad.nivelRiesgo +
        "."
    );

    partesConclusion.push(seguridad.recomendacion);

    partesConclusion.push(
        "Las causas identificadas son hipotesis y no constituyen un diagnostico confirmado."
    );

    return {

        disponible: true,

        analisisParcial: cantidadProveedores === 1,

        proveedoresUtilizados,

        resumen,

        sistemasCoincidentes,

        cantidadDiferencias,

        nivelRiesgo: seguridad.nivelRiesgo,

        preguntasAdicionales,

        recomendacion: seguridad.recomendacion,

        conclusion: partesConclusion.join(" "),

        diagnosticoConfirmado: false
    };
}