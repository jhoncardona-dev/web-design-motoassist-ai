import { useState, useEffect, useRef } from "react";

import {
    Settings,
    User,
    BrainCircuit,
    Sparkles,
    Zap,
    Server,
    ShieldCheck,
    Save,
    RotateCcw,
    RefreshCw,
    CheckCircle2,
    AlertTriangle,
    LoaderCircle
} from "lucide-react";

import {
    obtenerConfiguracion,
    guardarConfiguracion,
    restablecerConfiguracion
} from "../services/configuracionService";

import { consultarEstado } from "../services/apiService";

const estiloPanel = `
    rounded-2xl border border-slate-800
    bg-[#151B28] p-6
`;

const motores = [
    {
        id: "comparacion",
        nombre: "Comparación inteligente",
        descripcion: "Utilizar Gemini y Groq conjuntamente.",
        icono: BrainCircuit,
        color: "text-orange-400"
    },
    {
        id: "gemini",
        nombre: "Google Gemini",
        descripcion: "Realizar análisis individuales con Gemini.",
        icono: Sparkles,
        color: "text-blue-400"
    },
    {
        id: "groq",
        nombre: "Groq AI",
        descripcion: "Realizar análisis individuales con Groq.",
        icono: Zap,
        color: "text-orange-400"
    }
];

