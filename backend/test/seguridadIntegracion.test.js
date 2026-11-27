import test from "node:test";
import assert from "node:assert/strict";

import {
    generarInformeSeguridad
} from "../src/services/seguridadService.js";

import {
    generarAnalisisIndividual
} from "../src/services/analisisIndividualService.js";

// Simular una respuesta valida de IA
function crearResultado(nivelRiesgo = "bajo") {

    return {
        estado: "correcto",
        tiempoRespuesta: 100,

        analisis: {

            resumen: "Analisis de prueba.",

            posiblesCausas: [
                {
                    nombre: "Sistema de frenos",
                    explicacion: "Posible falla mecanica."
                }
            ],

            revisionesUsuario: [
                "Observar daños externos."
            ],

            revisionesMecanico: [
                "Realizar inspeccion profesional."
            ],

            nivelRiesgo,

            justificacionRiesgo:
                "Clasificacion de prueba.",

            advertenciasSeguridad: [
                "Solicitar una revision."
            ],

            preguntasAdicionales: [
                "¿Cuando comenzo el problema?"
            ],

            conclusion:
                "Realizar una inspeccion profesional."
        }
    };
}

const proveedorFallido = {
    estado: "error"
};

const datos = {
    marca: "Hero",
    modelo: "Hunk 125 R",
    anio: 2026,
    kilometraje: 5000,
    sintomas: "La motocicleta no frena."
};

// Prueba 1
test("Eleva riesgo bajo a alto", () => {

    const resultado = generarInformeSeguridad(
        crearResultado("bajo"),
        crearResultado("bajo"),
        datos.sintomas
    );

    assert.equal(resultado.nivelRiesgo, "alto");
    assert.equal(resultado.nivelRiesgoIA, "bajo");
    assert.equal(resultado.riesgoElevadoPorReglas, true);

});

// Prueba 2
test("Eleva riesgo medio a alto", () => {

    const resultado = generarInformeSeguridad(
        crearResultado("medio"),
        crearResultado("medio"),
        datos.sintomas
    );

    assert.equal(resultado.nivelRiesgo, "alto");
    assert.equal(resultado.riesgoElevadoPorReglas, true);

});

// Prueba 3
test("Eleva riesgo indeterminado a alto", () => {

    const resultado = generarInformeSeguridad(
        crearResultado("indeterminado"),
        crearResultado("indeterminado"),
        datos.sintomas
    );

    assert.equal(resultado.nivelRiesgo, "alto");

});

// Prueba 4
test("Conserva riesgo alto generado por IA", () => {

    const resultado = generarInformeSeguridad(
        crearResultado("alto"),
        crearResultado("medio"),
        "El motor pierde potencia."
    );

    assert.equal(resultado.nivelRiesgo, "alto");
    assert.equal(resultado.riesgoElevadoPorReglas, false);

});

// Prueba 5
test("Conserva riesgo medio sin alertas criticas", () => {

    const resultado = generarInformeSeguridad(
        crearResultado("medio"),
        crearResultado("medio"),
        "El tablero no enciende."
    );

    assert.equal(resultado.nivelRiesgo, "medio");
    assert.equal(resultado.riesgoCriticoDetectado, false);

});

// Prueba 6
test("Detecta riesgo critico cuando ambas IA fallan", () => {

    const resultado = generarInformeSeguridad(
        proveedorFallido,
        proveedorFallido,
        datos.sintomas
    );

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.cantidadProveedores, 0);
    assert.equal(resultado.nivelRiesgo, "alto");
    assert.equal(resultado.fuenteRiesgo, "reglas_preventivas");

});

// Prueba 7
test("Controla fallo de ambas IA sin alerta critica", () => {

    const resultado = generarInformeSeguridad(
        proveedorFallido,
        proveedorFallido,
        "El tablero no enciende."
    );

    assert.equal(resultado.disponible, false);
    assert.equal(resultado.nivelRiesgo, "indeterminado");

});

// Prueba 8
test("Detecta riesgo critico con un solo proveedor", () => {

    const resultado = generarInformeSeguridad(
        crearResultado("bajo"),
        proveedorFallido,
        datos.sintomas
    );

    assert.equal(resultado.analisisParcial, true);
    assert.equal(resultado.nivelRiesgo, "alto");

});

// Prueba 9
test("Recomienda transporte especializado", () => {

    const resultado = generarInformeSeguridad(
        proveedorFallido,
        proveedorFallido,
        datos.sintomas
    );

    assert.ok(
        resultado.recomendacion.includes(
            "transporte especializado"
        )
    );

});

// Prueba 10
test("Conserva el codigo de alerta preventiva", () => {

    const resultado = generarInformeSeguridad(
        proveedorFallido,
        proveedorFallido,
        datos.sintomas
    );

    assert.ok(
        resultado.evaluacionPreventiva.alertas.some(
            alerta => alerta.codigo === "RC001"
        )
    );

});

// Prueba 11
test("Protege analisis individual con riesgo critico", async () => {

    const proveedorSimulado = async () =>
        crearResultado("bajo").analisis;

    const resultado = await generarAnalisisIndividual(
        "Gemini",
        proveedorSimulado,
        datos,
        1000
    );

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.analisis.nivelRiesgo, "alto");
    assert.equal(resultado.informeSeguridad.nivelRiesgo, "alto");
    assert.equal(resultado.diagnosticoConfirmado, false);

});

// Prueba 12
test("Conserva advertencia cuando falla una IA individual", async () => {

    const proveedorSimulado = async () => {
        throw new Error("Proveedor no disponible");
    };

    const resultado = await generarAnalisisIndividual(
        "Groq",
        proveedorSimulado,
        datos,
        1000
    );

    assert.equal(resultado.disponible, false);
    assert.equal(resultado.informeSeguridad.disponible, true);
    assert.equal(resultado.informeSeguridad.nivelRiesgo, "alto");
    assert.equal(resultado.diagnosticoConfirmado, false);

});