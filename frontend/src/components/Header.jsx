import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";

import {
    Menu,
    UserRound,
    ShieldCheck
} from "lucide-react";

import {
    obtenerConfiguracion
} from "../services/configuracionService";

// Titulos de las pantallas
const titulos = {
    "/": "Panel de control",
    "/analisis": "Análisis inteligente",
    "/motocicletas": "Mis motocicletas",
    "/reservas": "Reservas",
    "/historial": "Historial de análisis",
    "/configuracion": "Configuración"
};

export default function Header({ onAbrirMenu }) {

    const location = useLocation();

    const titulo =
        titulos[location.pathname] ?? "MotoAssist AI";

    // Obtener configuracion inicial
    const [configuracion, setConfiguracion] = useState(
        obtenerConfiguracion
    );

    // Escuchar cambios de configuracion
    useEffect(() => {

        function actualizarConfiguracion() {

            setConfiguracion(
                obtenerConfiguracion()
            );

        }

        window.addEventListener(
            "motoassist:configuracion",
            actualizarConfiguracion
        );

        window.addEventListener(
            "storage",
            actualizarConfiguracion
        );

        return () => {

            window.removeEventListener(
                "motoassist:configuracion",
                actualizarConfiguracion
            );

            window.removeEventListener(
                "storage",
                actualizarConfiguracion
            );

        };

    }, []);

    return (

        <header className="
            sticky top-0 z-30
            flex h-20 items-center justify-between
            gap-4 border-b border-slate-800
            bg-[#0B0F19]/95
            px-4 backdrop-blur-xl
            sm:px-6 lg:px-8
        ">

            {/* Titulo y menu movil */}

            <div className="flex items-center gap-4">

                <button
                    type="button"
                    onClick={onAbrirMenu}
                    aria-label="Abrir menú"
                    className="
                        rounded-lg border border-slate-800
                        p-2.5 text-slate-400
                        transition-colors
                        hover:bg-slate-800 hover:text-white
                        lg:hidden
                    "
                >

                    <Menu size={22} />

                </button>

                <div>

                    <h2 className="
                        text-lg font-bold text-white
                        sm:text-xl
                    ">

                        {titulo}

                    </h2>

                    <p className="
                        hidden text-xs text-slate-400
                        sm:block
                    ">

                        Asistencia inteligente para motocicletas

                    </p>

                </div>

            </div>

            {/* Opciones superiores */}

            <div className="flex items-center gap-3 sm:gap-5">

                {/* Indicador de orientacion */}

                <div className="
                    hidden items-center gap-2
                    rounded-full border border-orange-500/20
                    bg-orange-500/10 px-3 py-2
                    md:flex
                ">

                    <ShieldCheck
                        size={16}
                        className="text-orange-400"
                    />

                    <span className="text-xs font-medium text-orange-400">

                        Orientación preventiva

                    </span>

                </div>

                {/* Separador */}

                <div className="
                    hidden h-9 w-px bg-slate-800
                    sm:block
                " />

                {/* Perfil local */}

                <div className="flex items-center gap-3">

                    <div className="
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-xl border border-orange-500/20
                        bg-orange-500/10
                    ">

                        <UserRound
                            size={21}
                            className="text-orange-400"
                        />

                    </div>

                    <div className="hidden min-w-0 sm:block">

                        <p
                            title={configuracion.nombreUsuario}
                            className="
                                max-w-[150px] truncate
                                text-sm font-semibold text-white
                            "
                        >

                            {configuracion.nombreUsuario}

                        </p>

                        <p className="text-xs text-slate-500">

                            Perfil local

                        </p>

                    </div>

                </div>

            </div>

        </header>

    );

}