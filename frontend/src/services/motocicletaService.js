import { solicitarAPI } from "./apiService";

// Consultar todas las motocicletas
export async function listarMotocicletas() {

    return solicitarAPI("/motocicletas", {

        method: "GET"

    });

}

// Consultar una motocicleta por placa
export async function consultarMotocicleta(placa) {

    return solicitarAPI(
        `/motocicletas/${encodeURIComponent(placa)}`,
        {
            method: "GET"
        }
    );

}

// Preparar los datos antes de enviarlos
function prepararDatos(datos) {

    const marca = datos.marca.trim();

    const modelo = datos.modelo.trim();

    if (!marca || !modelo) {

        throw new Error(
            "La marca y el modelo son obligatorios."
        );

    }

    const anio = Number(datos.anio);

    const kilometraje = Number(datos.kilometraje);

    if (
        datos.anio == null ||
        String(datos.anio).trim() === "" ||
        !Number.isInteger(anio) ||
        anio < 1900 ||
        anio > new Date().getFullYear() + 1
    ) {

        throw new Error(
            "El año de la motocicleta no es válido."
        );

    }

    if (
        datos.kilometraje == null ||
        String(datos.kilometraje).trim() === "" ||
        !Number.isFinite(kilometraje) ||
        kilometraje < 0
    ) {

        throw new Error(
            "El kilometraje debe ser igual o mayor a cero."
        );

    }

    return {

        marca,

        modelo,

        anio,

        kilometraje

    };

}

// Registrar motocicleta
export async function registrarMotocicleta(datos) {

    const placa = datos.placa.trim().toUpperCase();

    if (!placa) {

        throw new Error(
            "La placa es obligatoria."
        );

    }

    const cuerpo = {

        placa,

        ...prepararDatos(datos)

    };

    return solicitarAPI("/motocicletas", {

        method: "POST",

        body: JSON.stringify(cuerpo)

    });

}

// Actualizar motocicleta
export async function actualizarMotocicleta(placa, datos) {

    const cuerpo = prepararDatos(datos);

    return solicitarAPI(
        `/motocicletas/${encodeURIComponent(placa)}`,
        {

            method: "PUT",

            body: JSON.stringify(cuerpo)

        }
    );

}

// Eliminar motocicleta
export async function eliminarMotocicleta(placa) {

    return solicitarAPI(
        `/motocicletas/${encodeURIComponent(placa)}`,
        {

            method: "DELETE"

        }
    );

}