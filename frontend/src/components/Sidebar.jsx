import { NavLink } from "react-router-dom";

import {
    Bike,
    LayoutDashboard,
    BrainCircuit,
    CalendarDays,
    History,
    Settings,
    Wrench,
    ShieldCheck,
    ChevronLeft,
    X
} from "lucide-react";

// Opciones de navegacion
const opcionesMenu = [
    {
        nombre: "Inicio",
        ruta: "/",
        icono: LayoutDashboard
    },
    {
        nombre: "Análisis inteligente",
        ruta: "/analisis",
        icono: BrainCircuit
    },
    {
        nombre: "Mis motocicletas",
        ruta: "/motocicletas",
        icono: Bike
    },
    {
        nombre: "Reservas",
        ruta: "/reservas",
        icono: CalendarDays
    },
    {
        nombre: "Historial",
        ruta: "/historial",
        icono: History
    },
    {
        nombre: "Mantenimientos",
        ruta: "/mantenimientos",
        icono: Wrench
    },
    {
        nombre: "Configuración",
        ruta: "/configuracion",
        icono: Settings
    }
];

export default function Sidebar({
    colapsado = false,
    abierto = false,
    onColapsar,
    onCerrar
}) {

    return (

        <aside
            className={`
                fixed left-0 top-0 z-50
                flex h-screen flex-col
                border-r border-slate-800
                bg-[#111827]
                transition-all duration-300
                ${colapsado ? "lg:w-20" : "lg:w-72"}
                w-72
                ${abierto ? "translate-x-0" : "-translate-x-full"}
                lg:translate-x-0
            `}
        >

            {/* Identidad de la aplicacion */}
            <div className="flex h-24 items-center gap-3 px-5">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500">

                    <Bike size={26} className="text-white" />

                </div>

                <div className={colapsado ? "lg:hidden" : ""}>

                    <h1 className="text-lg font-black tracking-tight text-white">

                        MOTOASSIST
                        <span className="ml-1 text-orange-500">
                            AI
                        </span>

                    </h1>

                    <p className="text-xs text-slate-400">
                        Smart Motorcycle Assistant
                    </p>

                </div>

                <button
                    onClick={onCerrar}
                    aria-label="Cerrar menú"
                    className="ml-auto text-slate-400 lg:hidden"
                >
                    <X size={22} />
                </button>

            </div>

            {/* Separador */}
            <div className="mx-5 border-b border-slate-800" />

            {/* Menu principal */}
            <nav className="flex-1 overflow-y-auto px-3 py-6">

                <p className={`
                    mb-4 px-3 text-[10px]
                    font-bold tracking-[0.2em]
                    text-slate-500
                    ${colapsado ? "lg:hidden" : ""}
                `}>
                    MENÚ PRINCIPAL
                </p>

                <div className="space-y-2">

                    {opcionesMenu.map((opcion) => {

                        const Icono = opcion.icono;

                        return (

                            <NavLink
                                key={opcion.ruta}
                                to={opcion.ruta}
                                end={opcion.ruta === "/"}
                                onClick={onCerrar}
                                title={opcion.nombre}
                                aria-label={opcion.nombre}
                                className={({ isActive }) => `
                                    flex items-center gap-3
                                    rounded-xl px-4 py-3.5
                                    text-sm font-medium
                                    transition-colors
                                    ${colapsado ? "lg:justify-center lg:px-0" : ""}
                                    ${
                                        isActive
                                            ? "bg-orange-500/10 text-orange-400"
                                            : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                    }
                                `}
                            >

                                <Icono
                                    size={21}
                                    className="shrink-0"
                                />

                                <span className={colapsado ? "lg:hidden" : ""}>
                                    {opcion.nombre}
                                </span>

                            </NavLink>

                        );

                    })}

                </div>

            </nav>

            {/* Informacion de seguridad */}
            <div className={`
                mx-4 mb-4 rounded-xl
                border border-slate-800
                bg-slate-900 p-4
                ${colapsado ? "lg:hidden" : ""}
            `}>

                <div className="mb-2 flex items-center gap-2">

                    <ShieldCheck
                        size={19}
                        className="text-orange-400"
                    />

                    <span className="text-xs font-semibold text-white">
                        Orientación preventiva
                    </span>

                </div>

                <p className="text-xs leading-relaxed text-slate-400">

                    Los análisis de IA no reemplazan una inspección mecánica profesional.

                </p>

            </div>

            {/* Boton para contraer el menu */}
            <button
                onClick={onColapsar}
                aria-label={colapsado ? "Expandir menú" : "Contraer menú"}
                className="
                    mx-3 mb-3 hidden items-center
                    justify-center gap-2 rounded-xl
                    border border-slate-800 p-3
                    text-sm text-slate-400
                    transition-colors
                    hover:bg-slate-800 hover:text-white
                    lg:flex
                "
            >

                <ChevronLeft
                    size={19}
                    className={`
                        transition-transform
                        ${colapsado ? "rotate-180" : ""}
                    `}
                />

                {!colapsado && "Contraer menú"}

            </button>

            {/* Version */}
            <div className="border-t border-slate-800 py-4 text-center">

                <p className="text-[10px] tracking-wider text-slate-500">
                    {colapsado ? "V1.0" : "MOTOASSIST AI · V1.0"}
                </p>

            </div>

        </aside>

    );
}
