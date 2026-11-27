import test from "node:test";
import assert from "node:assert/strict";

import {
    evaluarProveedor
} from "../src/services/evaluacionService.js";

// Crear un resultado válido de ejemplo
function crearResultadoValido() {

    return {
        estado: "correcto",
        tiempoRespuesta: 1500,

        analisis: {
            resumen: "Ruido metálico al acelerar.",

            posiblesCausas: [
                {
                    nombre: "Holgura de válvulas",
                    explicacion: "Una holgura incorrecta podría generar ruido."
                },
                {
                    nombre: "Sistema de distribución",
                    explicacion: "Un componente desgastado podría generar ruido."
                }
            ],

            revisionesUsuario: [
                "Comprobar el nivel de aceite según el manual."
            ],

            revisionesMecanico: [
                "Inspeccionar el sistema de distribución.",
                "Verificar la holgura de válvulas."
            ],

            nivelRiesgo: "indeterminado",

            justificacionRiesgo:
                "Se requiere una inspección profesional.",

            advertenciasSeguridad: [
                "No conducir hasta descartar una falla peligrosa."
            ],

            preguntasAdicionales: [
                "¿El ruido aumenta con el motor caliente?"
            ],

            conclusion:
                "Acudir a un taller especializado."
        }
    };
}

// Prueba 1: proveedor disponible
test("Evalua correctamente un proveedor disponible", () => {

    const resultado = evaluarProveedor(
        crearResultadoValido()
    );

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.estructuraValida, true);
    assert.equal(resultado.tiempoRespuesta, 1500);

});

// Prueba 2: proveedor no disponible
test("Detecta un proveedor no disponible", () => {

    const resultado = evaluarProveedor({
        estado: "error",
        tiempoRespuesta: 35000,
        mensaje: "Tiempo de espera agotado"
    });

    assert.equal(resultado.disponible, false);
    assert.equal(resultado.estructuraValida, false);
    assert.equal(resultado.tiempoRespuesta, 35000);
    assert.equal(resultado.metricas, null);

});

// Prueba 3: resultado inexistente
test("Controla un resultado inexistente", () => {

    const resultado = evaluarProveedor(null);

    assert.equal(resultado.disponible, false);
    assert.equal(resultado.estructuraValida, false);
    assert.equal(resultado.tiempoRespuesta, null);
    assert.equal(resultado.metricas, null);

});

// Prueba 4: estructura incorrecta
test("Detecta un analisis con estructura invalida", () => {

    const resultado = evaluarProveedor({
        estado: "correcto",
        tiempoRespuesta: 1000,
        analisis: {
            resumen: "Analisis incompleto"
        }
    });

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.estructuraValida, false);
    assert.equal(resultado.metricas, null);
    assert.ok(resultado.errores.length > 0);

});

// Prueba 5: verificar todas las métricas
test("Calcula correctamente las metricas del analisis", () => {

    const resultado = evaluarProveedor(
        crearResultadoValido()
    );

    assert.deepEqual(resultado.metricas, {
        cantidadCausas: 2,
        cantidadRevisionesUsuario: 1,
        cantidadRevisionesMecanico: 2,
        cantidadAdvertencias: 1,
        cantidadPreguntas: 1,
        nivelRiesgo: "indeterminado",
        incluyeConclusion: true
    });

});

// Prueba 6: análisis sin causas
test("Evalua un analisis sin posibles causas", () => {

    const datos = crearResultadoValido();

    datos.analisis.posiblesCausas = [];

    const resultado = evaluarProveedor(datos);

    assert.equal(resultado.estructuraValida, true);
    assert.equal(resultado.metricas.cantidadCausas, 0);

});