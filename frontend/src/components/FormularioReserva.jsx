import { useState, useEffect } from "react";

import {
    CalendarDays,
    Clock,
    Bike,
    LoaderCircle,
    AlertTriangle,
    CalendarCheck
} from "lucide-react";

import {
    consultarDisponibilidad
} from "../services/reservaService";

const estiloCampo = `
    w-full rounded-xl border border-slate-700
    bg-[#0B0F19] px-4 py-3 text-sm text-white
    outline-none focus:border-orange-500
    disabled:opacity-60
`;

function obtenerFechaActual() {

    const partes = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Bogota",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const valores = Object.fromEntries(
        partes.map(parte => [
            parte.type,
            parte.value
        ])
    );

    return `${valores.year}-${valores.month}-${valores.day}`;

}

export default function FormularioReserva({

    motocicletas = [],
    onGuardar,
    onCancelar,
    guardando = false,
    error = ""

}) {

    const [datos, setDatos] = useState({

        placa: "",
        fecha: "",
        hora: "",
        motivo: ""

    });

    const [horarios, setHorarios] = useState([]);

    const [cargandoHorarios, setCargandoHorarios] =
        useState(false);

    const [errorHorario, setErrorHorario] =
        useState("");

    const [errorLocal, setErrorLocal] =
        useState("");

    const [version, setVersion] = useState(0);

    // Consultar disponibilidad cuando cambia la fecha
    useEffect(() => {

        let activo = true;

        setHorarios([]);
        setErrorHorario("");
        setCargandoHorarios(false);

        setDatos(anterior => ({
            ...anterior,
            hora: ""
        }));

        if (!datos.fecha) {
            return;
        }

        async function cargarHorarios() {

            setCargandoHorarios(true);

            try {

                const respuesta =
                    await consultarDisponibilidad(
                        datos.fecha
                    );

                if (!activo) return;

                if (!respuesta.correcto) {

                    setErrorHorario(
                        respuesta.datos?.mensaje ||
                        "No fue posible consultar los horarios."
                    );

                    return;

                }

                const disponibles =
                    respuesta.datos?.datos?.horarios;

                if (!Array.isArray(disponibles)) {

                    throw new Error(
                        "La disponibilidad recibida no es válida."
                    );

                }

                setHorarios(disponibles);

            } catch (error) {

                if (activo) {

                    setErrorHorario(error.message);

                }

            } finally {

                if (activo) {

                    setCargandoHorarios(false);

                }

            }

        }

        cargarHorarios();

        return () => {

            activo = false;

        };

    }, [datos.fecha, version]);

    // Actualizar los campos
    function actualizarCampo(evento) {

        const { name, value } = evento.target;

        setDatos(anterior => ({

            ...anterior,

            [name]: value,

            ...(name === "fecha" ? { hora: "" } : {})

        }));

        setErrorLocal("");

    }

    // Seleccionar horario disponible
    function seleccionarHora(hora) {

        setDatos(anterior => ({

            ...anterior,

            hora

        }));

        setErrorLocal("");

    }

    // Enviar reserva
    async function enviarFormulario(evento) {

        evento.preventDefault();

        if (guardando || cargandoHorarios) return;

        if (
            !datos.placa ||
            !datos.fecha ||
            !datos.hora ||
            !datos.motivo.trim()
        ) {

            setErrorLocal(
                "Completa todos los campos de la reserva."
            );

            return;

        }

        if (datos.motivo.trim().length > 500) {

            setErrorLocal(
                "El motivo no puede superar los 500 caracteres."
            );

            return;

        }

        const horarioValido = horarios.some(
            horario =>
                horario.hora === datos.hora &&
                horario.disponible
        );

        if (!horarioValido) {

            setErrorLocal(
                "Selecciona un horario disponible."
            );

            return;

        }

        try {

            await onGuardar({

                ...datos,

                motivo: datos.motivo.trim()

            });

        } catch (error) {

            setErrorLocal(error.message);

        }

    }

    return (

        <form
            onSubmit={enviarFormulario}
            aria-busy={guardando}
            className="
                space-y-6 rounded-2xl border
                border-slate-800 bg-[#151B28] p-6
            "
        >

            {/* Encabezado */}

            <div className="flex items-center gap-3">

                <CalendarCheck
                    size={27}
                    className="text-orange-400"
                />

                <div>

                    <h2 className="text-xl font-bold">

                        Agendar servicio mecánico

                    </h2>

                    <p className="mt-1 text-sm text-slate-400">

                        Selecciona tu motocicleta y un horario disponible.

                    </p>

                </div>

            </div>

            {/* Motocicleta */}

            <label className="block space-y-2">

                <span className="flex items-center gap-2 text-sm font-medium">

                    <Bike size={17} />

                    Seleccionar motocicleta

                </span>

                <select
                    name="placa"
                    value={datos.placa}
                    onChange={actualizarCampo}
                    className={estiloCampo}
                    disabled={guardando}
                    required
                >

                    <option value="">

                        Selecciona una motocicleta

                    </option>

                    {motocicletas.map(moto => (

                        <option
                            key={moto.placa}
                            value={moto.placa}
                        >

                            {moto.marca} {moto.modelo} — {moto.placa}

                        </option>

                    ))}

                </select>

            </label>

            {/* Fecha */}

            <label className="block space-y-2">

                <span className="flex items-center gap-2 text-sm font-medium">

                    <CalendarDays size={17} />

                    Fecha de la reserva

                </span>

                <input
                    type="date"
                    name="fecha"
                    value={datos.fecha}
                    min={obtenerFechaActual()}
                    onChange={actualizarCampo}
                    className={estiloCampo}
                    disabled={guardando}
                    required
                />

            </label>

            {/* Horarios */}

            <section className="space-y-3">

                <div className="flex items-center justify-between gap-2">

                    <h3 className="flex items-center gap-2 text-sm font-medium">

                        <Clock size={17} />

                        Horarios disponibles

                    </h3>

                    {datos.fecha && (

                        <button
                            type="button"
                            disabled={guardando || cargandoHorarios}
                            onClick={() => setVersion(valor => valor + 1)}
                            className="text-xs text-orange-400 hover:underline disabled:opacity-50"
                        >

                            Actualizar horarios

                        </button>

                    )}

                </div>

                {!datos.fecha && (

                    <p className="text-sm text-slate-500">

                        Selecciona una fecha para consultar la disponibilidad.

                    </p>

                )}

                {cargandoHorarios && (

                    <div className="flex items-center gap-3 text-sm text-slate-400">

                        <LoaderCircle
                            size={20}
                            className="animate-spin text-orange-400"
                        />

                        Consultando horarios...

                    </div>

                )}

                {errorHorario && (

                    <div
                        role="alert"
                        className="
                            flex items-center gap-2 rounded-xl
                            border border-red-500/20
                            bg-red-500/10 p-4 text-sm text-red-400
                        "
                    >

                        <AlertTriangle size={20} />

                        {errorHorario}

                    </div>

                )}

                {!cargandoHorarios && horarios.length > 0 && (

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">

                        {horarios.map(horario => {

                            const seleccionado =
                                datos.hora === horario.hora;

                            return (

                                <button
                                    key={horario.hora}
                                    type="button"
                                    aria-pressed={seleccionado}
                                    disabled={
                                        !horario.disponible ||
                                        guardando
                                    }
                                    onClick={() =>
                                        seleccionarHora(horario.hora)
                                    }
                                    className={`
                                        rounded-xl border p-3
                                        text-center transition-all

                                        ${seleccionado
                                            ? "border-orange-500 bg-orange-500/20 text-orange-400"
                                            : horario.disponible
                                                ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400 hover:border-emerald-400"
                                                : "border-slate-800 bg-slate-900 text-slate-600"
                                        }

                                        disabled:cursor-not-allowed
                                    `}
                                >

                                    <p className="font-bold">

                                        {horario.hora}

                                    </p>

                                    <p className="mt-1 text-[11px]">

                                        {seleccionado
                                            ? "Seleccionado"
                                            : horario.motivo}

                                    </p>

                                </button>

                            );

                        })}

                    </div>

                )}

                <p className="text-xs text-slate-500">

                    Atención de lunes a sábado, de 8:00 a. m.
                    a 6:00 p. m. Hora de Colombia.

                </p>

            </section>

            {/* Motivo */}

            <label className="block space-y-2">

                <span className="text-sm font-medium">

                    Motivo de la reserva

                </span>

                <textarea
                    name="motivo"
                    value={datos.motivo}
                    onChange={actualizarCampo}
                    rows={4}
                    maxLength={500}
                    placeholder="Ej. Revisión general, cambio de aceite o mantenimiento preventivo..."
                    className={`${estiloCampo} resize-y`}
                    disabled={guardando}
                    required
                />

                <p className="text-right text-xs text-slate-500">

                    {datos.motivo.length} / 500 caracteres

                </p>

            </label>

            {/* Errores */}

            {(errorLocal || error) && (

                <div
                    role="alert"
                    className="
                        flex items-start gap-3 rounded-xl
                        border border-red-500/20
                        bg-red-500/10 p-4 text-sm text-red-400
                    "
                >

                    <AlertTriangle
                        size={20}
                        className="shrink-0"
                    />

                    {errorLocal || error}

                </div>

            )}

            {/* Botones */}

            <div className="flex flex-col gap-3 sm:flex-row">

                <button
                    type="button"
                    onClick={onCancelar}
                    disabled={guardando}
                    className="
                        flex-1 rounded-xl border
                        border-slate-700 px-5 py-3
                        font-medium text-slate-300
                        hover:bg-slate-800
                        disabled:opacity-50
                    "
                >

                    Cancelar

                </button>

                <button
                    type="submit"
                    disabled={
                        guardando ||
                        cargandoHorarios ||
                        !datos.hora ||
                        motocicletas.length === 0
                    }
                    className="
                        flex flex-1 items-center
                        justify-center gap-2 rounded-xl
                        bg-orange-500 px-5 py-3
                        font-bold text-white
                        hover:bg-orange-600
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                    "
                >

                    {guardando ? (

                        <>

                            <LoaderCircle
                                size={20}
                                className="animate-spin"
                            />

                            Guardando reserva...

                        </>

                    ) : (

                        <>

                            <CalendarCheck size={20} />

                            Confirmar reserva

                        </>

                    )}

                </button>

            </div>

        </form>

    );

}