import Groq from "groq-sdk";
import { generarPromptMecanico } from "./promptService.js";
import { validarAnalisis } from "../utils/validarAnalisis.js";

const MODELO_GROQ = "openai/gpt-oss-20b";
const MAX_INTENTOS = 2;

// Analizar sintomas mediante Groq
export async function analizarSintomasGroq(
    datos,
    signal,
    clientePrueba = null
) {

    // Verificar la configuracion
    if (!clientePrueba && !process.env.GROQ_API_KEY) {

        throw new Error(
            "La clave de Groq no está configurada."
        );

    }

    // Utilizar un cliente real o simulado
    const groq = clientePrueba ?? new Groq({
        apiKey: process.env.GROQ_API_KEY,
        maxRetries: 0
    });

    const instrucciones = generarPromptMecanico(datos);

    let erroresAnteriores = [];

    try {

        for (
            let intento = 1;
            intento <= MAX_INTENTOS;
            intento++
        ) {

            signal?.throwIfAborted();

            console.log(
                `Intento de Groq: ${intento}/${MAX_INTENTOS}`
            );

            let prompt = instrucciones;

            if (intento > 1) {

                prompt += `

CORRECCIÓN OBLIGATORIA:

La respuesta anterior no cumplió la estructura requerida.

Errores detectados:

${erroresAnteriores.join("\n")}

Genera nuevamente el análisis completo desde cero.

Incluye todos los campos obligatorios, especialmente
la conclusión, la justificación del riesgo y las
advertencias de seguridad.

No inventes información para completar campos.

Devuelve únicamente un objeto JSON válido.
`;

            }

            const respuesta = await groq.chat.completions.create({

                model: MODELO_GROQ,

                messages: [
                    {
                        role: "system",
                        content:
                            "Eres un asistente técnico especializado en motocicletas. Ofreces orientación mecánica responsable y priorizas la seguridad."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],

                temperature: intento === 1 ? 0.3 : 0.1,

                max_completion_tokens: 3000,

                response_format: {
                    type: "json_object"
                }

            }, {
                signal,
                maxRetries: 0
            });

            signal?.throwIfAborted();

            const opcion = respuesta.choices?.[0];

            erroresAnteriores = [];

            if (!opcion) {

                erroresAnteriores.push(
                    "No se recibió una respuesta."
                );

            } else {

                const motivo = opcion.finish_reason;

                console.log(
                    "Motivo de finalización de Groq:",
                    motivo
                );

                if (motivo === "length") {

                    erroresAnteriores.push(
                        "El análisis quedó incompleto por alcanzar el límite de tokens. Genera una respuesta más breve."
                    );

                } else if (motivo !== "stop") {

                    throw new Error(
                        `Groq finalizó de forma inesperada: ${motivo}`
                    );

                } else {

                    const contenido = opcion.message?.content;

                    if (
                        typeof contenido !== "string" ||
                        !contenido.trim()
                    ) {

                        erroresAnteriores.push(
                            "El contenido de la respuesta está vacío."
                        );

                    } else {

                        let analisis;

                        try {

                            analisis = JSON.parse(contenido);

                        } catch {

                            erroresAnteriores.push(
                                "La respuesta no contiene un JSON válido."
                            );

                        }

                        if (erroresAnteriores.length === 0) {

                            const validacion =
                                validarAnalisis(analisis);

                            if (validacion.valido) {

                                console.log(
                                    `Groq generó un análisis válido en el intento ${intento}.`
                                );

                                return analisis;

                            }

                            erroresAnteriores =
                                validacion.errores;

                        }

                    }

                }

            }

            console.error(
                `Errores del intento ${intento} de Groq:`,
                erroresAnteriores
            );

            if (intento < MAX_INTENTOS) {

                signal?.throwIfAborted();

                console.log(
                    "Groq generará nuevamente el análisis."
                );

            }

        }

        throw new Error(
            "Groq no generó un análisis válido después de dos intentos."
        );

    } catch (error) {

        if (signal?.aborted) {

            console.log("Solicitud de Groq cancelada.");

            throw new Error(
                "La solicitud de Groq fue cancelada."
            );

        }

        console.error(
            "Error al comunicarse con Groq:",
            error?.message
        );

        throw error;

    }
}