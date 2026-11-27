import test from "node:test";
import assert from "node:assert/strict";

import {
    detectarDiferencias
} from "../src/services/diferenciasService.js";

// Crear respuestas simuladas de los proveedores
function crearResultado(causas, nivelRiesgo = "medio") {

    return {
        estado: "correcto",

        analisis: {
            posiblesCausas: causas.map(nombre => ({
                nombre,
                explicacion: "Explicacion de prueba."
            })),

            nivelRiesgo
        }
    };
}

// Prueba 1: causas exclusivas de ambos proveedores
test("Detecta causas exclusivas de Gemini y Groq", () => {

    const gemini = crearResultado([
        "Holgura de válvulas",
        "Combustible de bajo octanaje"
    ]);

    const groq = crearResultado([
        "Desgaste de balancines",
        "Desgaste de pistones"
    ]);

    const resultado = detectarDiferencias(gemini, groq);

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.cantidad, 2);

    assert.equal(
        resultado.soloGemini[0].nombre,
        "Combustible de bajo octanaje"
    );

    assert.equal(
        resultado.soloGroq[0].nombre,
        "Desgaste de pistones"
    );

});

// Prueba 2: causas idénticas
test("No marca causas identicas como diferencias", () => {

    const gemini = crearResultado([
        "Objeto extraño en el motor"
    ]);

    const groq = crearResultado([
        "Objeto extraño en el motor"
    ]);

    const resultado = detectarDiferencias(gemini, groq);

    assert.equal(resultado.cantidad, 0);
    assert.deepEqual(resultado.soloGemini, []);
    assert.deepEqual(resultado.soloGroq, []);

});

// Prueba 3: coincidencias temáticas
test("Reconoce causas de la misma categoria", () => {

    const gemini = crearResultado([
        "Holgura excesiva en válvulas"
    ]);

    const groq = crearResultado([
        "Desgaste de balancines"
    ]);

    const resultado = detectarDiferencias(gemini, groq);

    assert.equal(resultado.cantidad, 0);

});

// Prueba 4: niveles de riesgo diferentes
test("Detecta diferencias en el nivel de riesgo", () => {

    const gemini = crearResultado([], "alto");

    const groq = crearResultado([], "indeterminado");

    const resultado = detectarDiferencias(gemini, groq);

    assert.deepEqual(resultado.diferenciaRiesgo, {
        existeDiferencia: true,
        gemini: "alto",
        groq: "indeterminado"
    });

});

// Prueba 5: niveles de riesgo iguales
test("Reconoce niveles de riesgo iguales", () => {

    const gemini = crearResultado([], "medio");

    const groq = crearResultado([], "medio");

    const resultado = detectarDiferencias(gemini, groq);

    assert.equal(
        resultado.diferenciaRiesgo.existeDiferencia,
        false
    );

});

// Prueba 6: proveedor no disponible
test("Controla el fallo de un proveedor", () => {

    const gemini = {
        estado: "error",
        mensaje: "Tiempo de espera agotado"
    };

    const groq = crearResultado([
        "Desgaste del pistón"
    ]);

    const resultado = detectarDiferencias(gemini, groq);

    assert.equal(resultado.disponible, false);
    assert.equal(resultado.cantidad, 0);
    assert.equal(resultado.diferenciaRiesgo, null);
    assert.deepEqual(resultado.soloGemini, []);
    assert.deepEqual(resultado.soloGroq, []);

});

// Prueba 7: análisis sin causas
test("Controla analisis sin posibles causas", () => {

    const gemini = crearResultado([]);

    const groq = crearResultado([]);

    const resultado = detectarDiferencias(gemini, groq);

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.cantidad, 0);
    assert.deepEqual(resultado.soloGemini, []);
    assert.deepEqual(resultado.soloGroq, []);

});

// Prueba 8: causas desconocidas y diferentes
test("Conserva causas desconocidas como diferencias", () => {

    const gemini = crearResultado([
        "Objeto extraño en el motor"
    ]);

    const groq = crearResultado([
        "Soporte del motor deteriorado"
    ]);

    const resultado = detectarDiferencias(gemini, groq);

    assert.equal(resultado.cantidad, 2);
    assert.equal(resultado.soloGemini.length, 1);
    assert.equal(resultado.soloGroq.length, 1);

});