export default function Configuracion() {

    const [datos, setDatos] = useState(
        obtenerConfiguracion
    );

    const [estadoAPI, setEstadoAPI] = useState(null);

    const [consultando, setConsultando] = useState(true);

    const [aviso, setAviso] = useState("");

    const [error, setError] = useState("");

    const consultaActiva = useRef(0);

    // Consultar estado real del backend
    async function verificarBackend() {

        const identificador = ++consultaActiva.current;

        setConsultando(true);

        try {

            const respuesta = await consultarEstado();

            if (identificador !== consultaActiva.current) {
                return;
            }

            setEstadoAPI({

                conectado: respuesta.correcto,

                datos: respuesta.datos

            });

        } catch {

            if (identificador !== consultaActiva.current) {
                return;
            }

            setEstadoAPI({

                conectado: false,

                datos: null

            });

        } finally {

            if (identificador === consultaActiva.current) {

                setConsultando(false);

            }

        }

    }

    useEffect(() => {

        verificarBackend();

        return () => {

            consultaActiva.current++;

        };

    }, []);

    // Actualizar preferencias
    function actualizarCampo(campo, valor) {

        setDatos(anterior => ({

            ...anterior,

            [campo]: valor

        }));

        setAviso("");
        setError("");

    }

    // Guardar configuracion
    function guardar(evento) {

        evento.preventDefault();

        setError("");
        setAviso("");

        try {

            const configuracion =
                guardarConfiguracion(datos);

            setDatos(configuracion);

            setAviso(
                "Configuración guardada correctamente."
            );

        } catch {

            setError(
                "No fue posible guardar la configuración local."
            );

        }

    }

    // Restablecer preferencias
    function restablecer() {

        const confirmar = window.confirm(
            "¿Deseas restablecer las preferencias predeterminadas?"
        );

        if (!confirmar) return;

        setAviso("");
        setError("");

        try {

            const configuracion =
                restablecerConfiguracion();

            setDatos(configuracion);

            setAviso(
                "Configuración restablecida correctamente."
            );

        } catch {

            setError(
                "No fue posible restablecer la configuración."
            );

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

                    <Settings
                        size={32}
                        className="text-orange-400"
                    />

                </div>

                <div>

                    <h1 className="text-3xl font-black">

                        Configuración

                    </h1>

                    <p className="mt-2 text-sm text-slate-400">

                        Personaliza tu experiencia en MotoAssist AI.

                    </p>

                </div>

            </section>

            <form
                onSubmit={guardar}
                className="space-y-6"
            >

                {/* Perfil local */}

                <section className={estiloPanel}>

                    <div className="mb-5 flex items-center gap-3">

                        <User
                            size={25}
                            className="text-orange-400"
                        />

                        <h2 className="text-lg font-bold">

                            Perfil local

                        </h2>

                    </div>

                    <label className="block space-y-2">

                        <span className="text-sm font-medium">

                            Nombre de usuario

                        </span>

                        <input
                            type="text"
                            value={datos.nombreUsuario}
                            maxLength={60}
                            onChange={evento =>
                                actualizarCampo(
                                    "nombreUsuario",
                                    evento.target.value
                                )
                            }
                            placeholder="Escribe tu nombre"
                            className="
                                w-full rounded-xl border
                                border-slate-700 bg-[#0B0F19]
                                px-4 py-3 text-sm
                                outline-none focus:border-orange-500
                            "
                        />

                    </label>

                    <p className="mt-3 text-xs text-slate-500">

                        Este nombre se guardará únicamente
                        en este navegador. No representa
                        una cuenta autenticada.

                    </p>

                </section>

                {/* Preferencias de IA */}

                <section className={estiloPanel}>

                    <div className="mb-3 flex items-center gap-3">

                        <BrainCircuit
                            size={25}
                            className="text-orange-400"
                        />

                        <h2 className="text-lg font-bold">

                            Inteligencia artificial

                        </h2>

                    </div>

                    <p className="mb-5 text-sm text-slate-400">

                        Selecciona tu motor de análisis predeterminado.

                    </p>

                    <div
                        role="group"
                        aria-label="Motor predeterminado"
                        className="grid gap-4 md:grid-cols-3"
                    >

                        {motores.map(motor => {

                            const Icono = motor.icono;

                            const seleccionado =
                                datos.motorPredeterminado ===
                                motor.id;

                            return (

                                <button
                                    key={motor.id}
                                    type="button"
                                    aria-pressed={seleccionado}
                                    onClick={() =>
                                        actualizarCampo(
                                            "motorPredeterminado",
                                            motor.id
                                        )
                                    }
                                    className={`
                                        rounded-2xl border p-5
                                        text-left transition-all

                                        ${seleccionado
                                            ? "border-orange-500 bg-orange-500/10"
                                            : "border-slate-700 bg-[#0B0F19] hover:border-slate-500"
                                        }
                                    `}
                                >

                                    <div className="mb-4 flex justify-between">

                                        <Icono
                                            size={27}
                                            className={motor.color}
                                        />

                                        {seleccionado && (

                                            <CheckCircle2
                                                size={20}
                                                className="text-orange-400"
                                            />

                                        )}

                                    </div>

                                    <h3 className="text-sm font-bold">

                                        {motor.nombre}

                                    </h3>

                                    <p className="mt-2 text-xs text-slate-400">

                                        {motor.descripcion}

                                    </p>

                                </button>

                            );

                        })}

                    </div>

                </section>

                {/* Estado del sistema */}

                <section className={estiloPanel}>

                    <div className="mb-5 flex items-center justify-between gap-3">

                        <div className="flex items-center gap-3">

                            <Server
                                size={25}
                                className="text-orange-400"
                            />

                            <h2 className="text-lg font-bold">

                                Estado del sistema

                            </h2>

                        </div>

                        <button
                            type="button"
                            onClick={verificarBackend}
                            disabled={consultando}
                            className="
                                flex items-center gap-2
                                rounded-lg border border-slate-700
                                px-3 py-2 text-xs
                                hover:bg-slate-800
                                disabled:opacity-50
                            "
                        >

                            <RefreshCw
                                size={15}
                                className={
                                    consultando
                                        ? "animate-spin"
                                        : ""
                                }
                            />

                            Verificar

                        </button>

                    </div>

                    <div className="divide-y divide-slate-800">

                        <div className="flex justify-between gap-3 py-4">

                            <span className="text-sm text-slate-400">

                                Backend API

                            </span>

                            {consultando ? (

                                <span className="flex items-center gap-2 text-sm text-orange-400">

                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />

                                    Verificando...

                                </span>

                            ) : (

                                <span className={`
                                    text-sm font-semibold

                                    ${estadoAPI?.conectado
                                        ? "text-emerald-400"
                                        : "text-red-400"
                                    }
                                `}>

                                    {estadoAPI?.conectado
                                        ? "Conectado"
                                        : "Desconectado"}

                                </span>

                            )}

                        </div>

                        <div className="flex justify-between gap-3 py-4">

                            <span className="text-sm text-slate-400">

                                Versión del backend

                            </span>

                            <span className="text-sm font-semibold">

                                {estadoAPI?.conectado
                                    ? estadoAPI.datos?.version ?? "No informada"
                                    : "No disponible"}

                            </span>

                        </div>

                        <div className="flex justify-between gap-3 py-4">

                            <span className="text-sm text-slate-400">

                                Zona horaria de reservas

                            </span>

                            <span className="text-sm">

                                America/Bogota

                            </span>

                        </div>

                        <div className="flex justify-between gap-3 py-4">

                            <span className="text-sm text-slate-400">

                                Entorno

                            </span>

                            <span className="text-sm">

                                Prototipo local

                            </span>

                        </div>

                    </div>

                </section>

                {/* Privacidad y seguridad */}

                <section className={estiloPanel}>

                    <div className="mb-5 flex items-center gap-3">

                        <ShieldCheck
                            size={25}
                            className="text-orange-400"
                        />

                        <h2 className="text-lg font-bold">

                            Privacidad y seguridad

                        </h2>

                    </div>

                    <div className="space-y-4 text-sm leading-relaxed text-slate-400">

                        <p>

                            Las preferencias personales se almacenan
                            localmente en tu navegador.

                        </p>

                        <p>

                            Los registros de motocicletas, reservas
                            y diagnósticos se almacenan actualmente
                            en el backend local.

                        </p>

                        <p>

                            La información necesaria para los análisis
                            se envía a los proveedores de inteligencia
                            artificial seleccionados.

                            Evita incluir información personal
                            innecesaria en los síntomas.

                        </p>

                        <p>

                            Esta versión todavía no dispone de
                            autenticación ni aislamiento de datos
                            entre usuarios.

                        </p>

                        <div className="
                            rounded-xl border border-orange-500/20
                            bg-orange-500/5 p-4 text-orange-300
                        ">

                            MotoAssist AI proporciona orientación
                            preventiva y no sustituye una inspección
                            mecánica profesional.

                        </div>

                    </div>

                </section>

                {/* Notificaciones */}

                {aviso && (

                    <div
                        role="status"
                        className="
                            flex items-center gap-3 rounded-xl
                            border border-emerald-500/20
                            bg-emerald-500/10 p-4
                            text-sm text-emerald-400
                        "
                    >

                        <CheckCircle2 size={21} />

                        {aviso}

                    </div>

                )}

                {error && (

                    <div
                        role="alert"
                        className="
                            flex items-center gap-3 rounded-xl
                            border border-red-500/20
                            bg-red-500/10 p-4
                            text-sm text-red-400
                        "
                    >

                        <AlertTriangle size={21} />

                        {error}

                    </div>

                )}

                {/* Acciones */}

                <div className="flex flex-col gap-3 sm:flex-row">

                    <button
                        type="button"
                        onClick={restablecer}
                        className="
                            flex flex-1 items-center justify-center
                            gap-2 rounded-xl border border-slate-700
                            px-5 py-3 text-sm font-semibold
                            hover:bg-slate-800
                        "
                    >

                        <RotateCcw size={19} />

                        Restablecer configuración

                    </button>

                    <button
                        type="submit"
                        className="
                            flex flex-1 items-center justify-center
                            gap-2 rounded-xl bg-orange-500
                            px-5 py-3 font-bold text-white
                            hover:bg-orange-600
                        "
                    >

                        <Save size={19} />

                        Guardar configuración

                    </button>

                </div>

            </form>

            <p className="pb-4 text-center text-xs text-slate-600">

                MotoAssist AI — Smart Motorcycle Assistant

            </p>

        </div>

    );

}