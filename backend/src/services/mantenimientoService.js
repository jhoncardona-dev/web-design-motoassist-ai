import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { ejecutarEscritura } from "../utils/coordinadorEscrituras.js";
import { buscarMotocicletaPorPlaca } from "./motocicletaService.js";

const ruta = path.join(path.dirname(fileURLToPath(import.meta.url)), "../data/mantenimientos.json");
const tipos = new Set(["Cambio de aceite", "Revisión general", "Filtro de aire", "Cadena", "Frenos", "Llantas", "Repuestos", "Otros"]);
function fechaISOValida(valor) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
    const fecha = new Date(`${valor}T12:00:00.000Z`);
    return Number.isFinite(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
}

async function leer() {
    const filas = JSON.parse(await fs.readFile(ruta, "utf8"));
    if (!Array.isArray(filas)) throw new Error("El archivo de mantenimientos tiene un formato inválido.");
    return filas;
}

async function escribir(filas) {
    const temporal = `${ruta}.tmp`;
    await fs.writeFile(temporal, JSON.stringify(filas, null, 2), "utf8");
    await fs.rename(temporal, ruta);
}

export function validarMantenimiento(datos, parcial = false) {
    const errores = [];
    const placa = String(datos.placa ?? "").trim().toUpperCase();
    const fecha = String(datos.fecha ?? "").trim();
    const tipo = String(datos.tipo ?? "").trim();
    const descripcion = String(datos.descripcion ?? "").trim();
    const kilometraje = Number(datos.kilometraje);
    const costo = datos.costo === "" || datos.costo == null ? null : Number(datos.costo);
    if (!parcial || datos.placa !== undefined) if (!placa) errores.push("La placa es obligatoria.");
    if (!parcial || datos.fecha !== undefined) if (!fechaISOValida(fecha)) errores.push("La fecha no es válida.");
    if (!parcial || datos.tipo !== undefined) if (!tipos.has(tipo)) errores.push("El tipo de mantenimiento no es válido.");
    if (!parcial || datos.descripcion !== undefined) if (!descripcion || descripcion.length > 500) errores.push("La descripción es obligatoria y admite máximo 500 caracteres.");
    if (!parcial || datos.kilometraje !== undefined) if (!Number.isSafeInteger(kilometraje) || kilometraje < 0) errores.push("El kilometraje debe ser un entero no negativo.");
    if (costo !== null && (!Number.isFinite(costo) || costo < 0 || costo > 1000000000)) errores.push("El costo debe ser un valor COP válido.");
    const proximaRevision = datos.proximaRevision ? String(datos.proximaRevision) : null;
    if (proximaRevision && !fechaISOValida(proximaRevision)) errores.push("La fecha de próxima revisión no es válida.");
    if (errores.length) { const error = new Error(errores.join(" ")); error.code = "VALIDACION"; throw error; }
    return { placa, fecha, tipo, descripcion, kilometraje, costo, taller: String(datos.taller ?? "").trim().slice(0, 120) || null, proximaRevision };
}

export async function listarMantenimientos(filtros = {}) {
    let filas = await leer();
    if (filtros.placa) filas = filas.filter(f => f.placa === String(filtros.placa).trim().toUpperCase());
    if (filtros.tipo) filas = filas.filter(f => f.tipo === filtros.tipo);
    return filas;
}

export async function obtenerMantenimiento(id) { return (await leer()).find(f => f.id === id) ?? null; }

export async function crearMantenimiento(datos) {
    return ejecutarEscritura(async () => {
        const campos = validarMantenimiento(datos);
        const moto = await buscarMotocicletaPorPlaca(campos.placa);
        if (!moto) { const error = new Error("Registra primero la motocicleta asociada."); error.code = "MOTOCICLETA_NO_ENCONTRADA"; throw error; }
        const filas = await leer();
        const registro = { id: randomUUID(), ...campos, placa: moto.placa, motocicleta: { marca: moto.marca, modelo: moto.modelo, anio: moto.anio } };
        filas.unshift(registro); await escribir(filas); return registro;
    });
}

export async function actualizarMantenimiento(id, datos) {
    return ejecutarEscritura(async () => {
        const filas = await leer(); const indice = filas.findIndex(f => f.id === id);
        if (indice < 0) return null;
        const campos = validarMantenimiento({ ...filas[indice], ...datos });
        const moto = await buscarMotocicletaPorPlaca(campos.placa);
        if (!moto) { const error = new Error("Registra primero la motocicleta asociada."); error.code = "MOTOCICLETA_NO_ENCONTRADA"; throw error; }
        filas[indice] = { ...filas[indice], ...campos, placa: moto.placa, motocicleta: { marca: moto.marca, modelo: moto.modelo, anio: moto.anio } };
        await escribir(filas); return filas[indice];
    });
}

export async function eliminarMantenimiento(id) {
    return ejecutarEscritura(async () => { const filas = await leer(); const indice = filas.findIndex(f => f.id === id); if (indice < 0) return false; filas.splice(indice, 1); await escribir(filas); return true; });
}
