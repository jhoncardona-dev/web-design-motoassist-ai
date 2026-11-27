import {
    CalendarDays,
    Clock,
    Bike,
    CalendarX,
    CheckCircle2,
    AlertCircle,
    FileText
} from "lucide-react";

function formatearFecha(fecha) {

    const valor = new Date(`${fecha}T12:00:00-05:00`);

    if (Number.isNaN(valor.getTime())) {
        return fecha;
    }

    return valor.toLocaleDateString("es-CO", {
        timeZone: "America/Bogota",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

}

export default function TarjetaReserva({

    reserva,
    motocicleta = null,
    onCancelar,
    procesando = false

}) {

    const activa = reserva.estado === "Activa";

    const cancelada = reserva.estado === "Cancelada";

    return (

        <article className="
            flex flex-col rounded-2xl border
            border-slate-800 bg-[#151B28] p-6
            transition-colors hover:border-slate-600
        ">

            {/* Encabezado */}

            <div className="mb-5 flex items-start justify-between gap-3">

                <div className="
                    flex h-14 w-14 shrink-0
                    items-center justify-center
                    rounded-xl bg-orange-500/10
                ">

                    <CalendarDays
                        size={28}
                        className="text-orange-400"
                    />

                </div>

                <span className={`
                    flex items-center gap-1.5
                    rounded-full border px-3 py-1.5
                    text-xs font-semibold

                    ${activa
                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                        : cancelada
                            ? "border-red-500/20 bg-red-500/10 text-red-400"
                            : "border-slate-700 bg-slate-800 text-slate-400"
                    }
                `}>

                    {activa
                        ? <CheckCircle2 size={14} />
                        : cancelada
                            ? <CalendarX size={14} />
                            : <AlertCircle size={14} />
                    }

                    {reserva.estado}

                </span>

            </div>

            {/* Motocicleta */}

            <div className="mb-5">

                <p className="mb-1 text-xs uppercase tracking-wider text-slate-500">

                    Motocicleta

                </p>

                <h3 className="break-words text-lg font-bold text-white">

                    {motocicleta
                        ? `${motocicleta.marca} ${motocicleta.modelo}`
                        : "Motocicleta no disponible"
                    }

                </h3>

                <div className="mt-2 flex items-center gap-2 text-sm text-slate-400">

                    <Bike size={17} />

                    {reserva.placa}

                </div>

            </div>

            {/* Fecha y hora */}

            <div className="mb-5 grid grid-cols-2 gap-3">

                <div className="
                    rounded-xl border
                    border-slate-800 bg-[#0B0F19] p-3
                ">

                    <div className="mb-2 flex items-center gap-2 text-slate-500">

                        <CalendarDays size={16} />

                        <span className="text-xs">

                            Fecha

                        </span>

                    </div>

                    <p className="text-sm font-semibold text-white">

                        {formatearFecha(reserva.fecha)}

                    </p>

                </div>

                <div className="
                    rounded-xl border
                    border-slate-800 bg-[#0B0F19] p-3
                ">

                    <div className="mb-2 flex items-center gap-2 text-slate-500">

                        <Clock size={16} />

                        <span className="text-xs">

                            Hora

                        </span>

                    </div>

                    <p className="text-sm font-semibold text-white">

                        {reserva.hora}

                    </p>

                </div>

            </div>

            {/* Motivo de la reserva */}

            <div className="mb-6 flex-1">

                <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">

                    <FileText size={16} />

                    Motivo del servicio

                </div>

                <p className="
                    whitespace-pre-wrap break-words
                    text-sm leading-relaxed text-slate-300
                ">

                    {reserva.motivo}

                </p>

            </div>

            {/* Acciones */}

            <div className="border-t border-slate-800 pt-4">

                {activa ? (

                    <button
                        type="button"
                        disabled={procesando}
                        onClick={() => onCancelar(reserva)}
                        className="
                            flex w-full items-center
                            justify-center gap-2 rounded-xl
                            border border-red-500/20
                            bg-red-500/5 px-4 py-3
                            text-sm font-medium text-red-400
                            transition-colors hover:bg-red-500/10
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                        "
                    >

                        <CalendarX size={18} />

                        Cancelar reserva

                    </button>

                ) : (

                    <p className="
                        py-2 text-center
                        text-xs text-slate-500
                    ">

                        Esta reserva permanece en el historial.

                    </p>

                )}

            </div>

        </article>

    );

}