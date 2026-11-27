import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

// Ruta del archivo de almacenamiento
const RUTA_HISTORIAL = fileURLToPath(
    new URL(
        "../data/historialDiagnosticos.json",
        import.meta.url
    )
);

// Leer historial
function leerHistorial() {

    const contenido = fs.readFileSync(
        RUTA_HISTORIAL,
        "utf8"
    );

    const historial = JSON.parse(contenido);

    if (!Array.isArray(historial)) {
        throw new Error("El historial tiene un formato inválido.");
    }

    return historial;
}

// Guardar historial
function escribirHistorial(historial) {

    const rutaTemporal = `${RUTA_HISTORIAL}.tmp`;

    fs.writeFileSync(
        rutaTemporal,
        JSON.stringify(historial, null, 4),
        "utf8"
    );

    fs.renameSync(
        rutaTemporal,
        RUTA_HISTORIAL
    );
}

// Guardar un nuevo analisis
export function guardarDiagnostico(
    datos,
    resultado,
    tipo = "comparacion"
) {

    const historial = leerHistorial();

    const seguridad = resultado.informeSeguridad;

    if (!seguridad) {
        throw new Error("El análisis no contiene un informe de seguridad.");
    }

    const registro = {

        id: randomUUID(),

        fecha: new Date().toISOString(),

        tipo,

        motocicleta: {

            marca: datos.marca,

            modelo: datos.modelo,

            anio: datos.anio ?? null,

            kilometraje: datos.kilometraje ?? null

        },

        sintomas: datos.sintomas,

        nivelRiesgo: seguridad.nivelRiesgo,

        riesgoCritico:
            seguridad.riesgoCriticoDetectado ?? false,

        alertasPreventivas:
            seguridad.evaluacionPreventiva?.alertas ?? [],

        proveedoresDisponibles:
            seguridad.cantidadProveedores,

        sistemasPosibles:
            resultado.comparacionPublica?.sistemasPosibles
            ?? resultado.orientacionPublica?.sistemasPosibles
            ?? [],

        recomendacion: seguridad.recomendacion,

        requiereRevisionProfesional: true,

        diagnosticoConfirmado: false,

        resultado

    };

    // Agregar el registro al inicio
    historial.unshift(registro);

    escribirHistorial(historial);

    return registro;
}

// Obtener todos los diagnosticos
export function obtenerHistorial() {

    return leerHistorial();

}

// Buscar diagnostico por ID
export function obtenerDiagnosticoPorId(id) {

    const historial = leerHistorial();

    return historial.find(
        registro => registro.id === id
    ) ?? null;

}

// Filtrar diagnosticos
export function filtrarHistorial(filtros = {}) {

    let historial = leerHistorial();

    if (filtros.marca) {

        historial = historial.filter(
            registro =>
                registro.motocicleta.marca.toLowerCase() ===
                filtros.marca.trim().toLowerCase()
        );

    }

    if (filtros.modelo) {

        historial = historial.filter(
            registro =>
                registro.motocicleta.modelo.toLowerCase() ===
                filtros.modelo.trim().toLowerCase()
        );

    }

    if (filtros.nivelRiesgo) {

        historial = historial.filter(
            registro =>
                registro.nivelRiesgo === filtros.nivelRiesgo
        );

    }

    if (filtros.tipo) {

        historial = historial.filter(
            registro =>
                registro.tipo === filtros.tipo
        );

    }

    return historial;
}

// Eliminar diagnostico por ID
export function eliminarDiagnostico(id) {

    const historial = leerHistorial();

    const indice = historial.findIndex(
        registro => registro.id === id
    );

    if (indice === -1) {
        return false;
    }

    historial.splice(indice, 1);

    escribirHistorial(historial);

    return true;
}