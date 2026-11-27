import {
    obtenerMotocicletas,
    registrarMotocicleta,
    buscarMotocicletaPorPlaca,
    actualizarMotocicleta,
    eliminarMotocicleta
} from "../services/motocicletaService.js";

// Validar datos
function validarDatos(datos, requierePlaca = true) {

    const {
        placa,
        marca,
        modelo,
        anio,
        kilometraje
    } = datos ?? {};

    const errores = [];

    if (requierePlaca) {

        if (
            typeof placa !== "string" ||
            !placa.trim()
        ) {
            errores.push("La placa es obligatoria.");
        }

    }

    if (
        typeof marca !== "string" ||
        !marca.trim()
    ) {
        errores.push("La marca es obligatoria.");
    }

    if (
        typeof modelo !== "string" ||
        !modelo.trim()
    ) {
        errores.push("El modelo es obligatorio.");
    }

    if (
        anio == null ||
        !["number", "string"].includes(typeof anio) ||
        String(anio).trim() === "" ||
        !Number.isInteger(Number(anio)) ||
        Number(anio) < 1900 ||
        Number(anio) > new Date().getFullYear() + 1
    ) {
        errores.push(
            "El año de la motocicleta no es válido."
        );
    }

    if (
        kilometraje == null ||
        !["number", "string"].includes(typeof kilometraje) ||
        String(kilometraje).trim() === "" ||
        !Number.isFinite(Number(kilometraje)) ||
        Number(kilometraje) < 0
    ) {
        errores.push(
            "El kilometraje debe ser un número igual o mayor a cero."
        );
    }

    return errores;

}

// Listar motocicletas
export async function listarMotocicletas(req, res) {

    try {

        const motocicletas =
            await obtenerMotocicletas();

        return res.status(200).json({

            mensaje: "Motocicletas consultadas correctamente",

            total: motocicletas.length,

            datos: motocicletas

        });

    } catch (error) {

        console.error(
            "Error al consultar motocicletas:",
            error.message
        );

        return res.status(500).json({

            mensaje: "Error al consultar las motocicletas"

        });

    }

}

// Registrar motocicleta
export async function crearMotocicleta(req, res) {

    try {

        const datos = req.body ?? {};

        const errores = validarDatos(datos);

        if (errores.length > 0) {

            return res.status(400).json({

                mensaje: "Los datos de la motocicleta no son válidos",

                errores

            });

        }

        const nuevaMotocicleta =
            await registrarMotocicleta({

                placa: datos.placa.trim().toUpperCase(),

                marca: datos.marca.trim(),

                modelo: datos.modelo.trim(),

                anio: Number(datos.anio),

                kilometraje: Number(datos.kilometraje)

            });

        return res.status(201).json({

            mensaje: "Motocicleta registrada correctamente",

            datos: nuevaMotocicleta

        });

    } catch (error) {

        if (error.message.includes("Ya existe")) {

            return res.status(409).json({

                mensaje: error.message

            });

        }

        console.error(
            "Error al registrar motocicleta:",
            error.message
        );

        return res.status(500).json({

            mensaje: "Error al registrar la motocicleta"

        });

    }

}

// Consultar motocicleta por placa
export async function consultarMotocicleta(req, res) {

    try {

        const { placa } = req.params;

        const motocicleta =
            await buscarMotocicletaPorPlaca(placa);

        if (!motocicleta) {

            return res.status(404).json({

                mensaje: "No se encontró una motocicleta con esa placa"

            });

        }

        return res.status(200).json({

            mensaje: "Motocicleta encontrada",

            datos: motocicleta

        });

    } catch (error) {

        console.error(
            "Error al consultar motocicleta:",
            error.message
        );

        return res.status(500).json({

            mensaje: "Error al consultar la motocicleta"

        });

    }

}

// Editar motocicleta
export async function editarMotocicleta(req, res) {

    try {

        const { placa } = req.params;

        const datos = req.body ?? {};

        // Impedir cambios de placa
        if (
            Object.hasOwn(datos, "placa") &&
            (
                typeof datos.placa !== "string" ||
                datos.placa.trim().toUpperCase() !==
                placa.trim().toUpperCase()
            )
        ) {

            return res.status(400).json({

                mensaje: "No está permitido modificar la placa"

            });

        }

        const errores = validarDatos(datos, false);

        if (errores.length > 0) {

            return res.status(400).json({

                mensaje: "Los datos de la motocicleta no son válidos",

                errores

            });

        }

        const motocicleta =
            await actualizarMotocicleta(placa, {

                marca: datos.marca.trim(),

                modelo: datos.modelo.trim(),

                anio: Number(datos.anio),

                kilometraje: Number(datos.kilometraje)

            });

        if (!motocicleta) {

            return res.status(404).json({

                mensaje: "No se encontró una motocicleta con esa placa"

            });

        }

        return res.status(200).json({

            mensaje: "Motocicleta actualizada correctamente",

            datos: motocicleta

        });

    } catch (error) {

        console.error(
            "Error al actualizar motocicleta:",
            error.message
        );

        return res.status(500).json({

            mensaje: "Error al actualizar la motocicleta"

        });

    }

}

// Eliminar motocicleta
export async function borrarMotocicleta(req, res) {

    try {

        const { placa } = req.params;

        const motocicleta =
            await eliminarMotocicleta(placa);

        if (!motocicleta) {

            return res.status(404).json({

                mensaje: "No se encontró una motocicleta con esa placa"

            });

        }

        return res.status(200).json({

            mensaje: "Motocicleta eliminada correctamente",

            datos: motocicleta

        });

    } catch (error) {

        // Bloquear eliminacion con reservas activas
        if (error.code === "RESERVAS_ACTIVAS") {

            return res.status(409).json({

                codigo: "RESERVAS_ACTIVAS",

                mensaje: error.message

            });

        }

        console.error(
            "Error al eliminar motocicleta:",
            error.message
        );

        return res.status(500).json({

            mensaje: "Error al eliminar la motocicleta"

        });

    }

}