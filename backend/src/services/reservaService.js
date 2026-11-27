import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

import { obtenerMotocicletas } from "./motocicletaService.js";
import { ejecutarEscritura } from "../utils/coordinadorEscrituras.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rutaArchivo = path.join(
    __dirname,
    "../data/reservas.json"
);

const ZONA_HORARIA = "America/Bogota";

const HORARIOS = Array.from(
    { length: 10 },
    (_, indice) =>
        `${String(indice + 8).padStart(2, "0")}:00`
);

// Obtener fecha y hora actual de Colombia
function obtenerFechaHoraActual() {

    const partes = new Intl.DateTimeFormat("es-CO", {
        timeZone: ZONA_HORARIA,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
    }).formatToParts(new Date());

    const valores = Object.fromEntries(
        partes.map(parte => [
            parte.type,
            parte.value
        ])
    );

    return {
        fecha: `${valores.year}-${valores.month}-${valores.day}`,
        hora: `${valores.hour}:${valores.minute}:${valores.second}`
    };

}

// Normalizar placa
function normalizarPlaca(placa) {

    return placa.trim().toUpperCase();

}

// Consultar reservas
export async function obtenerReservas() {

    const contenido = await fs.readFile(
        rutaArchivo,
        "utf-8"
    );

    const reservas = JSON.parse(contenido);

    if (!Array.isArray(reservas)) {

        throw new Error(
            "El archivo de reservas tiene un formato inválido."
        );

    }

    return reservas;

}

// Guardar reservas
async function guardarReservas(reservas) {

    const rutaTemporal = `${rutaArchivo}.tmp`;

    await fs.writeFile(
        rutaTemporal,
        JSON.stringify(reservas, null, 4),
        "utf-8"
    );

    await fs.rename(rutaTemporal, rutaArchivo);

}

// Validar fecha
function validarFecha(fecha) {

    if (
        typeof fecha !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha)
    ) {

        throw new Error(
            "La fecha debe tener el formato AAAA-MM-DD"
        );

    }

    const fechaReserva = new Date(
        `${fecha}T12:00:00Z`
    );

    if (
        Number.isNaN(fechaReserva.getTime()) ||
        fechaReserva.toISOString().slice(0, 10) !== fecha
    ) {

        throw new Error(
            "La fecha seleccionada no es válida"
        );

    }

    const actual = obtenerFechaHoraActual();

    if (fecha < actual.fecha) {

        throw new Error(
            "No puedes reservar en una fecha pasada"
        );

    }

    if (fechaReserva.getUTCDay() === 0) {

        throw new Error(
            "El taller no atiende los domingos"
        );

    }

}

// Validar horario
function validarHorario(fecha, hora) {

    validarFecha(fecha);

    if (
        typeof hora !== "string" ||
        !HORARIOS.includes(hora)
    ) {

        throw new Error(
            "El horario de atención es de 08:00 a 18:00, con citas cada hora"
        );

    }

    const actual = obtenerFechaHoraActual();

    if (
        fecha === actual.fecha &&
        `${hora}:00` <= actual.hora
    ) {

        throw new Error(
            "No puedes reservar en una hora pasada"
        );

    }

}

// Consultar disponibilidad
export async function obtenerHorariosDisponibles(fecha) {

    validarFecha(fecha);

    const reservas = await obtenerReservas();

    const actual = obtenerFechaHoraActual();

    const horarios = HORARIOS.map(hora => {

        const ocupada = reservas.some(
            reserva =>
                reserva.fecha === fecha &&
                reserva.hora === hora &&
                reserva.estado === "Activa"
        );

        const pasada =
            fecha === actual.fecha &&
            `${hora}:00` <= actual.hora;

        return {

            hora,

            disponible: !ocupada && !pasada,

            motivo: pasada
                ? "Horario pasado"
                : ocupada
                    ? "Horario ocupado"
                    : "Disponible"

        };

    });

    return {

        fecha,

        zonaHoraria: ZONA_HORARIA,

        horarios,

        cantidadDisponibles: horarios.filter(
            horario => horario.disponible
        ).length

    };

}

// Crear reserva utilizando el coordinador compartido
export async function crearReserva(datos) {

    return ejecutarEscritura(async () => {

        validarHorario(datos.fecha, datos.hora);

        const reservas = await obtenerReservas();

        const motocicletas =
            await obtenerMotocicletas();

        const placaNormalizada =
            normalizarPlaca(datos.placa);

        const motocicletaExiste = motocicletas.find(
            moto =>
                normalizarPlaca(moto.placa) ===
                placaNormalizada
        );

        if (!motocicletaExiste) {

            throw new Error(
                "La motocicleta no está registrada"
            );

        }

        const horarioOcupado = reservas.some(
            reserva =>
                reserva.fecha === datos.fecha &&
                reserva.hora === datos.hora &&
                reserva.estado === "Activa"
        );

        if (horarioOcupado) {

            throw new Error(
                "El horario seleccionado ya está ocupado"
            );

        }

        // Verificar nuevamente el horario antes de guardar
        validarHorario(datos.fecha, datos.hora);

        const nuevaReserva = {

            id: randomUUID(),

            placa: placaNormalizada,

            fecha: datos.fecha,

            hora: datos.hora,

            motivo: datos.motivo.trim(),

            estado: "Activa",

            fechaCreacion: new Date().toISOString()

        };

        reservas.push(nuevaReserva);

        await guardarReservas(reservas);

        return nuevaReserva;

    });

}

// Buscar reservas por placa
export async function buscarReservasPorPlaca(placa) {

    const reservas = await obtenerReservas();

    const placaNormalizada =
        normalizarPlaca(placa);

    return reservas.filter(
        reserva =>
            normalizarPlaca(reserva.placa) ===
            placaNormalizada
    );

}

// Cancelar reserva
export async function cancelarReserva(id) {

    return ejecutarEscritura(async () => {

        const reservas = await obtenerReservas();

        const reserva = reservas.find(
            item => item.id === id
        );

        if (!reserva) {

            return null;

        }

        if (reserva.estado === "Cancelada") {

            throw new Error(
                "La reserva ya se encuentra cancelada"
            );

        }

        if (reserva.estado !== "Activa") {

            throw new Error(
                "Solo se pueden cancelar reservas activas"
            );

        }

        reserva.estado = "Cancelada";

        reserva.fechaCancelacion =
            new Date().toISOString();

        await guardarReservas(reservas);

        return reserva;

    });

}