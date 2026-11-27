import test from "node:test";
import assert from "node:assert/strict";

import {
    normalizarTexto,
    clasificarCausa,
    agruparCausas,
    detectarCoincidencias
} from "../src/services/coincidenciasService.js";

// Crear un resultado simulado
function crearResultado(nombres) {

    return {
        estado: "correcto",

        analisis: {
            posiblesCausas: nombres.map(nombre => ({
                nombre,
                explicacion: "Explicacion de prueba."
            }))
        }
    };
}

// Prueba 1: normalizar texto
test("Normaliza correctamente los textos", () => {

    const resultado = normalizarTexto(
        "  HOLGURA de Válvulas!  "
    );

    assert.equal(resultado, "holgura de valvulas");

});

// Prueba 2: clasificar válvulas
test("Identifica causas relacionadas con valvulas", () => {

    const resultado = clasificarCausa({
        nombre: "Holgura excesiva en válvulas"
    });

    assert.deepEqual(resultado, ["valvulas"]);

});

// Prueba 3: clasificar varias categorías
test("Identifica varias categorias en una causa", () => {

    const resultado = clasificarCausa({
        nombre: "Desgaste de pistón y biela"
    });

    assert.ok(resultado.includes("pistonCilindro"));
    assert.ok(resultado.includes("bielaCiguenal"));
    assert.equal(resultado.length, 2);

});

// Prueba 4: causa desconocida
test("Controla causas sin categorias conocidas", () => {

    const resultado = clasificarCausa({
        nombre: "Objeto extraño en el motor"
    });

    assert.deepEqual(resultado, []);

});

// Prueba 5: agrupar causas
test("Agrupa causas del mismo sistema mecanico", () => {

    const resultado = agruparCausas([
        {
            nombre: "Holgura de válvulas"
        },
        {
            nombre: "Desgaste de balancines"
        }
    ]);

    assert.deepEqual(resultado.valvulas, [
        "Holgura de válvulas",
        "Desgaste de balancines"
    ]);

});

// Prueba 6: detectar coincidencias
test("Detecta coincidencias entre Gemini y Groq", () => {

    const gemini = crearResultado([
        "Holgura excesiva en válvulas",
        "Cadena de distribución destensada",
        "Combustible de bajo octanaje"
    ]);

    const groq = crearResultado([
        "Desgaste de balancines",
        "Desgaste de la cadena de distribución",
        "Objeto extraño en el motor"
    ]);

    const resultado = detectarCoincidencias(
        gemini,
        groq
    );

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.cantidad, 2);

    const categorias = resultado.coincidencias.map(
        coincidencia => coincidencia.categoria
    );

    assert.ok(categorias.includes("valvulas"));
    assert.ok(categorias.includes("distribucion"));

});

// Prueba 7: ninguna coincidencia
test("Detecta cuando no existen coincidencias", () => {

    const gemini = crearResultado([
        "Desgaste del pistón"
    ]);

    const groq = crearResultado([
        "Falla de la bujía"
    ]);

    const resultado = detectarCoincidencias(
        gemini,
        groq
    );

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.cantidad, 0);
    assert.deepEqual(resultado.coincidencias, []);

});

// Prueba 8: proveedor no disponible
test("No compara causas cuando un proveedor falla", () => {

    const gemini = {
        estado: "error",
        mensaje: "Tiempo de espera agotado"
    };

    const groq = crearResultado([
        "Holgura de válvulas"
    ]);

    const resultado = detectarCoincidencias(
        gemini,
        groq
    );

    assert.equal(resultado.disponible, false);
    assert.equal(resultado.cantidad, 0);
    assert.deepEqual(resultado.coincidencias, []);

});