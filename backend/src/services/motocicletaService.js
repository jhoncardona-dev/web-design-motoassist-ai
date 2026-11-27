import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

import { ejecutarEscritura } from "../utils/coordinadorEscrituras.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Archivos de almacenamiento
const rutaArchivo = path.join(
    __dirname,
    "../data/motocicletas.json"
);

const rutaReservas = path.join(
    __dirname,
    "../data/reservas.json"
);

// Normalizar placa
function normalizarPlaca(placa) {

    return placa.trim().toUpperCase();

}

// Consultar motocicletas
export async function obtenerMotocicletas() {

    const contenido = await fs.readFile(
        rutaArchivo,
        "utf-8"
    );

    const motocicletas = JSON.parse(contenido);

    if (!Array.isArray(motocicletas)) {

        throw new Error(
            "El archivo de motocicletas tiene un formato inválido."
        );

    }

    return motocicletas;

}

// Guardar motocicletas
async function guardarMotocicletas(motocicletas) {

    const rutaTemporal = `${rutaArchivo}.tmp`;

    await fs.writeFile(

        rutaTemporal,

        JSON.stringify(motocicletas, null, 4),

        "utf-8"

    );

    await fs.rename(rutaTemporal, rutaArchivo);

}

// Verificar reservas activas
async function tieneReservasActivas(placa) {

    const contenido = await fs.readFile(
        rutaReservas,
        "utf-8"
    );

    const reservas = JSON.parse(contenido);

    if (!Array.isArray(reservas)) {

        throw new Error(
            "El archivo de reservas tiene un formato inválido."
        );

    }

    const placaNormalizada = normalizarPlaca(placa);

    return reservas.some(

        reserva =>

            normalizarPlaca(reserva.placa) ===
                placaNormalizada &&

            reserva.estado === "Activa"

    );

}

// Registrar motocicleta
export async function registrarMotocicleta(datos) {

    return ejecutarEscritura(async () => {

        const motocicletas =
            await obtenerMotocicletas();

        const placaNormalizada =
            normalizarPlaca(datos.placa);

        const placaExiste = motocicletas.some(

            moto =>
                normalizarPlaca(moto.placa) ===
                placaNormalizada

        );

        if (placaExiste) {

            throw new Error(
                "Ya existe una motocicleta con esa placa."
            );

        }

        const nuevaMotocicleta = {

            id: randomUUID(),

            placa: placaNormalizada,

            marca: datos.marca.trim(),

            modelo: datos.modelo.trim(),

            anio: Number(datos.anio),

            kilometraje: Number(datos.kilometraje)

        };

        motocicletas.push(nuevaMotocicleta);

        await guardarMotocicletas(motocicletas);

        return nuevaMotocicleta;

    });

}

// Buscar motocicleta por placa
export async function buscarMotocicletaPorPlaca(placa) {

    const motocicletas =
        await obtenerMotocicletas();

    const placaNormalizada =
        normalizarPlaca(placa);

    return motocicletas.find(

        moto =>
            normalizarPlaca(moto.placa) ===
            placaNormalizada

    ) ?? null;

}

// Actualizar motocicleta
export async function actualizarMotocicleta(placa, datos) {

    return ejecutarEscritura(async () => {

        const motocicletas =
            await obtenerMotocicletas();

        const placaNormalizada =
            normalizarPlaca(placa);

        const indice = motocicletas.findIndex(

            moto =>
                normalizarPlaca(moto.placa) ===
                placaNormalizada

        );

        if (indice === -1) {

            return null;

        }

        const motocicletaActualizada = {

            ...motocicletas[indice],

            marca: datos.marca.trim(),

            modelo: datos.modelo.trim(),

            anio: Number(datos.anio),

            kilometraje: Number(datos.kilometraje)

        };

        motocicletas[indice] =
            motocicletaActualizada;

        await guardarMotocicletas(motocicletas);

        return motocicletaActualizada;

    });

}

// Eliminar motocicleta
export async function eliminarMotocicleta(placa) {

    return ejecutarEscritura(async () => {

        const motocicletas =
            await obtenerMotocicletas();

        const placaNormalizada =
            normalizarPlaca(placa);

        const indice = motocicletas.findIndex(

            moto =>
                normalizarPlaca(moto.placa) ===
                placaNormalizada

        );

        if (indice === -1) {

            return null;

        }

        // Impedir la eliminacion con reservas activas
        const reservasActivas =
            await tieneReservasActivas(placaNormalizada);

        if (reservasActivas) {

            const error = new Error(
                "No puedes eliminar una motocicleta que tiene reservas activas. Cancela primero sus reservas."
            );

            error.code = "RESERVAS_ACTIVAS";

            throw error;

        }

        const motocicletaEliminada =
            motocicletas[indice];

        motocicletas.splice(indice, 1);

        await guardarMotocicletas(motocicletas);

        return motocicletaEliminada;

    });

}