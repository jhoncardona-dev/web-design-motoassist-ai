import test from "node:test";
import assert from "node:assert/strict";

import {
    determinarRiesgoCombinado,
    unificarAdvertencias,
    generarInformeSeguridad
} from "../src/services/seguridadService.js";

// Crear un análisis válido de prueba
function crearResultado(
    nivelRiesgo,
    advertencias = ["Acudir a un mecanico profesional."]
) {

    return {
        estado: "correcto",
        tiempoRespuesta: 1500,

        analisis: {
            resumen: "Ruido metalico en el motor.",

            posiblesCausas: [
                {
                    nombre: "Holgura de valvulas",
                    explicacion: "Posible desajuste mecanico."
                }
            ],

            revisionesUsuario: [
                "Comprobar el nivel de aceite segun el manual."
            ],

            revisionesMecanico: [
                "Inspeccionar el tren de valvulas."
            ],

            nivelRiesgo,

            justificacionRiesgo:
                "Se requiere una inspeccion profesional.",

            advertenciasSeguridad: advertencias,

            preguntasAdicionales: [
                "¿Cuando comenzo el ruido?"
            ],

            conclusion:
                "Solicitar una revision profesional."
        }
    };
}

// Prueba 1: prioridad del riesgo alto
test("El riesgo alto tiene prioridad sobre el bajo", () => {

    assert.equal(
        determinarRiesgoCombinado(["alto", "bajo"]),
        "alto"
    );

});

// Prueba 2: alto frente a indeterminado
test("El riesgo alto tiene prioridad sobre el indeterminado", () => {

    assert.equal(
        determinarRiesgoCombinado(["alto", "indeterminado"]),
        "alto"
    );

});

// Prueba 3: riesgo medio
test("El riesgo medio tiene prioridad sobre el bajo", () => {

    assert.equal(
        determinarRiesgoCombinado(["medio", "bajo"]),
        "medio"
    );

});

// Prueba 4: riesgo indeterminado
test("Conserva la incertidumbre frente a un riesgo bajo", () => {

    assert.equal(
        determinarRiesgoCombinado(["bajo", "indeterminado"]),
        "indeterminado"
    );

});

// Prueba 5: ambos riesgos bajos
test("Reconoce dos clasificaciones de riesgo bajo", () => {

    assert.equal(
        determinarRiesgoCombinado(["bajo", "bajo"]),
        "bajo"
    );

});

// Prueba 6: ausencia de niveles
test("Devuelve riesgo indeterminado cuando no hay datos", () => {

    assert.equal(
        determinarRiesgoCombinado([]),
        "indeterminado"
    );

});

// Prueba 7: advertencias duplicadas
test("Elimina advertencias repetidas", () => {

    const resultado = unificarAdvertencias([
        "No conducir la motocicleta.",
        "No conducir la motocicleta.",
        "Acudir a un mecanico."
    ]);

    assert.equal(resultado.length, 2);

});

// Prueba 8: diferencias de escritura
test("Reconoce advertencias con diferencias de escritura", () => {

    const resultado = unificarAdvertencias([
        "Acudir a un mecánico.",
        "ACUDIR A UN MECANICO!",
        "  Acudir a un mecanico  "
    ]);

    assert.equal(resultado.length, 1);

});

// Prueba 9: informe completo
test("Genera un informe con ambos proveedores disponibles", () => {

    const gemini = crearResultado("alto");

    const groq = crearResultado("medio");

    const resultado = generarInformeSeguridad(gemini, groq);

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.analisisParcial, false);
    assert.equal(resultado.cantidadProveedores, 2);
    assert.equal(resultado.nivelRiesgo, "alto");
    assert.equal(resultado.existeDiferenciaRiesgo, true);
    assert.equal(resultado.requiereRevisionProfesional, true);
    assert.equal(resultado.advertenciasProveedores.length, 1);

    assert.ok(
        resultado.recomendacion.includes("Suspenda")
    );

});

// Prueba 10: análisis parcial
test("Genera un informe parcial cuando un proveedor falla", () => {

    const gemini = {
        estado: "error",
        mensaje: "Tiempo de espera agotado"
    };

    const groq = crearResultado("medio");

    const resultado = generarInformeSeguridad(gemini, groq);

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.analisisParcial, true);
    assert.equal(resultado.cantidadProveedores, 1);
    assert.equal(resultado.nivelRiesgo, "medio");
    assert.equal(resultado.existeDiferenciaRiesgo, false);

});

// Prueba 11: ambos proveedores fallan
test("Mantiene recomendaciones preventivas si ambos fallan", () => {

    const gemini = {
        estado: "error"
    };

    const groq = {
        estado: "error"
    };

    const resultado = generarInformeSeguridad(gemini, groq);

    assert.equal(resultado.disponible, false);
    assert.equal(resultado.analisisParcial, false);
    assert.equal(resultado.cantidadProveedores, 0);
    assert.equal(resultado.nivelRiesgo, "indeterminado");
    assert.equal(resultado.requiereRevisionProfesional, true);

    assert.ok(resultado.recomendacion.length > 0);
    assert.ok(resultado.advertenciasSistema.length > 0);

    assert.deepEqual(
        resultado.advertenciasProveedores,
        []
    );

});

// Prueba 12: análisis inválido
test("Descarta analisis con estructuras invalidas", () => {

    const gemini = {
        estado: "correcto",

        analisis: {
            nivelRiesgo: "bajo"
        }
    };

    const groq = crearResultado("alto");

    const resultado = generarInformeSeguridad(gemini, groq);

    assert.equal(resultado.disponible, true);
    assert.equal(resultado.analisisParcial, true);
    assert.equal(resultado.cantidadProveedores, 1);
    assert.equal(resultado.nivelRiesgo, "alto");

});