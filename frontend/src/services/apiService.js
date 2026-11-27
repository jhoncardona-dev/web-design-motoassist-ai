const API_BASE_URL = "/api";

const rutasAnalisis = {
    comparacion: "/comparar/analizar",
    gemini: "/gemini/analizar",
    groq: "/groq/analizar"
};

// Funcion general para comunicarse con el backend
export async function solicitarAPI(ruta, opciones = {}) {

    const {
        tiempoMaximo = 45000,
        ...configuracion
    } = opciones;

    const controlador = new AbortController();

    const temporizador = setTimeout(() => {
        controlador.abort();
    }, tiempoMaximo);

    try {

        const respuesta = await fetch(
            `${API_BASE_URL}${ruta}`,
            {
                ...configuracion,

                headers: {
                    "Content-Type": "application/json",
                    ...configuracion.headers
                },

                signal: controlador.signal
            }
        );

        const contenido = respuesta.headers.get("content-type");

        if (!contenido?.includes("application/json")) {

            throw new Error(
                "El servidor no devolvió una respuesta JSON válida."
            );

        }

        const datos = await respuesta.json();

        return {
            correcto: respuesta.ok,
            codigo: respuesta.status,
            datos
        };

    } catch (error) {

        if (error.name === "AbortError") {

            throw new Error(
                "La solicitud superó el tiempo máximo de espera."
            );

        }

        if (error instanceof TypeError) {

            throw new Error(
                "No fue posible establecer conexión con el servidor."
            );

        }

        throw error;

    } finally {

        clearTimeout(temporizador);

    }
}

// Consultar el estado del backend
export async function consultarEstado() {

    return solicitarAPI("/estado", {
        method: "GET",
        tiempoMaximo: 5000
    });

}

// Enviar una solicitud de analisis inteligente
export async function generarAnalisis(motor, datos) {

    const ruta = rutasAnalisis[motor];

    if (!Object.hasOwn(rutasAnalisis, motor)) {

        throw new Error(
            "El motor de inteligencia artificial no es válido."
        );

    }

    const cuerpo = {
        marca: datos.marca.trim(),
        modelo: datos.modelo.trim(),
        sintomas: datos.sintomas.trim()
    };

    // Enviar los campos opcionales solo si tienen valor
    if (
        datos.anio != null &&
        String(datos.anio).trim() !== ""
    ) {

        cuerpo.anio = Number(datos.anio);

        if (
            !Number.isInteger(cuerpo.anio) ||
            cuerpo.anio < 1900 ||
            cuerpo.anio > new Date().getFullYear() + 1
        ) {
            throw new Error("El año no es válido.");
        }

    }

    if (
        datos.kilometraje != null &&
        String(datos.kilometraje).trim() !== ""
    ) {

        cuerpo.kilometraje = Number(datos.kilometraje);

        if (
            !Number.isFinite(cuerpo.kilometraje) ||
            cuerpo.kilometraje < 0
        ) {
            throw new Error("El kilometraje no es válido.");
        }

    }

    return solicitarAPI(ruta, {
        method: "POST",
        body: JSON.stringify(cuerpo),
        tiempoMaximo: 45000
    });

}

// Consultar el historial de analisis
export async function consultarHistorial(filtros = {}) {

    const parametros = new URLSearchParams();

    Object.entries(filtros).forEach(([clave, valor]) => {

        if (
            valor !== undefined &&
            valor !== null &&
            valor !== ""
        ) {

            parametros.append(clave, valor);

        }

    });

    const consulta = parametros.toString();

    const ruta = consulta
        ? `/historial?${consulta}`
        : "/historial";

    return solicitarAPI(ruta, {
        method: "GET"
    });

}

// Consultar un analisis especifico
export async function consultarDiagnostico(id) {

    return solicitarAPI(
        `/historial/${encodeURIComponent(id)}`,
        {
            method: "GET"
        }
    );

}

// Eliminar un analisis del historial
export async function eliminarDiagnostico(id) {

    return solicitarAPI(
        `/historial/${encodeURIComponent(id)}`,
        {
            method: "DELETE"
        }
    );

}