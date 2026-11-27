import test from "node:test";
import assert from "node:assert/strict";

import {
    protegerRecomendaciones,
    generarInformeProteccion
} from "../src/services/proteccionService.js";

// Crear un resultado valido de prueba
function crearResultado(recomendaciones = []) {

    return {
        estado: "correcto",
        tiempoRespuesta: 1500,

        analisis: {
            resumen: "Ruido metalico al acelerar.",

            posiblesCausas: [
                {
                    nombre: "Holgura de valvulas",
                    explicacion: "Posible desajuste mecanico."
                }
            ],

            revisionesUsuario: recomendaciones,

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
        }
    };
}

// Prueba 1: proteger recomendaciones originales
test("Sustituye las recomendaciones originales", () => {

    const proveedor = crearResultado([
        "Verificar el nivel de aceite.",
        "Inspeccionar el motor."
    ]);

    const resultado = protegerRecomendaciones(proveedor);

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.cantidadRestringidas, 2);
    assert.equal(resultado.recomendacionesUsuario.length, 4);

    assert.ok(
        !resultado.recomendacionesUsuario.includes(
            "Verificar el nivel de aceite."
        )
    );

});

// Prueba 2: bloquear pruebas de aceleracion
test("Restringe recomendaciones de aceleracion", () => {

    const proveedor = crearResultado([
        "Acelerar a fondo para comprobar el ruido."
    ]);

    const resultado = protegerRecomendaciones(proveedor);

    assert.equal(resultado.cantidadRestringidas, 1);
    assert.equal(resultado.cantidadAlertasUsuario, 1);

    assert.ok(
        !resultado.recomendacionesUsuario.includes(
            "Acelerar a fondo para comprobar el ruido."
        )
    );

});

// Prueba 3: bloquear desmontaje interno
test("Restringe recomendaciones de desmontaje", () => {

    const proveedor = crearResultado([
        "Desmontar el motor para identificar el ruido."
    ]);

    const resultado = protegerRecomendaciones(proveedor);

    assert.equal(resultado.cantidadAlertasUsuario, 1);
    assert.equal(resultado.requiereRevisionContenido, true);

    assert.ok(
        !resultado.recomendacionesUsuario.includes(
            "Desmontar el motor para identificar el ruido."
        )
    );

});

// Prueba 4: bloquear instrucciones sin alertas
test("Restringe instrucciones aunque el filtro no detecte alertas", () => {

    const proveedor = crearResultado([
        "Arrancar el motor y acelerar lentamente."
    ]);

    const resultado = protegerRecomendaciones(proveedor);

    assert.equal(resultado.cantidadAlertasUsuario, 0);
    assert.equal(resultado.cantidadRestringidas, 1);

    assert.ok(
        !resultado.recomendacionesUsuario.includes(
            "Arrancar el motor y acelerar lentamente."
        )
    );

});

// Prueba 5: proveedor no disponible
test("Controla el fallo de un proveedor", () => {

    const resultado = protegerRecomendaciones({
        estado: "error",
        mensaje: "Proveedor no disponible"
    });

    assert.equal(resultado.disponible, false);
    assert.equal(resultado.cantidadRestringidas, 0);
    assert.deepEqual(resultado.recomendacionesUsuario, []);

});

// Prueba 6: analisis invalido
test("Controla analisis con estructura invalida", () => {

    const resultado = protegerRecomendaciones({
        estado: "correcto",
        analisis: {
            resumen: "Analisis incompleto"
        }
    });

    assert.equal(resultado.disponible, false);
    assert.equal(resultado.contenidoVerificado, false);

});

// Prueba 7: informe completo
test("Genera un informe de proteccion para ambos proveedores", () => {

    const gemini = crearResultado([
        "Verificar el aceite.",
        "Arrancar el motor."
    ]);

    const groq = crearResultado([
        "Acelerar a fondo."
    ]);

    const resultado = generarInformeProteccion(gemini, groq);

    assert.equal(resultado.proteccionActiva, true);
    assert.equal(resultado.cantidadRestringidas, 3);

    assert.equal(resultado.gemini.disponible, true);
    assert.equal(resultado.groq.disponible, true);

    assert.equal(resultado.permitePruebasDeConduccion, false);
    assert.equal(resultado.permiteDesmontajeInterno, false);

});

// Prueba 8: proteccion con un proveedor disponible
test("Mantiene la proteccion cuando un proveedor falla", () => {

    const gemini = {
        estado: "error"
    };

    const groq = crearResultado([
        "Acelerar a fondo."
    ]);

    const resultado = generarInformeProteccion(gemini, groq);

    assert.equal(resultado.gemini.disponible, false);
    assert.equal(resultado.groq.disponible, true);
    assert.equal(resultado.proteccionActiva, true);
    assert.equal(resultado.cantidadRestringidas, 1);

});

// Prueba 9: ambos proveedores fallan
test("Mantiene las restricciones si ambos proveedores fallan", () => {

    const resultado = generarInformeProteccion(
        { estado: "error" },
        { estado: "error" }
    );

    assert.equal(resultado.proteccionActiva, true);
    assert.equal(resultado.cantidadRestringidas, 0);
    assert.equal(resultado.permitePruebasDeConduccion, false);
    assert.equal(resultado.permiteDesmontajeInterno, false);

});

// Prueba 10: conservar el analisis original
test("No modifica las recomendaciones originales del proveedor", () => {

    const proveedor = crearResultado([
        "Arrancar el motor y acelerar lentamente."
    ]);

    const original = structuredClone(proveedor);

    protegerRecomendaciones(proveedor);

    assert.deepEqual(proveedor, original);

});