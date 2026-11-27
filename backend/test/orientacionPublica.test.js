import test from "node:test";
import assert from "node:assert/strict";

import {
    generarOrientacionPublica
} from "../src/services/orientacionPublicaService.js";

// Crear un resultado simulado
function crearResultado(causas = []) {

    return {
        estado: "correcto",
        tiempoRespuesta: 1500,

        analisis: {

            resumen: "Ruido metalico al acelerar.",

            posiblesCausas: causas,

            revisionesUsuario: [
                "Observar daños externos."
            ],

            revisionesMecanico: [
                "Solicitar una inspeccion profesional."
            ],

            nivelRiesgo: "indeterminado",

            justificacionRiesgo:
                "Falta informacion para determinar el riesgo.",

            advertenciasSeguridad: [
                "Evitar utilizar la motocicleta."
            ],

            preguntasAdicionales: [
                "¿Cuando comenzo el ruido?"
            ],

            conclusion:
                "Solicitar una valoracion profesional."
        }
    };
}

// Prueba 1: reconocer un sistema mecanico
test("Genera orientacion para el sistema de valvulas", () => {

    const proveedor = crearResultado([
        {
            nombre: "Holgura de valvulas",
            explicacion: "Posible desgaste interno."
        }
    ]);

    const resultado = generarOrientacionPublica(proveedor);

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.sistemasPosibles.length, 1);

    assert.equal(
        resultado.sistemasPosibles[0].categoria,
        "valvulas"
    );

});

// Prueba 2: restringir terminologia original
test("No publica nombres mecanicos imprecisos", () => {

    const proveedor = crearResultado([
        {
            nombre: "Desgaste de rieles de valvula",
            explicacion: "Explicacion no verificada."
        }
    ]);

    const resultado = generarOrientacionPublica(proveedor);

    assert.equal(
        resultado.sistemasPosibles[0].nombre,
        "Sistema de válvulas"
    );

    assert.ok(
        !JSON.stringify(resultado).includes(
            "Desgaste de rieles de valvula"
        )
    );

});

// Prueba 3: restringir explicaciones originales
test("No publica explicaciones originales de las IA", () => {

    const proveedor = crearResultado([
        {
            nombre: "Desgaste de valvulas",
            explicacion: "Acelerar a fondo para comprobar la falla."
        }
    ]);

    const resultado = generarOrientacionPublica(proveedor);

    assert.ok(
        !JSON.stringify(resultado).includes(
            "Acelerar a fondo"
        )
    );

});

// Prueba 4: evitar sistemas duplicados
test("Elimina sistemas mecanicos repetidos", () => {

    const proveedor = crearResultado([
        {
            nombre: "Holgura de valvulas",
            explicacion: "Posible desgaste."
        },
        {
            nombre: "Desgaste de balancines",
            explicacion: "Posible desajuste."
        }
    ]);

    const resultado = generarOrientacionPublica(proveedor);

    assert.equal(resultado.sistemasPosibles.length, 1);
    assert.equal(resultado.cantidadCausasOriginales, 2);

});

// Prueba 5: reconocer multiples sistemas
test("Reconoce varios sistemas mecanicos", () => {

    const proveedor = crearResultado([
        {
            nombre: "Desgaste de valvulas",
            explicacion: "Posible desgaste."
        },
        {
            nombre: "Bateria descargada",
            explicacion: "Posible falla electrica."
        }
    ]);

    const resultado = generarOrientacionPublica(proveedor);

    const categorias = resultado.sistemasPosibles.map(
        sistema => sistema.categoria
    );

    assert.ok(categorias.includes("valvulas"));
    assert.ok(categorias.includes("sistemaElectrico"));

});

// Prueba 6: causas desconocidas
test("Restringe causas sin clasificacion conocida", () => {

    const proveedor = crearResultado([
        {
            nombre: "Componente desconocido",
            explicacion: "Causa sin verificar."
        }
    ]);

    const resultado = generarOrientacionPublica(proveedor);

    assert.equal(resultado.cantidadCausasSinClasificar, 1);
    assert.deepEqual(resultado.sistemasPosibles, []);

});

// Prueba 7: analisis sin causas
test("Permite generar orientacion sin posibles causas", () => {

    const resultado = generarOrientacionPublica(
        crearResultado([])
    );

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.cantidadCausasOriginales, 0);
    assert.deepEqual(resultado.sistemasPosibles, []);

});

// Prueba 8: proteger preguntas adicionales
test("Sustituye las preguntas originales por preguntas controladas", () => {

    const proveedor = crearResultado();

    proveedor.analisis.preguntasAdicionales = [
        "¿Puedes acelerar a fondo para comprobar el ruido?"
    ];

    const resultado = generarOrientacionPublica(proveedor);

    assert.equal(resultado.preguntasAdicionales.length, 3);

    assert.ok(
        !JSON.stringify(resultado).includes(
            "acelerar a fondo"
        )
    );

});

// Prueba 9: proveedor no disponible
test("Controla proveedores que no respondieron", () => {

    const resultado = generarOrientacionPublica({
        estado: "error"
    });

    assert.equal(resultado.disponible, false);
    assert.deepEqual(resultado.sistemasPosibles, []);
    assert.deepEqual(resultado.preguntasAdicionales, []);

});

// Prueba 10: analisis invalido
test("Rechaza analisis con estructura invalida", () => {

    const resultado = generarOrientacionPublica({
        estado: "correcto",
        analisis: {}
    });

    assert.equal(resultado.disponible, false);

});

// Prueba 11: no confirmar diagnosticos
test("Nunca presenta sistemas como diagnosticos confirmados", () => {

    const proveedor = crearResultado([
        {
            nombre: "Desgaste de valvulas",
            explicacion: "Posible problema mecanico."
        }
    ]);

    const resultado = generarOrientacionPublica(proveedor);

    assert.equal(resultado.contenidoVerificado, false);
    assert.equal(resultado.diagnosticoConfirmado, false);

    assert.ok(
        resultado.sistemasPosibles.every(
            sistema => sistema.verificado === false
        )
    );

});

// Prueba 12: conservar datos originales
test("No modifica el analisis original", () => {

    const proveedor = crearResultado([
        {
            nombre: "Desgaste de valvulas",
            explicacion: "Posible desgaste interno."
        }
    ]);

    const original = structuredClone(proveedor);

    generarOrientacionPublica(proveedor);

    assert.deepEqual(proveedor, original);

});