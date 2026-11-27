import { useState, useRef } from "react";
import { useLocation } from "react-router-dom";

import {
    BrainCircuit,
    Bike,
    Sparkles,
    Zap,
    ShieldCheck,
    ArrowRight,
    CheckCircle2,
    LoaderCircle,
    AlertTriangle
} from "lucide-react";

import { generarAnalisis } from "../services/apiService";
import { obtenerConfiguracion } from "../services/configuracionService";
import ResultadoAnalisis from "../components/ResultadoAnalisis";

const motores = [
    {
        id: "comparacion",
        nombre: "Comparación inteligente",
        descripcion: "Gemini + Groq",
        icono: BrainCircuit,
        color: "text-orange-400"
    },
    {
        id: "gemini",
        nombre: "Google Gemini",
        descripcion: "Análisis individual",
        icono: Sparkles,
        color: "text-blue-400"
    },
    {
        id: "groq",
        nombre: "Groq AI",
        descripcion: "Análisis individual",
        icono: Zap,
        color: "text-orange-400"
    }
];

const estiloCampo = `
    w-full rounded-xl border border-slate-700
    bg-[#0B0F19] px-4 py-3.5 text-sm text-white
    outline-none transition-colors
    placeholder:text-slate-600
    focus:border-orange-500
    disabled:opacity-60
`;

const estiloPanel = `
    rounded-2xl border border-slate-800
    bg-[#151B28] p-6
`;

export default function Analisis() {
    const location = useLocation();

    return (
        <FormularioAnalisis
            key={location.key}
            motocicleta={location.state?.motocicleta ?? null}
        />
    );
}

