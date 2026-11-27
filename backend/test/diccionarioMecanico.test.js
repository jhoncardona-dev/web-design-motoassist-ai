import test from "node:test";
import assert from "node:assert/strict";

import {
    clasificarCausa
} from "../src/services/coincidenciasService.js";

// Casos de prueba para las 16 categorias mecanicas
const casos = [
    ["Desgaste en el sistema de distribución", "distribucion"],
    ["Holgura excesiva en válvulas", "valvulas"],
    ["Desgaste de pistones", "pistonCilindro"],
    ["Desgaste de rodamientos de biela", "bielaCiguenal"],
    ["Combustible de bajo octanaje", "combustion"],
    ["Baja presión de aceite", "lubricacion"],
    ["Desgaste del kit de arrastre", "transmision"],
    ["Falla en la bujía", "encendido"],
    ["Sobrecalentamiento del motor", "refrigeracion"],
    ["Protector térmico del escape suelto", "escape"],
    ["Inyector obstruido", "alimentacion"],
    ["Batería descargada", "sistemaElectrico"],
    ["Desgaste de pastillas de freno", "frenos"],
    ["Fuga en los retenes de horquilla", "suspension"],
    ["Rodamientos de dirección desgastados", "direccion"],
    ["Neumáticos deteriorados", "ruedas"]
];

// Ejecutar una prueba por cada categoria
for (const [nombre, categoria] of casos) {

    test(`Reconoce la categoria: ${categoria}`, () => {

        const resultado = clasificarCausa({
            nombre
        });

        assert.ok(
            resultado.includes(categoria),
            `No se reconocio la categoria ${categoria}`
        );

    });

}

// Comprobar que no se confundan palabras similares
test("No confunde piston con pistoneo", () => {

    const resultado = clasificarCausa({
        nombre: "Pistoneo durante la aceleracion"
    });

    assert.ok(resultado.includes("combustion"));
    assert.ok(!resultado.includes("pistonCilindro"));

});

// Comprobar causas desconocidas
test("No asigna categorias a causas desconocidas", () => {

    const resultado = clasificarCausa({
        nombre: "Problema sin identificar"
    });

    assert.deepEqual(resultado, []);

});

// Comprobar regionalismos colombianos
test("Reconoce el termino colombiano exosto", () => {

    const resultado = clasificarCausa({
        nombre: "Exosto suelto"
    });

    assert.ok(resultado.includes("escape"));

});

// Comprobar varias categorias en una causa
test("Reconoce multiples sistemas mecanicos", () => {

    const resultado = clasificarCausa({
        nombre: "Desgaste de valvulas y cadena de distribucion"
    });

    assert.ok(resultado.includes("valvulas"));
    assert.ok(resultado.includes("distribucion"));

});