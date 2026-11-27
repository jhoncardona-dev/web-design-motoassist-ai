import { useState, useEffect, useRef } from "react";

import {
    CalendarDays,
    CalendarCheck,
    CalendarX,
    Plus,
    Search,
    RefreshCw,
    LoaderCircle,
    AlertTriangle,
    CheckCircle2
} from "lucide-react";

import { Link } from "react-router-dom";

import FormularioReserva from "../components/FormularioReserva";
import TarjetaReserva from "../components/TarjetaReserva";

import {
    listarReservas,
    registrarReserva,
    cancelarReserva
} from "../services/reservaService";

import {
    listarMotocicletas
} from "../services/motocicletaService";

export default function Reservas() {

    const [reservas, setReservas] = useState([]);
    const [motocicletas, setMotocicletas] = useState([]);

    const [cargando, setCargando] = useState(true);
    const [procesando, setProcesando] = useState(false);

    const [mostrarFormulario, setMostrarFormulario] =
        useState(false);

    const [busqueda, setBusqueda] = useState("");
    const [filtroEstado, setFiltroEstado] = useState("Todas");

    const [error, setError] = useState("");
    const [errorFormulario, setErrorFormulario] = useState("");
    const [aviso, setAviso] = useState("");

    const operacionActiva = useRef(false);

    // Consultar reservas y motocicletas
    async function obtenerDatos() {

        const [respuestaReservas, respuestaMotos] =
            await Promise.all([
                listarReservas(),
                listarMotocicletas()
            ]);

        if (!respuestaReservas.correcto) {

            throw new Error(
                respuestaReservas.datos?.mensaje ||
                "No fue posible consultar las reservas."
            );

        }

        if (!respuestaMotos.correcto) {

            throw new Error(
                respuestaMotos.datos?.mensaje ||
                "No fue posible consultar las motocicletas."
            );

        }

        const listaReservas = respuestaReservas.datos?.datos;
        const listaMotos = respuestaMotos.datos?.datos;

        if (
            !Array.isArray(listaReservas) ||
            !Array.isArray(listaMotos)
        ) {

            throw new Error(
                "El servidor devolvió datos inválidos."
            );

        }

        return {
            reservas: listaReservas,
            motocicletas: listaMotos
        };

    }

    // Carga inicial
    useEffect(() => {

        let activo = true;

        async function cargarDatos() {

            try {

                const datos = await obtenerDatos();

                if (!activo) return;

                setReservas(datos.reservas);
                setMotocicletas(datos.motocicletas);

            } catch (error) {

                if (activo) {
                    setError(error.message);
                }

            } finally {

                if (activo) {
                    setCargando(false);
                }

            }

        }

        cargarDatos();

        return () => {
            activo = false;
        };

    }, []);

    // Actualizar información
    async function actualizarDatos() {

        if (operacionActiva.current) return;

        operacionActiva.current = true;

        setCargando(true);
        setError("");

        try {

            const datos = await obtenerDatos();

            setReservas(datos.reservas);
            setMotocicletas(datos.motocicletas);

        } catch (error) {

            setError(error.message);

        } finally {

            setCargando(false);
            operacionActiva.current = false;

        }

    }

    // Abrir formulario
    function abrirFormulario() {

        setErrorFormulario("");
        setAviso("");
        setMostrarFormulario(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }

    // Cerrar formulario
    function cerrarFormulario() {

        setMostrarFormulario(false);
        setErrorFormulario("");

    }

    // Registrar reserva
    async function guardarReserva(datos) {

        if (operacionActiva.current) return;

        operacionActiva.current = true;

        setProcesando(true);
        setErrorFormulario("");
        setAviso("");

        try {

            const respuesta =
                await registrarReserva(datos);

            if (!respuesta.correcto) {

                const mensaje = respuesta.datos?.errores
                    ?.join(" ") ||
                    respuesta.datos?.mensaje ||
                    "No fue posible registrar la reserva.";

                if (respuesta.codigo === 409) {

                    setErrorFormulario(
                        `${mensaje} Actualiza los horarios y selecciona otro.`
                    );

                } else {

                    setErrorFormulario(mensaje);

                }

                return;

            }

            const nuevaReserva = respuesta.datos?.datos;

            if (!nuevaReserva?.id) {

                throw new Error(
                    "La respuesta de la reserva no es válida."
                );

            }

            setReservas(anterior => [
                ...anterior,
                nuevaReserva
            ]);

            setFiltroEstado("Todas");
            setBusqueda("");

            cerrarFormulario();

            setAviso(
                "Tu reserva fue registrada correctamente."
            );

        } catch (error) {

            setErrorFormulario(error.message);

        } finally {

            setProcesando(false);
            operacionActiva.current = false;

        }

    }

    // Cancelar reserva
    async function cancelarCita(reserva) {

        if (operacionActiva.current) return;

        const confirmar = window.confirm(

            `¿Deseas cancelar la reserva del ${reserva.fecha} a las ${reserva.hora}?`

        );

        if (!confirmar) return;

        operacionActiva.current = true;

        setProcesando(true);
        setError("");
        setAviso("");

        try {

            const respuesta =
                await cancelarReserva(reserva.id);

            if (!respuesta.correcto) {

                throw new Error(
                    respuesta.datos?.mensaje ||
                    "No fue posible cancelar la reserva."
                );

            }

            const reservaActualizada =
                respuesta.datos?.datos;

            if (!reservaActualizada?.id) {

                throw new Error(
                    "La respuesta de cancelación no es válida."
                );

            }

            setReservas(anterior =>
                anterior.map(item =>
                    item.id === reserva.id
                        ? reservaActualizada
                        : item
                )
            );

            setAviso(
                "La reserva fue cancelada correctamente."
            );

        } catch (error) {

            setError(error.message);

        } finally {

            setProcesando(false);
            operacionActiva.current = false;

        }

    }

    // Estadísticas
    const totalReservas = reservas.length;

    const reservasActivas = reservas.filter(
        reserva => reserva.estado === "Activa"
    ).length;

    const reservasCanceladas = reservas.filter(
        reserva => reserva.estado === "Cancelada"
    ).length;

    // Buscar y filtrar reservas
    const textoBusqueda = busqueda.trim().toLowerCase();

    const reservasFiltradas = reservas.filter(reserva => {

        const moto = motocicletas.find(
            item => item.placa === reserva.placa
        );

        const contenido = [
            reserva.placa,
            reserva.motivo,
            reserva.fecha,
            moto?.marca,
            moto?.modelo
        ].join(" ").toLowerCase();

        const coincideBusqueda =
            contenido.includes(textoBusqueda);

        const coincideEstado =
            filtroEstado === "Todas" ||
            reserva.estado === filtroEstado;

        return coincideBusqueda && coincideEstado;

    }).sort((a, b) => {

        if (
            a.estado === "Activa" &&
            b.estado !== "Activa"
        ) return -1;

        if (
            a.estado !== "Activa" &&
            b.estado === "Activa"
        ) return 1;

        return `${b.fecha} ${b.hora}`.localeCompare(
            `${a.fecha} ${a.hora}`
        );

    });

    const estadisticas = [
        {
            nombre: "Reservas totales",
            cantidad: totalReservas,
            icono: CalendarDays,
            color: "text-orange-400",
            fondo: "bg-orange-500/10"
        },
        {
            nombre: "Reservas activas",
            cantidad: reservasActivas,
            icono: CalendarCheck,
            color: "text-emerald-400",
            fondo: "bg-emerald-500/10"
        },
        {
            nombre: "Reservas canceladas",
            cantidad: reservasCanceladas,
            icono: CalendarX,
            color: "text-red-400",
            fondo: "bg-red-500/10"
        }
    ];

    return (

        <div className="mx-auto max-w-7xl space-y-7">

            {/* Encabezado */}

            <section className="
                flex flex-col gap-5
                sm:flex-row sm:items-center
                sm:justify-between
            ">

                <div className="flex items-center gap-4">

                    <div className="
                        flex h-16 w-16 shrink-0
                        items-center justify-center
                        rounded-2xl bg-orange-500/10
                    ">

                        <CalendarDays
                            size={32}
                            className="text-orange-400"
                        />

                    </div>

                    <div>

                        <h1 className="text-3xl font-black">

                            Mis reservas

                        </h1>

                        <p className="mt-2 text-sm text-slate-400">

                            Agenda y administra tus servicios mecánicos.

                        </p>

                    </div>

                </div>

                <button
                    type="button"
                    onClick={abrirFormulario}
                    disabled={
                        cargando ||
                        procesando ||
                        mostrarFormulario ||
                        motocicletas.length === 0 ||
                        Boolean(error)
                    }
                    className="
                        flex items-center justify-center
                        gap-2 rounded-xl bg-orange-500
                        px-5 py-3 font-bold text-white
                        hover:bg-orange-600
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                    "
                >

                    <Plus size={21} />

                    Nueva reserva

                </button>

            </section>

            {/* Estadísticas */}

            <section className="grid gap-4 sm:grid-cols-3">

                {estadisticas.map(item => {

                    const Icono = item.icono;

                    return (

                        <article
                            key={item.nombre}
                            className="
                                rounded-2xl border
                                border-slate-800
                                bg-[#151B28] p-5
                            "
                        >

                            <div className={`
                                mb-4 flex h-11 w-11
                                items-center justify-center
                                rounded-xl ${item.fondo}
                            `}>

                                <Icono
                                    size={23}
                                    className={item.color}
                                />

                            </div>

                            <p className="text-3xl font-black">

                                {cargando ? "—" : item.cantidad}

                            </p>

                            <p className="mt-2 text-sm text-slate-400">

                                {item.nombre}

                            </p>

                        </article>

                    );

                })}

            </section>

            {/* Mensaje exitoso */}

            {aviso && (

                <div
                    role="status"
                    className="
                        flex items-center gap-3
                        rounded-xl border
                        border-emerald-500/20
                        bg-emerald-500/10 p-4
                        text-sm text-emerald-400
                    "
                >

                    <CheckCircle2 size={21} />

                    {aviso}

                </div>

            )}

            {/* Mensaje de error */}

            {error && (

                <div
                    role="alert"
                    className="
                        flex items-start gap-3
                        rounded-xl border
                        border-red-500/20
                        bg-red-500/10 p-4
                        text-sm text-red-400
                    "
                >

                    <AlertTriangle size={21} />

                    {error}

                </div>

            )}

            {/* Sin motocicletas */}

            {!cargando && !error && motocicletas.length === 0 && (

                <section className="
                    rounded-2xl border
                    border-orange-500/20
                    bg-orange-500/5 p-5
                ">

                    <h2 className="font-bold text-orange-400">

                        Registra una motocicleta primero

                    </h2>

                    <p className="mt-2 text-sm text-slate-400">

                        Necesitas una motocicleta registrada
                        para solicitar una reserva.

                    </p>

                    <Link
                        to="/motocicletas"
                        className="
                            mt-4 inline-block text-sm
                            font-semibold text-orange-400
                            hover:underline
                        "
                    >

                        Ir a Mis motocicletas

                    </Link>

                </section>

            )}

            {/* Formulario */}

            {mostrarFormulario && (

                <FormularioReserva
                    motocicletas={motocicletas}
                    onGuardar={guardarReserva}
                    onCancelar={cerrarFormulario}
                    guardando={procesando}
                    error={errorFormulario}
                />

            )}

            {/* Filtros */}

            <section className="
                flex flex-col gap-3 rounded-2xl
                border border-slate-800
                bg-[#151B28] p-4 lg:flex-row
            ">

                <div className="relative flex-1">

                    <Search
                        size={19}
                        className="
                            absolute left-4 top-1/2
                            -translate-y-1/2 text-slate-500
                        "
                    />

                    <input
                        type="search"
                        value={busqueda}
                        onChange={evento =>
                            setBusqueda(evento.target.value)
                        }
                        aria-label="Buscar reservas"
                        placeholder="Buscar por placa, motivo o motocicleta..."
                        className="
                            w-full rounded-xl border
                            border-slate-700 bg-[#0B0F19]
                            py-3 pl-11 pr-4 text-sm
                            outline-none focus:border-orange-500
                        "
                    />

                </div>

                <select
                    value={filtroEstado}
                    aria-label="Filtrar por estado"
                    onChange={evento =>
                        setFiltroEstado(evento.target.value)
                    }
                    className="
                        rounded-xl border border-slate-700
                        bg-[#0B0F19] px-4 py-3 text-sm
                        outline-none focus:border-orange-500
                    "
                >

                    <option value="Todas">Todas las reservas</option>

                    <option value="Activa">Activas</option>

                    <option value="Cancelada">Canceladas</option>

                </select>

                <button
                    type="button"
                    onClick={actualizarDatos}
                    disabled={
                        cargando ||
                        procesando ||
                        mostrarFormulario
                    }
                    className="
                        flex items-center justify-center
                        gap-2 rounded-xl border
                        border-slate-700 px-4 py-3
                        text-sm hover:bg-slate-800
                        disabled:opacity-50
                    "
                >

                    <RefreshCw
                        size={18}
                        className={cargando ? "animate-spin" : ""}
                    />

                    Actualizar

                </button>

            </section>

            {/* Listado */}

            {cargando ? (

                <section className="py-16 text-center">

                    <LoaderCircle
                        size={40}
                        className="
                            mx-auto animate-spin
                            text-orange-400
                        "
                    />

                    <p className="mt-4 text-sm text-slate-400">

                        Consultando reservas...

                    </p>

                </section>

            ) : reservasFiltradas.length === 0 ? (

                <section className="
                    rounded-2xl border border-slate-800
                    bg-[#151B28] p-12 text-center
                ">

                    <CalendarDays
                        size={45}
                        className="mx-auto text-slate-600"
                    />

                    <h2 className="mt-4 text-lg font-bold">

                        {error
                            ? "No fue posible cargar las reservas"
                            : "No hay reservas para mostrar"}

                    </h2>

                    <p className="mt-2 text-sm text-slate-400">

                        {error
                            ? "Intenta actualizar la información."
                            : "Agenda una nueva cita o modifica los filtros."}

                    </p>

                </section>

            ) : (

                <section className="
                    grid gap-5 md:grid-cols-2
                    2xl:grid-cols-3
                ">

                    {reservasFiltradas.map(reserva => (

                        <TarjetaReserva
                            key={reserva.id}
                            reserva={reserva}
                            motocicleta={
                                motocicletas.find(
                                    moto => moto.placa === reserva.placa
                                ) ?? null
                            }
                            onCancelar={cancelarCita}
                            procesando={
                                procesando ||
                                mostrarFormulario ||
                                Boolean(error)
                            }
                        />

                    ))}

                </section>

            )}

        </div>

    );

}