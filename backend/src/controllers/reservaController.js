import {
    obtenerReservas,
    crearReserva,
    buscarReservasPorPlaca,
    cancelarReserva,
    obtenerHorariosDisponibles
} from "../services/reservaService.js";

// Listar todas las reservas
export async function listarReservas(req, res) {

    try {

        const reservas = await obtenerReservas();

        return res.status(200).json({

            mensaje: "Reservas consultadas correctamente",

            total: reservas.length,

            datos: reservas

        });

    } catch (error) {

        console.error(
            "Error al consultar reservas:",
            error.message
        );

        return res.status(500).json({

            mensaje: "Error interno al consultar las reservas"

        });

    }

}

// Consultar horarios disponibles
export async function consultarDisponibilidad(req, res) {

    try {

        const { fecha } = req.query;

        if (
            typeof fecha !== "string" ||
            !fecha.trim()
        ) {

            return res.status(400).json({

                mensaje: "Debes proporcionar una fecha válida"

            });

        }

        const disponibilidad =
            await obtenerHorariosDisponibles(
                fecha.trim()
            );

        return res.status(200).json({

            mensaje: "Disponibilidad consultada correctamente",

            datos: disponibilidad

        });

    } catch (error) {

        const mensaje = error.message;

        const errorValidacion =
            mensaje.includes("fecha") ||
            mensaje.includes("domingos");

        if (errorValidacion) {

            return res.status(400).json({

                mensaje

            });

        }

        console.error(
            "Error al consultar disponibilidad:",
            mensaje
        );

        return res.status(500).json({

            mensaje: "Error interno al consultar la disponibilidad"

        });

    }

}

// Registrar una reserva
export async function registrarReserva(req, res) {

    try {

        const {
            placa,
            fecha,
            hora,
            motivo
        } = req.body ?? {};

        const errores = [];

        if (
            typeof placa !== "string" ||
            !placa.trim()
        ) {

            errores.push("La placa es obligatoria.");

        }

        if (
            typeof fecha !== "string" ||
            !fecha.trim()
        ) {

            errores.push("La fecha es obligatoria.");

        }

        if (
            typeof hora !== "string" ||
            !hora.trim()
        ) {

            errores.push("La hora es obligatoria.");

        }

        if (
            typeof motivo !== "string" ||
            !motivo.trim()
        ) {

            errores.push("El motivo es obligatorio.");

        } else if (motivo.trim().length > 500) {

            errores.push(
                "El motivo no puede superar los 500 caracteres."
            );

        }

        if (errores.length > 0) {

            return res.status(400).json({

                mensaje: "Los datos de la reserva no son válidos",

                errores

            });

        }

        const nuevaReserva = await crearReserva({

            placa: placa.trim().toUpperCase(),

            fecha: fecha.trim(),

            hora: hora.trim(),

            motivo: motivo.trim()

        });

        return res.status(201).json({

            mensaje: "Reserva creada correctamente",

            datos: nuevaReserva

        });

    } catch (error) {

        const mensaje = error.message;

        if (
            mensaje === "La motocicleta no está registrada"
        ) {

            return res.status(404).json({

                mensaje

            });

        }

        if (mensaje.includes("ocupado")) {

            return res.status(409).json({

                mensaje

            });

        }

        if (
            mensaje.includes("fecha") ||
            mensaje.includes("hora") ||
            mensaje.includes("taller") ||
            mensaje.includes("horario")
        ) {

            return res.status(400).json({

                mensaje

            });

        }

        console.error(
            "Error al registrar reserva:",
            mensaje
        );

        return res.status(500).json({

            mensaje: "Error interno al registrar la reserva"

        });

    }

}

// Consultar reservas por placa
export async function consultarReservasPorPlaca(req, res) {

    try {

        const { placa } = req.params;

        if (!placa || !placa.trim()) {

            return res.status(400).json({

                mensaje: "Debes proporcionar una placa válida"

            });

        }

        const reservas =
            await buscarReservasPorPlaca(placa);

        return res.status(200).json({

            mensaje: "Consulta realizada correctamente",

            total: reservas.length,

            datos: reservas

        });

    } catch (error) {

        console.error(
            "Error al consultar reservas por placa:",
            error.message
        );

        return res.status(500).json({

            mensaje: "Error interno al consultar las reservas"

        });

    }

}

// Cancelar una reserva
export async function eliminarReserva(req, res) {

    try {

        const { id } = req.params;

        const reserva = await cancelarReserva(id);

        if (!reserva) {

            return res.status(404).json({

                mensaje: "No se encontró la reserva"

            });

        }

        return res.status(200).json({

            mensaje: "Reserva cancelada correctamente",

            datos: reserva

        });

    } catch (error) {

        const mensaje = error.message;

        if (
            mensaje === "La reserva ya se encuentra cancelada" ||
            mensaje === "Solo se pueden cancelar reservas activas"
        ) {

            return res.status(409).json({

                mensaje

            });

        }

        console.error(
            "Error al cancelar reserva:",
            mensaje
        );

        return res.status(500).json({

            mensaje: "Error interno al cancelar la reserva"

        });

    }

}