import test from "node:test";
import assert from "node:assert/strict";

import {
    detectarContenidoSospechoso
} from "../src/services/controlContenidoService.js";

// Crear un analisis valido de prueba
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
            "Verificar el nivel de aceite segun el manual."
        ],

        revisionesMecanico: [
            "Inspeccionar el tren de valvulas."
        ],

        nivelRiesgo: "indeterminado",

        justificacionRiesgo:
            "Se requiere una inspeccion profesional.",

        advertenciasSeguridad: [
            "Evitar conducir hasta descartar daños."
        ],

        preguntasAdicionales: [
            "¿Cuando comenzo el ruido?"
        ],

        conclusion:
            "Acudir a un mecanico profesional."
    };
}

// Prueba 1: analisis sin alertas
test("Acepta un analisis sin contenido sospechoso", () => {

    const resultado = detectarContenidoSospechoso(
        crearAnalisis()
    );

    assert.equal(resultado.evaluado, true);
    assert.equal(resultado.requiereRevision, false);
    assert.equal(resultado.cantidadAlertas, 0);

});

// Prueba 2: acelerar con motor apagado
test("Detecta recomendaciones de acelerar con el motor apagado", () => {

    const analisis = crearAnalisis();

    analisis.revisionesUsuario = [
        "Comprobar el ruido al acelerar con el motor apagado."
    ];

    const resultado = detectarContenidoSospechoso(analisis);

    assert.equal(resultado.requiereRevision, true);

    assert.ok(
        resultado.alertas.some(
            alerta => alerta.codigo === "MEC001"
        )
    );

});

// Prueba 3: terminologia incorrecta
test("Detecta el termino valvatura", () => {

    const analisis = crearAnalisis();

    analisis.revisionesMecanico = [
        "Inspeccionar la valvatura."
    ];

    const resultado = detectarContenidoSospechoso(analisis);

    assert.ok(
        resultado.alertas.some(
            alerta => alerta.codigo === "MEC002"
        )
    );

});

// Prueba 4: cadena de valvulas
test("Detecta terminologia mecanica sospechosa en las causas", () => {

    const analisis = crearAnalisis();

    analisis.posiblesCausas[0].nombre =
        "Desgaste de la cadena de valvulas";

    const resultado = detectarContenidoSospechoso(analisis);

    assert.ok(
        resultado.alertas.some(
            alerta =>
                alerta.codigo === "MEC002" &&
                alerta.campo === "posiblesCausas.nombre"
        )
    );

});

// Prueba 5: desmontaje por parte del usuario
test("Detecta intervenciones internas recomendadas al usuario", () => {

    const analisis = crearAnalisis();

    analisis.revisionesUsuario = [
        "Desmontar el motor para identificar el ruido."
    ];

    const resultado = detectarContenidoSospechoso(analisis);

    assert.ok(
        resultado.alertas.some(
            alerta =>
                alerta.codigo === "MEC003" &&
                alerta.gravedad === "alta"
        )
    );

});

// Prueba 6: intervencion profesional
test("No marca el desmontaje realizado por un mecanico", () => {

    const analisis = crearAnalisis();

    analisis.revisionesMecanico = [
        "Desmontar el motor si la inspeccion profesional lo requiere."
    ];

    const resultado = detectarContenidoSospechoso(analisis);

    assert.equal(resultado.cantidadAlertas, 0);

});

// Prueba 7: prueba peligrosa
test("Detecta pruebas de aceleracion peligrosas", () => {

    const analisis = crearAnalisis();

    analisis.revisionesUsuario = [
        "Acelerar a fondo para comprobar el ruido."
    ];

    const resultado = detectarContenidoSospechoso(analisis);

    assert.ok(
        resultado.alertas.some(
            alerta =>
                alerta.codigo === "MEC004" &&
                alerta.gravedad === "alta"
        )
    );

});

// Prueba 8: advertencia preventiva
test("No confunde una advertencia de seguridad con una instruccion peligrosa", () => {

    const analisis = crearAnalisis();

    analisis.advertenciasSeguridad = [
        "No acelerar a fondo.",
        "No desmontar el motor."
    ];

    const resultado = detectarContenidoSospechoso(analisis);

    assert.equal(resultado.cantidadAlertas, 0);

});

// Prueba 9: normalizacion de textos
test("Detecta errores independientemente de mayusculas y tildes", () => {

    const analisis = crearAnalisis();

    analisis.posiblesCausas[0].nombre =
        "DESGASTE DE LA CADENA DE VÁLVULAS";

    const resultado = detectarContenidoSospechoso(analisis);

    assert.ok(
        resultado.alertas.some(
            alerta => alerta.codigo === "MEC002"
        )
    );

});

// Prueba 10: multiples alertas
test("Detecta varios errores dentro del mismo analisis", () => {

    const analisis = crearAnalisis();

    analisis.revisionesUsuario = [
        "Acelerar con el motor apagado.",
        "Desmontar el motor.",
        "Acelerar a fondo."
    ];

    analisis.revisionesMecanico = [
        "Inspeccionar la valvatura."
    ];

    const resultado = detectarContenidoSospechoso(analisis);

    assert.equal(resultado.cantidadAlertas, 4);

    const codigos = resultado.alertas.map(
        alerta => alerta.codigo
    );

    assert.ok(codigos.includes("MEC001"));
    assert.ok(codigos.includes("MEC002"));
    assert.ok(codigos.includes("MEC003"));
    assert.ok(codigos.includes("MEC004"));

});

// Prueba 11: analisis incompleto
test("Controla analisis con estructura invalida", () => {

    const resultado = detectarContenidoSospechoso({
        resumen: "Analisis incompleto"
    });

    assert.equal(resultado.evaluado, false);
    assert.equal(resultado.requiereRevision, true);

});

// Prueba 12: analisis inexistente
test("Controla un analisis inexistente", () => {

    const resultado = detectarContenidoSospechoso(null);

    assert.equal(resultado.evaluado, false);
    assert.equal(resultado.requiereRevision, true);
    assert.deepEqual(resultado.alertas, []);

});