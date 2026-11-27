import { solicitarAPI } from "./apiService";

// Consultar todas las reservas
export async function listarReservas() {

    return solicitarAPI("/reservas");

}

// Consultar reservas de una motocicleta
export async function consultarReservasPorPlaca(placa) {

    return solicitarAPI(
        `/reservas/motocicleta/${encodeURIComponent(placa.trim().toUpperCase())}`
    );

}

// Consultar horarios disponibles
export async function consultarDisponibilidad(fecha) {

    if (!fecha) {

        throw new Error("Debes seleccionar una fecha.");

    }

    return solicitarAPI(
        `/reservas/disponibilidad?fecha=${encodeURIComponent(fecha)}`
    );

}

// Registrar una reserva
export async function registrarReserva(datos) {

    const reserva = {

        placa: datos.placa.trim().toUpperCase(),

        fecha: datos.fecha,

        hora: datos.hora,

        motivo: datos.motivo.trim()

    };

    if (
        !reserva.placa ||
        !reserva.fecha ||
        !reserva.hora ||
        !reserva.motivo
    ) {

        throw new Error(
            "Completa todos los campos de la reserva."
        );

    }

    if (reserva.motivo.length > 500) {

        throw new Error(
            "El motivo no puede superar los 500 caracteres."
        );

    }

    return solicitarAPI("/reservas", {

        method: "POST",

        body: JSON.stringify(reserva)

    });

}

// Cancelar una reserva
export async function cancelarReserva(id) {

    return solicitarAPI(

        `/reservas/${encodeURIComponent(id)}`,

        {
            method: "DELETE"
        }

    );

}