const CLAVE_CONFIGURACION = "motoassist_configuracion";

const CONFIGURACION_PREDETERMINADA = {
    nombreUsuario: "Usuario",
    motorPredeterminado: "comparacion"
};

const MOTORES_VALIDOS = [
    "comparacion",
    "gemini",
    "groq"
];

// Validar configuracion
function validarConfiguracion(datos) {

    const nombreUsuario =
        typeof datos?.nombreUsuario === "string"
            ? datos.nombreUsuario.trim().slice(0, 60)
            : "";

    const motorValido = MOTORES_VALIDOS.includes(
        datos?.motorPredeterminado
    );

    return {

        nombreUsuario:
            nombreUsuario || "Usuario",

        motorPredeterminado:
            motorValido
                ? datos.motorPredeterminado
                : "comparacion"

    };

}

// Obtener configuracion almacenada
export function obtenerConfiguracion() {

    try {

        const contenido = localStorage.getItem(
            CLAVE_CONFIGURACION
        );

        if (!contenido) {

            return {
                ...CONFIGURACION_PREDETERMINADA
            };

        }

        return validarConfiguracion(
            JSON.parse(contenido)
        );

    } catch {

        return {
            ...CONFIGURACION_PREDETERMINADA
        };

    }

}

// Guardar configuracion
export function guardarConfiguracion(datos) {

    const configuracion =
        validarConfiguracion(datos);

    localStorage.setItem(

        CLAVE_CONFIGURACION,

        JSON.stringify(configuracion)

    );

    window.dispatchEvent(
        new Event("motoassist:configuracion")
    );

    return configuracion;

}

// Restablecer configuracion
export function restablecerConfiguracion() {

    localStorage.removeItem(
        CLAVE_CONFIGURACION
    );

    window.dispatchEvent(
        new Event("motoassist:configuracion")
    );

    return {
        ...CONFIGURACION_PREDETERMINADA
    };

}