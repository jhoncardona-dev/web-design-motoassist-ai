import test from "node:test";
import assert from "node:assert/strict";

import {
    ejecutarProveedor
} from "../src/services/comparacionService.js";

// Datos de la motocicleta
const datos = {
    marca: "Honda",
    modelo: "CB190R",
    anio: 2023,
    kilometraje: 15000,
    sintomas: "Ruido metalico al acelerar"
};

// Crear un análisis JSON válido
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
            "Comprobar el nivel de aceite según el manual."
        ],

        revisionesMecanico: [
            "Inspeccionar el sistema de distribución."
        ],

        nivelRiesgo: "indeterminado",

        justificacionRiesgo:
            "Se requiere una inspección profesional.",

        advertenciasSeguridad: [
            "No utilizar la motocicleta hasta descartar una falla peligrosa."
        ],

        preguntasAdicionales: [
            "¿El ruido aumenta cuando el motor está caliente?"
        ],

        conclusion:
            "Acudir a un taller especializado."
    };
}

// Prueba 1: proveedor exitoso
test("Acepta un proveedor con JSON valido", async () => {

    const analisis = crearAnalisisValido();

    const proveedor = async () => analisis;

    const resultado = await ejecutarProveedor(
        "Proveedor de prueba",
        proveedor,
        datos,
        1000
    );

    assert.equal(resultado.estado, "correcto");
    assert.deepEqual(resultado.analisis, analisis);

});

// Prueba 2: activar timeout
test("El proveedor lento supera el limite de espera", async () => {

    const proveedor = () => {
        return new Promise(() => {});
    };

    const resultado = await ejecutarProveedor(
        "Proveedor lento",
        proveedor,
        datos,
        100
    );

    assert.equal(resultado.estado, "error");

    assert.match(
        resultado.mensaje,
        /tiempo máximo de espera/
    );

});

// Prueba 3: comprobar cancelación
test("AbortController cancela la operacion", async () => {

    let cancelado = false;

    const proveedor = (datos, signal) => {

        return new Promise((resolve, reject) => {

            signal.addEventListener("abort", () => {

                cancelado = true;

                reject(new Error("Operacion cancelada"));

            }, { once: true });

        });

    };

    const resultado = await ejecutarProveedor(
        "Proveedor cancelable",
        proveedor,
        datos,
        100
    );

    assert.equal(resultado.estado, "error");
    assert.equal(cancelado, true);

});

// Prueba 4: controlar errores
test("El sistema controla los errores del proveedor", async () => {

    const proveedor = async () => {
        throw new Error("Servicio no disponible");
    };

    const resultado = await ejecutarProveedor(
        "Proveedor con error",
        proveedor,
        datos,
        1000
    );

    assert.equal(resultado.estado, "error");

    assert.equal(
        resultado.mensaje,
        "Servicio no disponible"
    );

});

// Prueba 5: rechazar respuesta vacía
test("Rechaza una respuesta vacia", async () => {

    const proveedor = async () => "";

    const resultado = await ejecutarProveedor(
        "Proveedor sin respuesta",
        proveedor,
        datos,
        1000
    );

    assert.equal(resultado.estado, "error");

});

// Prueba 6: rechazar texto sin estructura
test("Rechaza un analisis en formato texto", async () => {

    const proveedor = async () => {
        return "El motor presenta un ruido metalico.";
    };

    const resultado = await ejecutarProveedor(
        "Proveedor de texto",
        proveedor,
        datos,
        1000
    );

    assert.equal(resultado.estado, "error");

});

// Prueba 7: rechazar JSON incompleto
test("Rechaza un objeto JSON incompleto", async () => {

    const proveedor = async () => ({
        resumen: "Ruido metalico al acelerar"
    });

    const resultado = await ejecutarProveedor(
        "Proveedor incompleto",
        proveedor,
        datos,
        1000
    );

    assert.equal(resultado.estado, "error");

});

// Prueba 8: rechazar análisis sin seguridad
test("Rechaza un analisis sin advertencias de seguridad", async () => {

    const analisis = crearAnalisisValido();

    analisis.advertenciasSeguridad = [];

    const proveedor = async () => analisis;

    const resultado = await ejecutarProveedor(
        "Proveedor sin advertencias",
        proveedor,
        datos,
        1000
    );

    assert.equal(resultado.estado, "error");

});