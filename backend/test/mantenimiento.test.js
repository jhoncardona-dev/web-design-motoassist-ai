import test from "node:test";
import assert from "node:assert/strict";
import { validarMantenimiento } from "../src/services/mantenimientoService.js";

test("valida y normaliza los datos requeridos de mantenimiento", () => {
    const actual = validarMantenimiento({ placa: "abc123", fecha: "2026-11-27", tipo: "Frenos", kilometraje: "12000", descripcion: "Inspección preventiva" });
    assert.equal(actual.placa, "ABC123");
    assert.equal(actual.kilometraje, 12000);
    assert.equal(actual.costo, null);
});

test("rechaza tipos de mantenimiento y costos fuera de rango", () => {
    assert.throws(() => validarMantenimiento({ placa: "ABC123", fecha: "2026-11-27", tipo: "Otro no permitido", kilometraje: 0, descripcion: "Servicio", costo: -1 }), /tipo de mantenimiento no es válido/);
});

test("rechaza fechas inválidas, kilometraje fraccionario y descripción ausente", () => {
    assert.throws(() => validarMantenimiento({ placa: "ABC123", fecha: "27/11/2026", tipo: "Otros", kilometraje: 1.5, descripcion: "" }), /fecha no es válida/);
});

test("rechaza fechas de calendario inexistentes", () => {
    assert.throws(() => validarMantenimiento({ placa: "ABC123", fecha: "2026-02-31", tipo: "Otros", kilometraje: 0, descripcion: "Servicio" }), /fecha no es válida/);
});
