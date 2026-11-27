import {
    clasificarCausa
} from "./coincidenciasService.js";

import {
    validarAnalisis
} from "../utils/validarAnalisis.js";

// Catalogo controlado de sistemas mecanicos
const SISTEMAS = Object.freeze({

    distribucion: "Sistema de distribución",

    valvulas: "Sistema de válvulas",

    pistonCilindro: "Pistón y cilindro",

    bielaCiguenal: "Biela y cigüeñal",

    combustion: "Sistema de combustión",

    lubricacion: "Sistema de lubricación",

    transmision: "Sistema de transmisión",

    encendido: "Sistema de encendido",

    refrigeracion: "Sistema de refrigeración",

    escape: "Sistema de escape",

    alimentacion: "Sistema de alimentación",

    sistemaElectrico: "Sistema eléctrico",

    frenos: "Sistema de frenos",

    suspension: "Sistema de suspensión",

    direccion: "Sistema de dirección",

    ruedas: "Ruedas y neumáticos"

});

// Generar orientacion mecanica controlada
export function generarOrientacionPublica(resultado) {

    if (
        resultado?.estado !== "correcto" ||
        !validarAnalisis(resultado.analisis).valido
    ) {

        return {

            disponible: false,

            sistemasPosibles: [],

            preguntasAdicionales: [],

            cantidadCausasOriginales: 0,

            cantidadCausasSinClasificar: 0,

            contenidoVerificado: false,

            diagnosticoConfirmado: false

        };

    }

    const analisis = resultado.analisis;

    const categorias = new Set();

    let cantidadCausasSinClasificar = 0;

    // Clasificar las hipotesis originales
    for (const causa of analisis.posiblesCausas) {

        const clasificacion = clasificarCausa(causa)
            .filter(categoria =>
                Object.hasOwn(SISTEMAS, categoria)
            );

        if (clasificacion.length === 0) {

            cantidadCausasSinClasificar++;

        }

        for (const categoria of clasificacion) {

            categorias.add(categoria);

        }

    }

    // Construir orientaciones utilizando textos controlados
    const sistemasPosibles = [...categorias].map(
        categoria => ({

            categoria,

            nombre: SISTEMAS[categoria],

            explicacion:
                "La inteligencia artificial mencionó este sistema como una posible área de revisión. Se requiere una inspección profesional para determinar si existe una falla.",

            verificado: false

        })
    );

    return {

        disponible: true,

        sistemasPosibles,

        preguntasAdicionales: [

            "¿Cuándo comenzó a presentar el problema?",

            "¿Qué otros síntomas ha observado anteriormente?",

            "¿Se realizó algún mantenimiento o reparación antes de que apareciera el problema?"

        ],

        cantidadCausasOriginales:
            analisis.posiblesCausas.length,

        cantidadCausasSinClasificar,

        contenidoVerificado: false,

        diagnosticoConfirmado: false,

        mensaje:
            "Los sistemas mencionados son hipótesis de revisión y no representan averías confirmadas."

    };

}