function FormularioAnalisis({ motocicleta }) {

    const [datos, setDatos] = useState(() => ({
        marca: String(motocicleta?.marca ?? ""),
        modelo: String(motocicleta?.modelo ?? ""),
        anio: String(motocicleta?.anio ?? ""),
        kilometraje: String(motocicleta?.kilometraje ?? ""),
        sintomas: ""
    }));

    const [motor, setMotor] = useState(() =>
        obtenerConfiguracion().motorPredeterminado
    );

    const [cargando, setCargando] = useState(false);

    const [error, setError] = useState("");

    const [resultado, setResultado] = useState(null);

    const solicitudActiva = useRef(false);

    function actualizarCampo(evento) {

        const { name, value } = evento.target;

        setDatos(anterior => ({
            ...anterior,
            [name]: value
        }));

        setError("");
        setResultado(null);

    }

    // Enviar los datos al backend
    async function enviarFormulario(evento) {

        evento.preventDefault();

        if (solicitudActiva.current) {
            return;
        }

        if (
            !datos.marca.trim() ||
            !datos.modelo.trim() ||
            !datos.sintomas.trim()
        ) {

            setError(
                "Completa la marca, el modelo y los síntomas."
            );

            return;

        }

        if (datos.sintomas.trim().length > 2000) {

            setError(
                "Los síntomas no pueden superar los 2000 caracteres."
            );

            return;

        }

        solicitudActiva.current = true;

        setCargando(true);
        setError("");
        setResultado(null);

        try {

            const respuesta = await generarAnalisis(
                motor,
                datos
            );

            // Conservar los informes de seguridad incluso
            // cuando los proveedores no esten disponibles
            if (
                respuesta.datos?.informeSeguridad &&
                (respuesta.correcto || respuesta.codigo === 503)
            ) {

                setResultado(respuesta.datos);

            }

            if (!respuesta.correcto) {

                if (respuesta.codigo === 503) {

                    setError(
                        "El servicio de IA no está disponible temporalmente. Consulta las advertencias de seguridad si están disponibles."
                    );

                } else if (respuesta.codigo === 400) {

                    setError(
                        "Los datos enviados no son válidos. Revisa el formulario."
                    );

                } else {

                    setError(
                        "No fue posible completar el análisis."
                    );

                }

            } else if (!respuesta.datos?.informeSeguridad) {

                setError(
                    "El servidor devolvió un informe incompleto."
                );

            }

        } catch (error) {

            setError(
                error.message ||
                "Ocurrió un error al realizar el análisis."
            );

        } finally {

            solicitudActiva.current = false;
            setCargando(false);

        }

    }

    return (

        <div className="mx-auto max-w-5xl space-y-7">

            {/* Encabezado */}
            <section className="flex items-center gap-4">

                <div className="
                    flex h-16 w-16 shrink-0
                    items-center justify-center
                    rounded-2xl bg-orange-500/10
                ">

                    <BrainCircuit
                        size={32}
                        className="text-orange-400"
                    />

                </div>

                <div>

                    <h1 className="
                        text-2xl font-black
                        text-white md:text-3xl
                    ">

                        Análisis inteligente

                    </h1>

                    <p className="mt-2 text-sm text-slate-400">

                        Recibe orientación preventiva sobre los
                        síntomas de tu motocicleta.

                    </p>

                </div>

            </section>

            {/* Formulario principal */}
            <form
                onSubmit={enviarFormulario}
                aria-busy={cargando}
                className="space-y-6"
            >

                {/* Datos de la motocicleta */}
                <section className={estiloPanel}>

                    <div className="mb-6 flex items-center gap-3">

                        <Bike
                            size={24}
                            className="text-orange-400"
                        />

                        <h2 className="text-lg font-bold">

                            Información de la motocicleta

                        </h2>

                    </div>

                    {motocicleta && (
                        <div role="status" className="mb-5 flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400">
                            <CheckCircle2 size={19} className="shrink-0" />
                            Datos cargados desde Mis motocicletas. Puedes ajustarlos antes de generar el análisis.
                        </div>
                    )}

                    <div className="grid gap-5 md:grid-cols-2">

                        <label className="space-y-2">

                            <span className="text-sm font-medium">

                                Marca *

                            </span>

                            <input
                                type="text"
                                name="marca"
                                value={datos.marca}
                                onChange={actualizarCampo}
                                placeholder="Ej. Hero"
                                className={estiloCampo}
                                disabled={cargando}
                                required
                            />

                        </label>

                        <label className="space-y-2">

                            <span className="text-sm font-medium">

                                Modelo *

                            </span>

                            <input
                                type="text"
                                name="modelo"
                                value={datos.modelo}
                                onChange={actualizarCampo}
                                placeholder="Ej. Hunk 125 R"
                                className={estiloCampo}
                                disabled={cargando}
                                required
                            />

                        </label>

                        <label className="space-y-2">

                            <span className="text-sm font-medium">

                                Año (opcional)

                            </span>

                            <input
                                type="number"
                                name="anio"
                                value={datos.anio}
                                onChange={actualizarCampo}
                                placeholder="Ej. 2026"
                                min="1900"
                                max={new Date().getFullYear() + 1}
                                step="1"
                                className={estiloCampo}
                                disabled={cargando}
                            />

                        </label>

                        <label className="space-y-2">

                            <span className="text-sm font-medium">

                                Kilometraje (opcional)

                            </span>

                            <input
                                type="number"
                                name="kilometraje"
                                value={datos.kilometraje}
                                onChange={actualizarCampo}
                                placeholder="Ej. 5000"
                                min="0"
                                step="any"
                                className={estiloCampo}
                                disabled={cargando}
                            />

                        </label>

                    </div>

                </section>

                {/* Sintomas */}
                <section className={estiloPanel}>

                    <label className="block space-y-3">

                        <span className="text-lg font-bold">

                            Describe los síntomas *

                        </span>

                        <p className="text-sm text-slate-400">

                            Describe lo que has observado,
                            cuándo comenzó y en qué condiciones
                            apareció el problema. No intentes
                            reproducir una falla peligrosa.

                        </p>

                        <textarea
                            name="sintomas"
                            value={datos.sintomas}
                            onChange={actualizarCampo}
                            placeholder="Ej. El motor comenzó a producir un ruido metálico..."
                            maxLength={2000}
                            rows={6}
                            className={`${estiloCampo} resize-y`}
                            disabled={cargando}
                            required
                        />

                    </label>

                    <p className="mt-2 text-right text-xs text-slate-500">

                        {datos.sintomas.length} / 2000 caracteres

                    </p>

                </section>

                {/* Seleccion del motor */}
                <section className={estiloPanel}>

                    <h2 className="mb-2 text-lg font-bold">

                        Motor de inteligencia artificial

                    </h2>

                    <p className="mb-5 text-sm text-slate-400">

                        Selecciona cómo deseas realizar el análisis.

                    </p>

                    <div
                        role="group"
                        aria-label="Motor de inteligencia artificial"
                        className="grid gap-4 md:grid-cols-3"
                    >

                        {motores.map(opcion => {

                            const Icono = opcion.icono;

                            const seleccionado =
                                motor === opcion.id;

                            return (

                                <button
                                    key={opcion.id}
                                    type="button"
                                    disabled={cargando}
                                    aria-pressed={seleccionado}
                                    onClick={() => {

                                        setMotor(opcion.id);
                                        setError("");
                                        setResultado(null);

                                    }}
                                    className={`
                                        rounded-2xl border p-5
                                        text-left transition-all
                                        disabled:cursor-not-allowed
                                        disabled:opacity-60
                                        ${
                                            seleccionado
                                                ? "border-orange-500 bg-orange-500/10"
                                                : "border-slate-700 bg-[#0B0F19] hover:border-slate-500"
                                        }
                                    `}
                                >

                                    <div className="
                                        mb-4 flex items-center
                                        justify-between
                                    ">

                                        <Icono
                                            size={29}
                                            className={opcion.color}
                                        />

                                        {seleccionado && (

                                            <CheckCircle2
                                                size={20}
                                                className="text-orange-400"
                                            />

                                        )}

                                    </div>

                                    <h3 className="text-sm font-bold">

                                        {opcion.nombre}

                                    </h3>

                                    <p className="mt-2 text-xs text-slate-400">

                                        {opcion.descripcion}

                                    </p>

                                </button>

                            );

                        })}

                    </div>

                </section>

                {/* Advertencia preventiva */}
                <div className="
                    flex items-start gap-3 rounded-xl
                    border border-orange-500/20
                    bg-orange-500/5 p-4
                ">

                    <ShieldCheck
                        size={24}
                        className="shrink-0 text-orange-400"
                    />

                    <div className="
                        space-y-2 text-sm
                        leading-relaxed text-slate-400
                    ">

                        <p>

                            MotoAssist AI proporciona orientación
                            preventiva. Los resultados no representan
                            diagnósticos mecánicos confirmados ni
                            garantizan que sea seguro conducir.

                        </p>

                        <p>

                            Si existe pérdida de frenos, una fuga
                            peligrosa, fuego o pérdida de control,
                            suspende el uso de la motocicleta y
                            solicita asistencia profesional sin
                            esperar el resultado de la IA.

                        </p>

                    </div>

                </div>

                {/* Boton principal */}
                <button
                    type="submit"
                    disabled={cargando}
                    className="
                        flex w-full items-center
                        justify-center gap-3 rounded-xl
                        bg-orange-500 px-6 py-4
                        font-bold text-white
                        transition-colors hover:bg-orange-600
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                    "
                >

                    {cargando ? (

                        <>

                            <LoaderCircle
                                size={23}
                                className="animate-spin"
                            />

                            Analizando motocicleta...

                        </>

                    ) : (

                        <>

                            <BrainCircuit size={22} />

                            Generar análisis inteligente

                            <ArrowRight size={20} />

                        </>

                    )}

                </button>

            </form>

            {/* Indicador de procesamiento */}
            {cargando && (

                <section
                    role="status"
                    className="
                        rounded-2xl border
                        border-orange-500/20
                        bg-[#151B28] p-8 text-center
                    "
                >

                    <LoaderCircle
                        size={44}
                        className="
                            mx-auto mb-5 animate-spin
                            text-orange-400
                        "
                    />

                    <h2 className="text-xl font-bold">

                        Procesando tu solicitud

                    </h2>

                    <p className="mt-3 text-sm text-slate-400">

                        {motor === "comparacion"
                            ? "Consultando Gemini y Groq..."
                            : motor === "gemini"
                                ? "Consultando Google Gemini..."
                                : "Consultando Groq AI..."}

                    </p>

                    <p className="mt-2 text-xs text-slate-500">

                        El tiempo de respuesta depende de los proveedores.

                    </p>

                    <div className="
                        mx-auto mt-6 h-1.5 w-full
                        max-w-xs overflow-hidden
                        rounded-full bg-slate-800
                    ">

                        <div className="
                            h-full w-full animate-pulse
                            rounded-full bg-orange-500
                        " />

                    </div>

                </section>

            )}

            {/* Manejo de errores */}
            {error && (

                <section
                    role="alert"
                    className="
                        flex items-start gap-3
                        rounded-xl border border-red-500/30
                        bg-red-500/10 p-5
                    "
                >

                    <AlertTriangle
                        size={24}
                        className="shrink-0 text-red-400"
                    />

                    <div>

                        <h3 className="font-bold text-red-400">

                            No se pudo completar la solicitud

                        </h3>

                        <p className="mt-2 text-sm text-slate-300">

                            {error}

                        </p>

                        <p className="mt-2 text-xs text-slate-400">

                            La falta de un resultado no significa
                            que la motocicleta sea segura.

                        </p>

                    </div>

                </section>

            )}

            {/* Resultado real del backend */}
            {resultado && (

                <ResultadoAnalisis
                    resultado={resultado}
                />

            )}

        </div>

    );
}
