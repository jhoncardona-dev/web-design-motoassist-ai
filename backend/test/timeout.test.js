import test from "node:test";
import assert from "node:assert/strict";

// Simular un proveedor lento
function proveedorLento() {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve("Análisis completado");
        }, 5000);
    });
}

// Simular un proveedor rápido
function proveedorRapido() {
    return Promise.resolve("Análisis completado");
}

// Simular nuestro mecanismo de timeout
async function ejecutarConTimeout(funcion, limite) {

    let temporizador;

    try {

        const timeout = new Promise((_, reject) => {
            temporizador = setTimeout(() => {
                reject(new Error("Tiempo de espera agotado"));
            }, limite);
        });

        return await Promise.race([
            funcion(),
            timeout
        ]);

    } finally {

        clearTimeout(temporizador);

    }
}

// Prueba 1: proveedor demasiado lento
test("El timeout detiene la espera de un proveedor lento", async () => {

    await assert.rejects(
        ejecutarConTimeout(proveedorLento, 1000),
        {
            message: "Tiempo de espera agotado"
        }
    );

});

// Prueba 2: proveedor rápido
test("Un proveedor rápido responde correctamente", async () => {

    const resultado = await ejecutarConTimeout(
        proveedorRapido,
        1000
    );

    assert.equal(resultado, "Análisis completado");

});