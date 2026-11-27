import test from "node:test";
import assert from "node:assert/strict";

import {
    generarComparacionPublica
} from "../src/services/comparacionPublicaService.js";

// Crear un resultado valido de prueba
function crearResultado(nombres = []) {

    return {
        estado: "correcto",
        tiempoRespuesta: 1500,

        analisis: {

            resumen: "Problema mecanico reportado.",

            posiblesCausas: nombres.map(nombre => ({
                nombre,
                explicacion: "Explicacion original no verificada."
            })),

            revisionesUsuario: [
                "Observar daños externos."
            ],

            revisionesMecanico: [
                "Solicitar una inspeccion profesional."
            ],

            nivelRiesgo: "indeterminado",

            justificacionRiesgo:
                "Se requiere una inspeccion profesional.",

            advertenciasSeguridad: [
                "Evitar utilizar la motocicleta."
            ],

            preguntasAdicionales: [
                "¿Cuando comenzo el problema?"
            ],

            conclusion:
                "Solicitar una valoracion profesional."
        }
    };
}

// Prueba 1: comparar ambos proveedores
test("Genera una comparacion publica completa", () => {

    const gemini = crearResultado([
        "Desgaste de valvulas"
    ]);

    const groq = crearResultado([
        "Holgura de valvulas"
    ]);

    const resultado = generarComparacionPublica(
        gemini,
        groq
    );

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.analisisParcial, false);

    assert.deepEqual(
        resultado.proveedoresUtilizados,
        ["Gemini", "Groq"]
    );

});

// Prueba 2: detectar coincidencias
test("Detecta sistemas coincidentes", () => {

    const gemini = crearResultado([
        "Holgura de valvulas",
        "Desgaste de la cadena de distribucion"
    ]);

    const groq = crearResultado([
        "Desgaste de balancines"
    ]);

    const resultado = generarComparacionPublica(
        gemini,
        groq
    );

    assert.equal(
        resultado.coincidenciasMecanicas.cantidad,
        1
    );

    assert.equal(
        resultado.coincidenciasMecanicas.coincidencias[0].categoria,
        "valvulas"
    );

});

// Prueba 3: detectar diferencias
test("Identifica sistemas exclusivos de cada proveedor", () => {

    const gemini = crearResultado([
        "Desgaste de valvulas",
        "Baja presion de aceite"
    ]);

    const groq = crearResultado([
        "Desgaste de valvulas",
        "Bateria descargada"
    ]);

    const resultado = generarComparacionPublica(
        gemini,
        groq
    );

    assert.equal(
        resultado.diferenciasMecanicas.cantidad,
        2
    );

    assert.equal(
        resultado.diferenciasMecanicas.soloGemini[0].categoria,
        "lubricacion"
    );

    assert.equal(
        resultado.diferenciasMecanicas.soloGroq[0].categoria,
        "sistemaElectrico"
    );

});

// Prueba 4: unificar sistemas
test("Unifica sistemas sin duplicarlos", () => {

    const gemini = crearResultado([
        "Desgaste de valvulas",
        "Desgaste de balancines"
    ]);

    const groq = crearResultado([
        "Holgura de valvulas",
        "Bateria descargada"
    ]);

    const resultado = generarComparacionPublica(
        gemini,
        groq
    );

    assert.equal(
        resultado.sistemasPosibles.length,
        2
    );

});

// Prueba 5: restringir explicaciones originales
test("No expone explicaciones originales de las IA", () => {

    const gemini = crearResultado([
        "Desgaste de valvulas"
    ]);

    const groq = crearResultado([
        "Bateria descargada"
    ]);

    gemini.analisis.posiblesCausas[0].explicacion =
        "Acelerar a fondo para comprobar el ruido.";

    const resultado = generarComparacionPublica(
        gemini,
        groq
    );

    assert.ok(
        !JSON.stringify(resultado).includes(
            "Acelerar a fondo"
        )
    );

    assert.ok(
        !JSON.stringify(resultado).includes(
            "Explicacion original no verificada."
        )
    );

});

// Prueba 6: restringir nombres imprecisos
test("No publica terminologia mecanica original imprecisa", () => {

    const gemini = crearResultado([
        "Desgaste de rieles de valvula"
    ]);

    const groq = crearResultado([
        "Holgura de valvulas"
    ]);

    const resultado = generarComparacionPublica(
        gemini,
        groq
    );

    assert.ok(
        !JSON.stringify(resultado).includes(
            "Desgaste de rieles de valvula"
        )
    );

    assert.equal(
        resultado.sistemasPosibles[0].nombre,
        "Sistema de válvulas"
    );

});

// Prueba 7: fallo de Groq
test("Genera una orientacion parcial cuando Groq falla", () => {

    const resultado = generarComparacionPublica(
        crearResultado(["Desgaste de valvulas"]),
        { estado: "error" }
    );

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.analisisParcial, true);

    assert.deepEqual(
        resultado.proveedoresUtilizados,
        ["Gemini"]
    );

    assert.equal(
        resultado.coincidenciasMecanicas.disponible,
        false
    );

    assert.equal(
        resultado.diferenciasMecanicas.disponible,
        false
    );

});

// Prueba 8: fallo de Gemini
test("Genera una orientacion parcial cuando Gemini falla", () => {

    const resultado = generarComparacionPublica(
        { estado: "error" },
        crearResultado(["Bateria descargada"])
    );

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.analisisParcial, true);

    assert.deepEqual(
        resultado.proveedoresUtilizados,
        ["Groq"]
    );

});

// Prueba 9: fallo de ambos proveedores
test("Controla el fallo de ambos proveedores", () => {

    const resultado = generarComparacionPublica(
        { estado: "error" },
        { estado: "error" }
    );

    assert.equal(resultado.disponible, false);
    assert.equal(resultado.analisisParcial, false);
    assert.deepEqual(resultado.sistemasPosibles, []);
    assert.deepEqual(resultado.proveedoresUtilizados, []);

});

// Prueba 10: analisis sin causas
test("Controla analisis sin causas mecanicas", () => {

    const resultado = generarComparacionPublica(
        crearResultado([]),
        crearResultado([])
    );

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.coincidenciasMecanicas.cantidad, 0);
    assert.equal(resultado.diferenciasMecanicas.cantidad, 0);
    assert.deepEqual(resultado.sistemasPosibles, []);

});

// Prueba 11: no confirmar diagnosticos
test("Nunca presenta coincidencias como diagnosticos confirmados", () => {

    const resultado = generarComparacionPublica(
        crearResultado(["Desgaste de valvulas"]),
        crearResultado(["Desgaste de valvulas"])
    );

    assert.equal(resultado.diagnosticoConfirmado, false);
    assert.equal(resultado.contenidoVerificado, false);

    assert.ok(
        resultado.sistemasPosibles.every(
            sistema => sistema.verificado === false
        )
    );

});

// Prueba 12: conservar los datos originales
test("No modifica los analisis originales", () => {

    const gemini = crearResultado([
        "Desgaste de valvulas"
    ]);

    const groq = crearResultado([
        "Bateria descargada"
    ]);

    const originalGemini = structuredClone(gemini);
    const originalGroq = structuredClone(groq);

    generarComparacionPublica(gemini, groq);

    assert.deepEqual(gemini, originalGemini);
    assert.deepEqual(groq, originalGroq);

});