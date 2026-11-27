import test from "node:test";
import assert from "node:assert/strict";

import {
    generarConclusionCombinada
} from "../src/services/conclusionService.js";

import {
    detectarCoincidencias
} from "../src/services/coincidenciasService.js";

import {
    detectarDiferencias
} from "../src/services/diferenciasService.js";

import {
    generarInformeSeguridad
} from "../src/services/seguridadService.js";

// Crear un análisis válido de prueba
function crearResultado(
    causas = ["Holgura de válvulas"],
    nivelRiesgo = "medio",
    preguntas = ["¿Cuándo comenzó el ruido?"]
) {

    return {
        estado: "correcto",
        tiempoRespuesta: 1500,

        analisis: {

            resumen: "Ruido metálico al acelerar.",

            posiblesCausas: causas.map(nombre => ({
                nombre,
                explicacion: "Posible causa mecánica."
            })),

            revisionesUsuario: [
                "Verificar el nivel de aceite según el manual."
            ],

            revisionesMecanico: [
                "Inspeccionar los componentes del motor."
            ],

            nivelRiesgo,

            justificacionRiesgo:
                "Se requiere una revisión profesional.",

            advertenciasSeguridad: [
                "Evitar conducir hasta descartar daños."
            ],

            preguntasAdicionales: preguntas,

            conclusion:
                "Solicitar una inspección profesional."
        }
    };
}

// Simular un proveedor no disponible
function crearError() {

    return {
        estado: "error",
        mensaje: "Proveedor no disponible"
    };
}

// Ejecutar los servicios conjuntamente
function generarConclusion(gemini, groq) {

    const coincidencias = detectarCoincidencias(
        gemini,
        groq
    );

    const diferencias = detectarDiferencias(
        gemini,
        groq
    );

    const seguridad = generarInformeSeguridad(
        gemini,
        groq
    );

    return generarConclusionCombinada(
        gemini,
        groq,
        coincidencias,
        diferencias,
        seguridad
    );
}

// Prueba 1: conclusión completa
test("Genera una conclusion con ambos proveedores", () => {

    const resultado = generarConclusion(
        crearResultado(),
        crearResultado()
    );

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.analisisParcial, false);

    assert.deepEqual(
        resultado.proveedoresUtilizados,
        ["Gemini", "Groq"]
    );

});

// Prueba 2: coincidencias mecánicas
test("Incluye los sistemas mecanicos coincidentes", () => {

    const resultado = generarConclusion(
        crearResultado(["Holgura de válvulas"]),
        crearResultado(["Desgaste de balancines"])
    );

    assert.deepEqual(
        resultado.sistemasCoincidentes,
        ["Sistema de válvulas"]
    );

});

// Prueba 3: diferencias mecánicas
test("Incluye la cantidad de diferencias detectadas", () => {

    const resultado = generarConclusion(
        crearResultado(["Desgaste del pistón"]),
        crearResultado(["Falla de la bujía"])
    );

    assert.equal(resultado.cantidadDiferencias, 2);

});

// Prueba 4: nivel de riesgo combinado
test("Utiliza el nivel de riesgo del motor de seguridad", () => {

    const resultado = generarConclusion(
        crearResultado(["Holgura de válvulas"], "alto"),
        crearResultado(["Desgaste de balancines"], "bajo")
    );

    assert.equal(resultado.nivelRiesgo, "alto");

    assert.ok(
        resultado.recomendacion.includes("Suspenda")
    );

});

// Prueba 5: preguntas duplicadas
test("Elimina preguntas adicionales repetidas", () => {

    const gemini = crearResultado(
        ["Holgura de válvulas"],
        "medio",
        ["¿Cuándo comenzó el ruido?"]
    );

    const groq = crearResultado(
        ["Desgaste de balancines"],
        "medio",
        [
            "CUANDO COMENZO EL RUIDO",
            "¿Existe pérdida de potencia?"
        ]
    );

    const resultado = generarConclusion(gemini, groq);

    assert.equal(
        resultado.preguntasAdicionales.length,
        2
    );

});

// Prueba 6: únicamente Gemini disponible
test("Genera una conclusion parcial con Gemini", () => {

    const resultado = generarConclusion(
        crearResultado(),
        crearError()
    );

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.analisisParcial, true);

    assert.deepEqual(
        resultado.proveedoresUtilizados,
        ["Gemini"]
    );

    assert.equal(resultado.cantidadDiferencias, null);

});

// Prueba 7: únicamente Groq disponible
test("Genera una conclusion parcial con Groq", () => {

    const resultado = generarConclusion(
        crearError(),
        crearResultado()
    );

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.analisisParcial, true);

    assert.deepEqual(
        resultado.proveedoresUtilizados,
        ["Groq"]
    );

});

// Prueba 8: ambos proveedores fallan
test("Controla el fallo de ambos proveedores", () => {

    const resultado = generarConclusion(
        crearError(),
        crearError()
    );

    assert.equal(resultado.disponible, false);
    assert.equal(resultado.nivelRiesgo, "indeterminado");

    assert.deepEqual(
        resultado.proveedoresUtilizados,
        []
    );

    assert.ok(resultado.recomendacion.length > 0);

});

// Prueba 9: diagnóstico no confirmado
test("Nunca presenta las hipotesis como diagnosticos confirmados", () => {

    const resultado = generarConclusion(
        crearResultado(),
        crearResultado()
    );

    assert.equal(resultado.diagnosticoConfirmado, false);

});

// Prueba 10: ausencia de coincidencias
test("Genera una conclusion sin coincidencias mecanicas", () => {

    const resultado = generarConclusion(
        crearResultado(["Desgaste del pistón"]),
        crearResultado(["Falla de la bujía"])
    );

    assert.deepEqual(resultado.sistemasCoincidentes, []);

    assert.ok(
        resultado.conclusion.includes(
            "No se identificaron coincidencias"
        )
    );

});