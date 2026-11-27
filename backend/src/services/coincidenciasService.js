// Categorías y términos mecánicos relacionados
const CATEGORIAS = {

    distribucion: [
        "distribucion",
        "cadena de distribucion",
        "tensor de distribucion",
        "cadena de tiempo",
        "tensor de cadena",
        "sistema de distribucion",
        "arbol de levas",
        "arboles de levas"
    ],

    valvulas: [
        "valvula",
        "valvulas",
        "balancin",
        "balancines",
        "tren de valvulas",
        "rocker arm",
        "taques",
        "luz de valvulas",
        "juego de valvulas"
    ],

    pistonCilindro: [
        "piston",
        "pistones",
        "anillos",
        "segmentos",
        "cilindro",
        "cilindros"
    ],

    bielaCiguenal: [
        "biela",
        "bielas",
        "ciguenal",
        "cojinete",
        "cojinetes",
        "rodamiento de biela",
        "rodamientos de biela"
    ],

    combustion: [
        "detonacion",
        "pistoneo",
        "cascabeleo",
        "octanaje",
        "combustion anormal",
        "preignicion",
        "mezcla pobre",
        "mezcla rica"
    ],

    lubricacion: [
        "aceite",
        "lubricacion",
        "bomba de aceite",
        "presion de aceite",
        "filtro de aceite"
    ],

    transmision: [
        "cadena de transmision",
        "kit de arrastre",
        "kit de transmision",
        "embrague",
        "caja de cambios",
        "piñon",
        "corona"
    ],

    encendido: [
        "bujia",
        "bujias",
        "bobina",
        "sistema de encendido",
        "chispa"
    ],

    refrigeracion: [
        "sobrecalentamiento",
        "refrigeracion",
        "radiador",
        "refrigerante",
        "ventilador",
        "termostato"
    ],

    escape: [
        "escape",
        "exosto",
        "silenciador",
        "colector de escape",
        "protector termico",
        "sistema de escape"
    ],

    alimentacion: [
        "inyector",
        "inyectores",
        "inyeccion",
        "carburador",
        "bomba de combustible",
        "filtro de combustible"
    ],

    sistemaElectrico: [
        "bateria",
        "alternador",
        "estator",
        "regulador de voltaje",
        "fusible",
        "fusibles",
        "cableado"
    ],

    frenos: [
        "freno",
        "frenos",
        "pastillas de freno",
        "disco de freno",
        "liquido de frenos",
        "tambor de freno",
        "caliper",
        "mordaza de freno"
    ],

    suspension: [
        "suspension",
        "amortiguador",
        "amortiguadores",
        "horquilla",
        "retenes de horquilla"
    ],

    direccion: [
        "direccion",
        "manubrio",
        "manillar",
        "rodamientos de direccion"
    ],

    ruedas: [
        "rueda",
        "ruedas",
        "neumatico",
        "neumaticos",
        "llanta",
        "llantas",
        "rodamiento de rueda"
    ]
};

// Nombres legibles de las categorías
const NOMBRES = {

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
};

// Normalizar textos
export function normalizarTexto(texto) {

    return String(texto ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

// Clasificar una causa mecánica
export function clasificarCausa(causa) {

    const texto = ` ${normalizarTexto(causa?.nombre)} `;

    const categorias = [];

    for (const [categoria, palabras] of Object.entries(CATEGORIAS)) {

        const encontrada = palabras.some(palabra => {

            const termino = normalizarTexto(palabra);

            return texto.includes(` ${termino} `);

        });

        if (encontrada) {

            categorias.push(categoria);

        }
    }

    return categorias;
}

// Agrupar causas por categoría
export function agruparCausas(causas) {

    const grupos = {};

    if (!Array.isArray(causas)) {

        return grupos;

    }

    for (const causa of causas) {

        const categorias = clasificarCausa(causa);

        for (const categoria of categorias) {

            if (!grupos[categoria]) {

                grupos[categoria] = [];

            }

            grupos[categoria].push(causa.nombre);

        }
    }

    return grupos;
}

// Detectar coincidencias entre proveedores
export function detectarCoincidencias(gemini, groq) {

    if (
        gemini?.estado !== "correcto" ||
        groq?.estado !== "correcto"
    ) {

        return {
            disponible: false,
            cantidad: 0,
            coincidencias: [],
            mensaje: "Se necesitan dos analisis validos."
        };

    }

    const gruposGemini = agruparCausas(
        gemini.analisis?.posiblesCausas
    );

    const gruposGroq = agruparCausas(
        groq.analisis?.posiblesCausas
    );

    const coincidencias = [];

    for (const categoria of Object.keys(gruposGemini)) {

        if (gruposGroq[categoria]) {

            coincidencias.push({

                categoria,

                nombre: NOMBRES[categoria],

                causasGemini: gruposGemini[categoria],

                causasGroq: gruposGroq[categoria]

            });

        }
    }

    return {

        disponible: true,

        cantidad: coincidencias.length,

        coincidencias,

        mensaje: coincidencias.length > 0
            ? "Se encontraron coincidencias tematicas."
            : "No se encontraron coincidencias tematicas."

    };
}