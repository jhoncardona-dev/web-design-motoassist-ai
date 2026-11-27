import test from "node:test";
import assert from "node:assert/strict";

import {
    identificarMasRapido
} from "../src/services/comparacionService.js";

// Simular el resultado de un proveedor
function crearResultado(estado, tiempoRespuesta) {

    return {
        estado,
        tiempoRespuesta
    };
}

// Prueba 1: Gemini es más rápido
test("Identifica a Gemini como el proveedor mas rapido", () => {

    const gemini = crearResultado("correcto", 1000);
    const groq = crearResultado("correcto", 2000);

    const resultado = identificarMasRapido(gemini, groq);

    assert.equal(resultado, "gemini");

});

// Prueba 2: Groq es más rápido
test("Identifica a Groq como el proveedor mas rapido", () => {

    const gemini = crearResultado("correcto", 3000);
    const groq = crearResultado("correcto", 1500);

    const resultado = identificarMasRapido(gemini, groq);

    assert.equal(resultado, "groq");

});

// Prueba 3: empate
test("Detecta un empate entre proveedores", () => {

    const gemini = crearResultado("correcto", 2000);
    const groq = crearResultado("correcto", 2000);

    const resultado = identificarMasRapido(gemini, groq);

    assert.equal(resultado, "empate");

});

// Prueba 4: Gemini falla
test("No compara velocidades cuando Gemini falla", () => {

    const gemini = crearResultado("error", 35000);
    const groq = crearResultado("correcto", 1500);

    const resultado = identificarMasRapido(gemini, groq);

    assert.equal(resultado, null);

});

// Prueba 5: Groq falla
test("No compara velocidades cuando Groq falla", () => {

    const gemini = crearResultado("correcto", 3000);
    const groq = crearResultado("error", 20000);

    const resultado = identificarMasRapido(gemini, groq);

    assert.equal(resultado, null);

});

// Prueba 6: ambos proveedores fallan
test("No compara velocidades cuando ambos proveedores fallan", () => {

    const gemini = crearResultado("error", 35000);
    const groq = crearResultado("error", 20000);

    const resultado = identificarMasRapido(gemini, groq);

    assert.equal(resultado, null);

});