import test from "node:test";
import assert from "node:assert/strict";
import { construirTablasReporte } from "../src/services/googleSheetsService.js";

test("construye cuatro tablas Sheets con placas anonimizadas y sin texto de síntomas", () => {
    const tablas = construirTablasReporte({
        motos: [{ placa: "ABC123", marca: "Marca", modelo: "Modelo", anio: 2020, kilometraje: 100 }],
        reservas: [{ id: "r1", placa: "ABC123", fecha: "2026-11-27", hora: "08:00", estado: "Activa", motivo: "texto que no debe exportarse" }],
        mantenimientos: [{ id: "m1", placa: "ABC123", fecha: "2026-11-27", tipo: "Frenos", kilometraje: 100, descripcion: "dato privado que no debe exportarse" }],
        historial: [{ id: "d1", fecha: "2026-11-27", motocicleta: { marca: "Marca", modelo: "Modelo" }, nivelRiesgo: "bajo", proveedoresDisponibles: 1, requiereRevisionProfesional: true, sintomas: "dato que no debe exportarse" }]
    });
    assert.equal(tablas.length, 4);
    assert.equal(tablas[0].values[1][0], "MOTO-001");
    assert.equal(tablas[1].values[1][1], "MOTO-001");
    assert.equal(JSON.stringify(tablas).includes("ABC123"), false);
    assert.equal(JSON.stringify(tablas).includes("dato que no debe exportarse"), false);
    assert.equal(JSON.stringify(tablas).includes("texto que no debe exportarse"), false);
});
