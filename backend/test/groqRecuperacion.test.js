import test from "node:test";
import assert from "node:assert/strict";

import {
    analizarSintomasGroq
} from "../src/services/groqService.js";

// Datos de una motocicleta de prueba
const datos = {
    marca: "Hero",
    modelo: "Hunk 125 R",
    anio: 2026,
    kilometraje: 5000,
    sintomas: "Ruido metalico al acelerar."
};

// Crear un analisis valido
function crearAnalisis() {

    return {
        resumen: "Ruido metalico al acelerar.",

        posiblesCausas: [
            {
                nombre: "Holgura de valvulas",
                explicacion: "Posible desajuste mecanico."
            }
        ],

        revisionesUsuario: [
            "Observar posibles daños externos."
        ],

        revisionesMecanico: [
            "Inspeccionar el sistema de valvulas."
        ],

        nivelRiesgo: "indeterminado",

        justificacionRiesgo:
            "Se requiere una inspeccion profesional.",

        advertenciasSeguridad: [
            "Evitar utilizar la motocicleta."
        ],

        preguntasAdicionales: [
            "¿Cuando comenzo el ruido?"
        ],

        conclusion:
            "Solicitar una inspeccion profesional."
    };
}

// Simular una respuesta de Groq
function crearRespuesta(contenido, motivo = "stop") {

    return {
        choices: [
            {
                finish_reason: motivo,

                message: {
                    content: contenido
                }
            }
        ]
    };
}

// Crear cliente simulado
function crearCliente(respuestas) {

    let llamadas = 0;

    const solicitudes = [];

    const cliente = {
        chat: {
            completions: {

                async create(configuracion) {

                    solicitudes.push(configuracion);

                    const respuesta = respuestas[llamadas];

                    llamadas++;

                    if (respuesta instanceof Error) {
                        throw respuesta;
                    }

                    return respuesta;
                }

            }
        }
    };

    return {
        cliente,
        solicitudes,
        obtenerLlamadas: () => llamadas
    };
}

// Prueba 1: respuesta correcta al primer intento
test("Groq acepta una respuesta valida al primer intento", async () => {

    const simulacion = crearCliente([
        crearRespuesta(JSON.stringify(crearAnalisis()))
    ]);

    const resultado = await analizarSintomasGroq(
        datos,
        undefined,
        simulacion.cliente
    );

    assert.deepEqual(resultado, crearAnalisis());
    assert.equal(simulacion.obtenerLlamadas(), 1);

});

// Prueba 2: recuperar una conclusion faltante
test("Groq recupera un analisis sin conclusion", async () => {

    const incompleto = crearAnalisis();

    delete incompleto.conclusion;

    const simulacion = crearCliente([
        crearRespuesta(JSON.stringify(incompleto)),
        crearRespuesta(JSON.stringify(crearAnalisis()))
    ]);

    const resultado = await analizarSintomasGroq(
        datos,
        undefined,
        simulacion.cliente
    );

    assert.deepEqual(resultado, crearAnalisis());
    assert.equal(simulacion.obtenerLlamadas(), 2);

});

// Prueba 3: recuperar JSON invalido
test("Groq recupera una respuesta JSON invalida", async () => {

    const simulacion = crearCliente([
        crearRespuesta("JSON incorrecto"),
        crearRespuesta(JSON.stringify(crearAnalisis()))
    ]);

    const resultado = await analizarSintomasGroq(
        datos,
        undefined,
        simulacion.cliente
    );

    assert.deepEqual(resultado, crearAnalisis());
    assert.equal(simulacion.obtenerLlamadas(), 2);

});

// Prueba 4: recuperar una respuesta vacia
test("Groq recupera una respuesta vacia", async () => {

    const simulacion = crearCliente([
        crearRespuesta(""),
        crearRespuesta(JSON.stringify(crearAnalisis()))
    ]);

    const resultado = await analizarSintomasGroq(
        datos,
        undefined,
        simulacion.cliente
    );

    assert.deepEqual(resultado, crearAnalisis());
    assert.equal(simulacion.obtenerLlamadas(), 2);

});

// Prueba 5: limite de tokens
test("Groq reintenta cuando alcanza el limite de tokens", async () => {

    const simulacion = crearCliente([
        crearRespuesta("Respuesta incompleta", "length"),
        crearRespuesta(JSON.stringify(crearAnalisis()))
    ]);

    const resultado = await analizarSintomasGroq(
        datos,
        undefined,
        simulacion.cliente
    );

    assert.deepEqual(resultado, crearAnalisis());
    assert.equal(simulacion.obtenerLlamadas(), 2);

});

// Prueba 6: limitar los intentos
test("Groq no realiza mas de dos intentos", async () => {

    const simulacion = crearCliente([
        crearRespuesta("JSON incorrecto"),
        crearRespuesta("JSON incorrecto")
    ]);

    await assert.rejects(
        analizarSintomasGroq(
            datos,
            undefined,
            simulacion.cliente
        ),
        /después de dos intentos/
    );

    assert.equal(simulacion.obtenerLlamadas(), 2);

});

// Prueba 7: error de conexion
test("Groq no reintenta automaticamente errores de conexion", async () => {

    const simulacion = crearCliente([
        new Error("Error de conexion")
    ]);

    await assert.rejects(
        analizarSintomasGroq(
            datos,
            undefined,
            simulacion.cliente
        ),
        /Error de conexion/
    );

    assert.equal(simulacion.obtenerLlamadas(), 1);

});

// Prueba 8: cancelacion previa
test("Groq respeta una solicitud cancelada", async () => {

    const controller = new AbortController();

    controller.abort();

    const simulacion = crearCliente([]);

    await assert.rejects(
        analizarSintomasGroq(
            datos,
            controller.signal,
            simulacion.cliente
        ),
        /cancelada/
    );

    assert.equal(simulacion.obtenerLlamadas(), 0);

});

// Prueba 9: instrucciones de correccion
test("Groq incluye los errores detectados en el segundo intento", async () => {

    const incompleto = crearAnalisis();

    delete incompleto.conclusion;

    const simulacion = crearCliente([
        crearRespuesta(JSON.stringify(incompleto)),
        crearRespuesta(JSON.stringify(crearAnalisis()))
    ]);

    await analizarSintomasGroq(
        datos,
        undefined,
        simulacion.cliente
    );

    const segundoPrompt =
        simulacion.solicitudes[1].messages[1].content;

    assert.ok(
        segundoPrompt.includes("CORRECCIÓN OBLIGATORIA")
    );

    assert.ok(
        segundoPrompt.includes("La conclusión es obligatoria.")
    );

});

// Prueba 10: temperatura del segundo intento
test("Groq reduce la temperatura durante la recuperacion", async () => {

    const simulacion = crearCliente([
        crearRespuesta("JSON incorrecto"),
        crearRespuesta(JSON.stringify(crearAnalisis()))
    ]);

    await analizarSintomasGroq(
        datos,
        undefined,
        simulacion.cliente
    );

    assert.equal(
        simulacion.solicitudes[0].temperature,
        0.3
    );

    assert.equal(
        simulacion.solicitudes[1].temperature,
        0.1
    );

});