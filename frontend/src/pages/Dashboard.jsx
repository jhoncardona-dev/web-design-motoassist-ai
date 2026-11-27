import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { listarMotocicletas } from "../services/motocicletaService";
import { listarReservas } from "../services/reservaService";
import { consultarHistorial, solicitarAPI } from "../services/apiService";

import {
    Bike,
    BrainCircuit,
    CalendarDays,
    History,
    ArrowRight,
    ShieldCheck,
    Sparkles,
    Zap,
    Activity,
    ChevronRight,
    Wrench
} from "lucide-react";

// Tarjetas de acceso rapido
const accesos = [
    {
        titulo: "Mis motocicletas",
        descripcion: "Administra tus vehículos",
        icono: Bike,
        ruta: "/motocicletas"
    },
    {
        titulo: "Reservas",
        descripcion: "Agenda servicios mecánicos",
        icono: CalendarDays,
        ruta: "/reservas"
    },
    {
        titulo: "Historial",
        descripcion: "Consulta análisis anteriores",
        icono: History,
        ruta: "/historial"
    },
    {
        titulo: "Mantenimientos",
        descripcion: "Registra los servicios realizados",
        icono: Wrench,
        ruta: "/mantenimientos"
    }
];

export default function Dashboard() {
    const [resumen, setResumen] = useState(null);
    useEffect(() => {
        let vigente = true;
        Promise.allSettled([listarMotocicletas(), listarReservas(), consultarHistorial(), solicitarAPI("/mantenimientos")])
            .then(([motos, reservas, historial, mantenimientos]) => {
                if (!vigente) return;
                setResumen({
                    motocicletas: motos.status === "fulfilled" && motos.value.correcto ? motos.value.datos.length : null,
                    reservas: reservas.status === "fulfilled" && reservas.value.correcto ? (reservas.value.datos.datos ?? []).filter(r => r.estado === "Activa").length : null,
                    analisis: historial.status === "fulfilled" && historial.value.correcto ? historial.value.datos.cantidad : null,
                    mantenimientos: mantenimientos.status === "fulfilled" && mantenimientos.value.correcto ? mantenimientos.value.datos.cantidad : null
                });
            });
        return () => { vigente = false; };
    }, []);

    return (

        <div className="space-y-8">

            {/* Bienvenida */}
            <section>

                <div className="
                    mb-3 inline-flex items-center gap-2
                    rounded-full border border-orange-500/20
                    bg-orange-500/10 px-3 py-1.5
                    text-xs font-medium text-orange-400
                ">

                    <Sparkles size={14} />

                    TECNOLOGÍA E INTELIGENCIA ARTIFICIAL

                </div>

                <h1 className="
                    text-3xl font-black tracking-tight
                    text-white md:text-4xl
                ">

                    Bienvenido a MotoAssist

                    <span className="ml-2 text-orange-500">
                        AI
                    </span>

                </h1>

                <p className="mt-3 text-sm text-slate-400">

                    Gestiona tus motocicletas y recibe orientación
                    mecánica inteligente desde un solo lugar.

                </p>

            </section>

            <section aria-label="Resumen de actividad">
                <h2 className="mb-4 text-xl font-bold">Resumen real</h2>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[["Motocicletas", resumen?.motocicletas, Bike], ["Reservas activas", resumen?.reservas, CalendarDays], ["Análisis guardados", resumen?.analisis, History], ["Mantenimientos", resumen?.mantenimientos, Wrench]].map(([titulo, total, Icono]) => <article key={titulo} className="rounded-2xl border border-slate-800 bg-[#151B28] p-5"><div className="flex items-center justify-between"><span className="text-sm text-slate-400">{titulo}</span><Icono size={20} className="text-orange-400"/></div><p className="mt-3 text-3xl font-black" aria-live="polite">{total ?? "—"}</p></article>)}
                </div>
                {!resumen && <p role="status" className="mt-3 text-xs text-slate-500">Consultando recursos…</p>}
                {resumen && Object.values(resumen).some(valor => valor === null) && <p className="mt-3 text-xs text-amber-400">Algunos conteos no están disponibles porque su servicio no respondió.</p>}
            </section>

            {/* Tarjeta principal */}
            <section className="
                relative overflow-hidden rounded-3xl
                border border-orange-500/20
                bg-linear-to-br from-[#1C2433]
                via-[#151B28] to-[#111827]
                p-6 md:p-10
            ">

                <div className="
                    pointer-events-none absolute
                    -right-20 -top-20 h-80 w-80
                    rounded-full bg-orange-500/10
                    blur-[100px]
                " />

                <div className="
                    relative z-10 grid items-center
                    gap-8 lg:grid-cols-2
                ">

                    <div>

                        <div className="
                            mb-5 flex h-14 w-14
                            items-center justify-center
                            rounded-2xl bg-orange-500/10
                            text-orange-400
                        ">

                            <BrainCircuit size={30} />

                        </div>

                        <h2 className="
                            text-3xl font-black leading-tight
                            text-white md:text-4xl
                        ">

                            Tu motocicleta.

                            <br />

                            <span className="text-orange-500">
                                Nuestra inteligencia.
                            </span>

                        </h2>

                        <p className="
                            mt-5 max-w-lg text-sm
                            leading-relaxed text-slate-400
                        ">

                            Describe los síntomas de tu motocicleta
                            y obtén una orientación preventiva
                            utilizando Gemini, Groq y nuestro
                            motor independiente de seguridad.

                        </p>

                        <Link
                            to="/analisis"
                            className="
                                mt-7 inline-flex items-center
                                gap-3 rounded-xl bg-orange-500
                                px-6 py-3.5 text-sm font-bold
                                text-white transition-all
                                hover:bg-orange-600
                            "
                        >

                            Iniciar nuevo análisis

                            <ArrowRight size={19} />

                        </Link>

                    </div>

                    {/* Ilustracion mediante iconos */}
                    <div className="
                        flex min-h-60 items-center
                        justify-center
                    ">

                        <div className="
                            relative flex h-56 w-56
                            items-center justify-center
                            rounded-full border
                            border-orange-500/20
                            bg-orange-500/5
                        ">

                            <div className="
                                absolute inset-4 rounded-full
                                border border-dashed
                                border-orange-500/20
                            " />

                            <Bike
                                size={125}
                                strokeWidth={1.3}
                                className="text-orange-400"
                            />

                            <div className="
                                absolute -left-3 top-8
                                rounded-xl border border-slate-700
                                bg-[#151B28] p-3
                            ">

                                <Activity
                                    size={25}
                                    className="text-orange-400"
                                />

                            </div>

                            <div className="
                                absolute -right-3 bottom-8
                                rounded-xl border border-slate-700
                                bg-[#151B28] p-3
                            ">

                                <ShieldCheck
                                    size={25}
                                    className="text-emerald-400"
                                />

                            </div>

                        </div>

                    </div>

                </div>

            </section>

            {/* Accesos rapidos */}
            <section>

                <h2 className="mb-5 text-xl font-bold">
                    Accesos rápidos
                </h2>

                <div className="grid gap-4 md:grid-cols-3">

                    {accesos.map((acceso) => {

                        const Icono = acceso.icono;

                        return (

                            <Link
                                key={acceso.ruta}
                                to={acceso.ruta}
                                className="
                                    group rounded-2xl
                                    border border-slate-800
                                    bg-[#151B28] p-5
                                    transition-all
                                    hover:border-orange-500/40
                                    hover:bg-[#1C2433]
                                "
                            >

                                <div className="
                                    mb-5 flex items-center
                                    justify-between
                                ">

                                    <div className="
                                        flex h-12 w-12
                                        items-center justify-center
                                        rounded-xl bg-orange-500/10
                                    ">

                                        <Icono
                                            size={24}
                                            className="text-orange-400"
                                        />

                                    </div>

                                    <ChevronRight
                                        size={20}
                                        className="
                                            text-slate-500
                                            group-hover:text-orange-400
                                        "
                                    />

                                </div>

                                <h3 className="font-bold text-white">

                                    {acceso.titulo}

                                </h3>

                                <p className="mt-2 text-sm text-slate-400">

                                    {acceso.descripcion}

                                </p>

                            </Link>

                        );

                    })}

                </div>

            </section>

            {/* Motor de inteligencia artificial */}
            <section>

                <h2 className="mb-5 text-xl font-bold">
                    Nuestra tecnología
                </h2>

                <div className="grid gap-4 md:grid-cols-3">

                    {/* Gemini */}
                    <div className="
                        rounded-2xl border border-slate-800
                        bg-[#151B28] p-5
                    ">

                        <Sparkles
                            size={28}
                            className="mb-4 text-blue-400"
                        />

                        <h3 className="font-bold">
                            Google Gemini
                        </h3>

                        <p className="
                            mt-2 text-sm leading-relaxed
                            text-slate-400
                        ">

                            Genera hipótesis de revisión a partir
                            de los síntomas reportados.

                        </p>

                    </div>

                    {/* Groq */}
                    <div className="
                        rounded-2xl border border-slate-800
                        bg-[#151B28] p-5
                    ">

                        <Zap
                            size={28}
                            className="mb-4 text-orange-400"
                        />

                        <h3 className="font-bold">
                            Groq AI
                        </h3>

                        <p className="
                            mt-2 text-sm leading-relaxed
                            text-slate-400
                        ">

                            Proporciona una segunda evaluación
                            independiente de los síntomas.

                        </p>

                    </div>

                    {/* Motor de seguridad */}
                    <div className="
                        rounded-2xl border border-slate-800
                        bg-[#151B28] p-5
                    ">

                        <ShieldCheck
                            size={28}
                            className="mb-4 text-emerald-400"
                        />

                        <h3 className="font-bold">
                            Motor de seguridad
                        </h3>

                        <p className="
                            mt-2 text-sm leading-relaxed
                            text-slate-400
                        ">

                            Identifica señales de riesgo mediante
                            reglas preventivas independientes.

                        </p>

                    </div>

                </div>

            </section>

            {/* Advertencia de seguridad */}
            <section className="
                flex items-start gap-4 rounded-2xl
                border border-orange-500/20
                bg-orange-500/5 p-5
            ">

                <Wrench
                    size={24}
                    className="shrink-0 text-orange-400"
                />

                <div>

                    <h3 className="font-semibold text-orange-400">

                        Tu seguridad es nuestra prioridad

                    </h3>

                    <p className="
                        mt-2 text-sm leading-relaxed
                        text-slate-400
                    ">

                        MotoAssist AI proporciona orientación
                        preventiva y posibles sistemas de revisión.
                        No confirma averías ni reemplaza una
                        inspección mecánica profesional.

                    </p>

                </div>

            </section>

        </div>

    );
}
