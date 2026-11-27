import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

export default function MainLayout() {

    // Estado del menu lateral
    const [colapsado, setColapsado] = useState(false);

    // Estado del menu en dispositivos moviles
    const [menuAbierto, setMenuAbierto] = useState(false);

    const location = useLocation();

    // Cerrar menu movil al cambiar de pantalla
    useEffect(() => {

        setMenuAbierto(false);

    }, [location.pathname]);

    // Cerrar menu con la tecla Escape
    useEffect(() => {

        function manejarTecla(evento) {

            if (evento.key === "Escape") {
                setMenuAbierto(false);
            }

        }

        window.addEventListener("keydown", manejarTecla);

        return () => {

            window.removeEventListener(
                "keydown",
                manejarTecla
            );

        };

    }, []);

    return (

        <div className="min-h-screen bg-[#0B0F19] text-white">

            {/* Fondo oscuro del menu movil */}
            {menuAbierto && (

                <button
                    type="button"
                    onClick={() => setMenuAbierto(false)}
                    aria-label="Cerrar menú lateral"
                    className="
                        fixed inset-0 z-40
                        bg-black/60 backdrop-blur-sm
                        lg:hidden
                    "
                />

            )}

            {/* Menu lateral */}
            <Sidebar
                colapsado={colapsado}
                abierto={menuAbierto}
                onColapsar={() => setColapsado(valor => !valor)}
                onCerrar={() => setMenuAbierto(false)}
            />

            {/* Contenido principal */}
            <div
                className={`
                    flex min-h-screen min-w-0 flex-col
                    transition-all duration-300
                    ${colapsado ? "lg:ml-20" : "lg:ml-72"}
                `}
            >

                {/* Barra superior */}
                <Header
                    onAbrirMenu={() => setMenuAbierto(true)}
                />

                {/* Contenido de cada pantalla */}
                <main className="
                    mx-auto w-full max-w-[1600px]
                    min-w-0 flex-1
                    p-4 sm:p-6 lg:p-8
                ">

                    <Outlet />

                </main>

                {/* Pie de pagina */}
                <footer className="
                    border-t border-slate-800
                    px-6 py-5 text-center
                ">

                    <p className="text-xs text-slate-500">

                        © {new Date().getFullYear()} MotoAssist AI.
                        Asistencia inteligente para motocicletas.

                    </p>

                    <p className="mt-2 text-[11px] text-slate-500">

                        Orientación preventiva. No reemplaza una
                        inspección mecánica profesional.

                    </p>

                </footer>

            </div>

        </div>

    );
}