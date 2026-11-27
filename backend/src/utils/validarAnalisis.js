// Verificar si un valor es un texto válido
function esTexto(valor) {
    return typeof valor === "string" && valor.trim().length > 0;
}

// Verificar una lista de textos
function esListaDeTextos(valor, minimo, maximo) {

    return (
        Array.isArray(valor) &&
        valor.length >= minimo &&
        valor.length <= maximo &&
        valor.every(esTexto)
    );
}

// Validar la estructura del análisis mecánico
export function validarAnalisis(analisis) {

    const errores = [];

    // Verificar que sea un objeto
    if (
        !analisis ||
        typeof analisis !== "object" ||
        Array.isArray(analisis)
    ) {
        return {
            valido: false,
            errores: ["El análisis debe ser un objeto JSON."]
        };
    }

    // Validar resumen
    if (!esTexto(analisis.resumen)) {
        errores.push("El resumen es obligatorio.");
    }

    // Validar posibles causas
    if (
        !Array.isArray(analisis.posiblesCausas) ||
        analisis.posiblesCausas.length > 4
    ) {
        errores.push(
            "Las posibles causas deben ser una lista de máximo cuatro elementos."
        );

    } else {

        analisis.posiblesCausas.forEach((causa, indice) => {

            if (
                !causa ||
                !esTexto(causa.nombre) ||
                !esTexto(causa.explicacion)
            ) {
                errores.push(
                    `La causa ${indice + 1} no es válida.`
                );
            }

        });
    }

    // Validar recomendaciones
    if (
        !esListaDeTextos(
            analisis.revisionesUsuario, 0, 5
        )
    ) {
        errores.push(
            "Las revisiones del usuario no son válidas."
        );
    }

    if (
        !esListaDeTextos(
            analisis.revisionesMecanico, 1, 5
        )
    ) {
        errores.push(
            "Las revisiones del mecánico no son válidas."
        );
    }

    // Validar nivel de riesgo
    const nivelesPermitidos = [
        "bajo",
        "medio",
        "alto",
        "indeterminado"
    ];

    if (
        !nivelesPermitidos.includes(
            analisis.nivelRiesgo
        )
    ) {
        errores.push("El nivel de riesgo no es válido.");
    }

    // Validar justificación del riesgo
    if (!esTexto(analisis.justificacionRiesgo)) {
        errores.push(
            "La justificación del riesgo es obligatoria."
        );
    }

    // Validar advertencias de seguridad
    if (
        !esListaDeTextos(
            analisis.advertenciasSeguridad, 1, 5
        )
    ) {
        errores.push(
            "Las advertencias de seguridad son obligatorias."
        );
    }

    // Validar preguntas adicionales
    if (
        !esListaDeTextos(
            analisis.preguntasAdicionales, 0, 3
        )
    ) {
        errores.push(
            "Se permiten máximo tres preguntas adicionales."
        );
    }

    // Validar conclusión
    if (!esTexto(analisis.conclusion)) {
        errores.push("La conclusión es obligatoria.");
    }

    // Devolver resultado de la validación
    return {
        valido: errores.length === 0,
        errores
    };
}