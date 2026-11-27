import test from "node:test";
import assert from "node:assert/strict";

import {
    validarAnalisis
} from "../src/utils/validarAnalisis.js";

// Crear un análisis válido de ejemplo
function crearAnalisisValido() {

    return {
        resumen: "Ruido metálico al acelerar.",

        posiblesCausas: [
            {
                nombre: "Holgura de válvulas",
                explicacion: "Una holgura incorrecta podría generar ruido."
            }
        ],

        revisionesUsuario: [
            "Comprobar el nivel de aceite con el motor apagado según el manual."
        ],

        revisionesMecanico: [
            "Inspeccionar el sistema de distribución."
        ],

        nivelRiesgo: "indeterminado",

        justificacionRiesgo:
            "Se necesita una inspección profesional.",

        advertenciasSeguridad: [
            "No utilizar la motocicleta hasta descartar una falla peligrosa."
        ],

        preguntasAdicionales: [
            "¿El ruido aumenta cuando el motor se calienta?"
        ],

        conclusion:
            "Acudir a un taller especializado."
    };
}

// Prueba 1: análisis correcto
test("Acepta un analisis valido", () => {

    const resultado = validarAnalisis(
        crearAnalisisValido()
    );

    assert.equal(resultado.valido, true);
    assert.equal(resultado.errores.length, 0);

});

// Prueba 2: análisis vacío
test("Rechaza un analisis vacio", () => {

    const resultado = validarAnalisis({});

    assert.equal(resultado.valido, false);

});

// Prueba 3: análisis que no es un objeto
test("Rechaza un analisis en formato texto", () => {

    const resultado = validarAnalisis("Texto simple");

    assert.equal(resultado.valido, false);

});

// Prueba 4: nivel de riesgo incorrecto
test("Rechaza un nivel de riesgo invalido", () => {

    const analisis = crearAnalisisValido();

    analisis.nivelRiesgo = "extremo";

    const resultado = validarAnalisis(analisis);

    assert.equal(resultado.valido, false);

    assert.ok(
        resultado.errores.includes(
            "El nivel de riesgo no es válido."
        )
    );

});

// Prueba 5: ausencia de advertencias
test("Rechaza un analisis sin advertencias de seguridad", () => {

    const analisis = crearAnalisisValido();

    analisis.advertenciasSeguridad = [];

    const resultado = validarAnalisis(analisis);

    assert.equal(resultado.valido, false);

});

// Prueba 6: demasiadas causas
test("Rechaza mas de cuatro posibles causas", () => {

    const analisis = crearAnalisisValido();

    analisis.posiblesCausas = Array.from(
        { length: 5 },
        (_, indice) => ({
            nombre: `Causa ${indice + 1}`,
            explicacion: "Explicación de prueba."
        })
    );

    const resultado = validarAnalisis(analisis);

    assert.equal(resultado.valido, false);

});

// Prueba 7: conclusión vacía
test("Rechaza una conclusion vacia", () => {

    const analisis = crearAnalisisValido();

    analisis.conclusion = "";

    const resultado = validarAnalisis(analisis);

    assert.equal(resultado.valido, false);

});

// Prueba 8: información insuficiente
test("Permite un analisis sin causas cuando falta informacion", () => {

    const analisis = crearAnalisisValido();

    analisis.posiblesCausas = [];
    analisis.nivelRiesgo = "indeterminado";

    const resultado = validarAnalisis(analisis);

    assert.equal(resultado.valido, true);

});