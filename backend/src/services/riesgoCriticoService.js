import {
    normalizarTexto
} from "./coincidenciasService.js";

// Reglas preventivas de riesgos criticos
const REGLAS_CRITICAS = [

    {
        codigo: "RC001",

        sistema: "Sistema de frenos",

        patrones: [
            /\bsin frenos\b/,
            /\bno frena\b/,
            /\bno frenan\b/,
            /\bperdida de frenado\b/,
            /\bperdida de capacidad de frenado\b/,
            /\bperdido.{0,60}capacidad de frenado\b/,
            /\bmanigueta.{0,40}hasta el fondo\b/
        ],

        motivo:
            "Se detectó una expresión relacionada con una posible pérdida de capacidad de frenado."
    },

    {
        codigo: "RC002",

        sistema: "Sistema de alimentación",

        patrones: [
            /\bfuga de gasolina\b/,
            /\bfuga de combustible\b/,
            /\bperdida de combustible\b/,
            /\bgotea gasolina\b/,
            /\bderrama gasolina\b/
        ],

        motivo:
            "Se detectó una expresión relacionada con una posible fuga de combustible."
    },

    {
        codigo: "RC003",

        sistema: "Ruedas y neumáticos",

        patrones: [
            /\brueda bloqueada\b/,
            /\bruedas bloqueadas\b/,
            /\bse bloqueo la rueda\b/,
            /\bse bloquea la rueda\b/,
            /\bneumatico reventado\b/,
            /\bllanta reventada\b/
        ],

        motivo:
            "Se detectó una expresión relacionada con una posible falla grave de las ruedas."
    },

    {
        codigo: "RC004",

        sistema: "Sistema de dirección",

        patrones: [
            /\bdireccion bloqueada\b/,
            /\bmanubrio bloqueado\b/,
            /\bmanubrio esta bloqueado\b/,
            /\bmanillar bloqueado\b/,
            /\bperdida de control\b/,
            /\bno puedo controlar la moto\b/
        ],

        motivo:
            "Se detectó una expresión relacionada con una posible pérdida de control."
    },

    {
        codigo: "RC005",

        sistema: "Sistema eléctrico",

        patrones: [
            /\bcables quemados\b/,
            /\bcableado quemado\b/,
            /\bhumo del cableado\b/,
            /\bhumo de la bateria\b/,
            /\bcortocircuito\b/,
            /\bchispas en el cableado\b/
        ],

        motivo:
            "Se detectó una expresión relacionada con un posible peligro eléctrico."
    },

    {
        codigo: "RC006",

        sistema: "Motor",

        patrones: [
            /\bmotor bloqueado\b/,
            /\bmotor esta bloqueado\b/,
            /\bmotor gripado\b/,
            /\bse bloqueo el motor\b/,
            /\bmotor incendiado\b/,
            /\bfuego en el motor\b/,
            /\bincendio\b/
        ],

        motivo:
            "Se detectó una expresión relacionada con una posible condición mecánica grave."
    }

];

// Evaluar los sintomas directamente
export function detectarRiesgosCriticos(sintomas) {

    const texto = normalizarTexto(sintomas);

    const alertas = [];

    for (const regla of REGLAS_CRITICAS) {

        const coincidencia = regla.patrones.some(
            patron => patron.test(texto)
        );

        if (coincidencia) {

            alertas.push({

                codigo: regla.codigo,

                sistema: regla.sistema,

                motivo: regla.motivo,

                gravedad: "alta"

            });

        }

    }

    const riesgoCritico = alertas.length > 0;

    return {

        evaluado: texto.length > 0,

        riesgoCritico,

        cantidadAlertas: alertas.length,

        alertas,

        nivelRiesgoMinimo: riesgoCritico
            ? "alto"
            : "indeterminado",

        recomendacion: riesgoCritico

            ? "Suspenda el uso de la motocicleta. No intente reproducir la falla y solicite asistencia profesional. Si existe fuego, humo intenso o una fuga peligrosa, aléjese y contacte a emergencias."

            : "No se detectaron expresiones críticas mediante las reglas actuales. Esto no garantiza que la motocicleta sea segura.",

        requiereRevisionProfesional: true,

        diagnosticoConfirmado: false,

        metodo: "reglas_preventivas"

    };
}