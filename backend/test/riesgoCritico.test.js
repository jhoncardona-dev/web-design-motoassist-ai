import test from "node:test";
import assert from "node:assert/strict";

import {
    detectarRiesgosCriticos
} from "../src/services/riesgoCriticoService.js";

// Casos de riesgo critico
const casosCriticos = [
    ["La motocicleta no frena.", "RC001"],

    ["El freno delantero ha perdido casi toda su capacidad de frenado.", "RC001"],

    ["La manigueta llega hasta el fondo.", "RC001"],

    ["La motocicleta presenta una fuga de gasolina.", "RC002"],

    ["Hay una fuga de combustible.", "RC002"],

    ["Se bloqueó la rueda.", "RC003"],

    ["Tengo una llanta reventada.", "RC003"],

    ["El manubrio está bloqueado.", "RC004"],

    ["Tuve una pérdida de control.", "RC004"],

    ["Hay cables quemados.", "RC005"],

    ["Sale humo de la batería.", "RC005"],

    ["Se bloqueó el motor.", "RC006"],

    ["Hay fuego en el motor.", "RC006"]
];

// Ejecutar una prueba por cada caso critico
for (const [sintomas, codigo] of casosCriticos) {

    test(`Detecta riesgo critico: ${sintomas}`, () => {

        const resultado = detectarRiesgosCriticos(sintomas);

        assert.equal(resultado.evaluado, true);
        assert.equal(resultado.riesgoCritico, true);
        assert.equal(resultado.nivelRiesgoMinimo, "alto");

        assert.ok(
            resultado.alertas.some(
                alerta => alerta.codigo === codigo
            )
        );

    });

}

// Prueba 14
test("Detecta varios riesgos criticos simultaneamente", () => {

    const resultado = detectarRiesgosCriticos(
        "La moto no frena y presenta una fuga de gasolina."
    );

    assert.equal(resultado.riesgoCritico, true);
    assert.equal(resultado.cantidadAlertas, 2);

    const codigos = resultado.alertas.map(
        alerta => alerta.codigo
    );

    assert.ok(codigos.includes("RC001"));
    assert.ok(codigos.includes("RC002"));

});

// Prueba 15
test("No asigna riesgo alto sin coincidencias", () => {

    const resultado = detectarRiesgosCriticos(
        "El tablero no enciende."
    );

    assert.equal(resultado.riesgoCritico, false);
    assert.equal(resultado.cantidadAlertas, 0);
    assert.equal(resultado.nivelRiesgoMinimo, "indeterminado");

});

// Prueba 16
test("Controla sintomas vacios", () => {

    const resultado = detectarRiesgosCriticos("");

    assert.equal(resultado.evaluado, false);
    assert.equal(resultado.riesgoCritico, false);
    assert.deepEqual(resultado.alertas, []);

});

// Prueba 17
test("Controla sintomas inexistentes", () => {

    const resultado = detectarRiesgosCriticos(null);

    assert.equal(resultado.evaluado, false);
    assert.equal(resultado.riesgoCritico, false);

});

// Prueba 18
test("Reconoce sintomas con mayusculas y tildes", () => {

    const resultado = detectarRiesgosCriticos(
        "SE BLOQUEÓ LA RUEDA."
    );

    assert.equal(resultado.riesgoCritico, true);

    assert.ok(
        resultado.alertas.some(
            alerta => alerta.codigo === "RC003"
        )
    );

});

// Prueba 19
test("Genera una recomendacion preventiva ante riesgos criticos", () => {

    const resultado = detectarRiesgosCriticos(
        "La motocicleta no frena."
    );

    assert.ok(
        resultado.recomendacion.includes("Suspenda el uso")
    );

    assert.equal(resultado.requiereRevisionProfesional, true);

});

// Prueba 20
test("Nunca presenta una alerta como diagnostico confirmado", () => {

    const resultado = detectarRiesgosCriticos(
        "Hay una fuga de gasolina."
    );

    assert.equal(resultado.diagnosticoConfirmado, false);
    assert.equal(resultado.metodo, "reglas_preventivas");

});