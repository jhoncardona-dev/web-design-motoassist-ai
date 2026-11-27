import {
    Bike,
    CalendarDays,
    Gauge,
    Pencil,
    Trash2,
    BrainCircuit,
    ArrowRight,
    Hash
} from "lucide-react";

export default function TarjetaMotocicleta({
    motocicleta,
    onEditar,
    onEliminar,
    onAnalizar,
    procesando = false
}) {

    return (

        <article className="
            group overflow-hidden rounded-2xl
            border border-slate-800
            bg-[#151B28] transition-all
            hover:border-orange-500/30
        ">

            {/* Encabezado visual */}
            <div className="
                relative flex h-44 items-center
                justify-center overflow-hidden
                bg-linear-to-br from-[#1C2433]
                to-[#0B0F19]
            ">

                <div className="
                    pointer-events-none absolute
                    h-44 w-44 rounded-full
                    bg-orange-500/10 blur-3xl
                " />

                <div className="
                    relative flex h-28 w-28
                    items-center justify-center
                    rounded-full border
                    border-orange-500/20
                    bg-orange-500/5
                ">

                    <Bike
                        size={68}
                        strokeWidth={1.4}
                        className="
                            text-orange-400
                            transition-transform duration-300
                            group-hover:scale-110
                        "
                    />

                </div>

                {/* Placa */}
                <div className="
                    absolute right-4 top-4
                    flex items-center gap-1.5
                    rounded-lg border border-slate-700
                    bg-[#0B0F19] px-3 py-2
                ">

                    <Hash
                        size={14}
                        className="text-orange-400"
                    />

                    <span className="
                        text-xs font-bold
                        tracking-wider text-white
                    ">

                        {motocicleta.placa}

                    </span>

                </div>

            </div>

            {/* Informacion del vehiculo */}
            <div className="space-y-5 p-5">

                <div>

                    <p className="
                        text-xs font-bold uppercase
                        tracking-widest text-orange-400
                    ">

                        {motocicleta.marca}

                    </p>

                    <h3 className="
                        mt-2 break-words
                        text-xl font-black text-white
                    ">

                        {motocicleta.modelo}

                    </h3>

                </div>

                {/* Especificaciones */}
                <div className="grid grid-cols-2 gap-3">

                    <div className="
                        rounded-xl border border-slate-800
                        bg-[#0B0F19] p-3
                    ">

                        <div className="
                            mb-2 flex items-center gap-2
                            text-xs text-slate-400
                        ">

                            <CalendarDays
                                size={17}
                                className="text-orange-400"
                            />

                            Año

                        </div>

                        <p className="text-lg font-bold">

                            {motocicleta.anio}

                        </p>

                    </div>

                    <div className="
                        rounded-xl border border-slate-800
                        bg-[#0B0F19] p-3
                    ">

                        <div className="
                            mb-2 flex items-center gap-2
                            text-xs text-slate-400
                        ">

                            <Gauge
                                size={17}
                                className="text-orange-400"
                            />

                            Kilometraje

                        </div>

                        <p className="text-lg font-bold">

                            {Number(
                                motocicleta.kilometraje
                            ).toLocaleString("es-CO")}

                            <span className="
                                ml-1 text-xs
                                font-normal text-slate-400
                            ">

                                km

                            </span>

                        </p>

                    </div>

                </div>

                {/* Analisis inteligente */}
                <button
                    type="button"
                    disabled={procesando}
                    onClick={() => onAnalizar(motocicleta)}
                    className="
                        flex w-full items-center
                        justify-center gap-2
                        rounded-xl bg-orange-500
                        px-4 py-3 text-sm font-bold
                        text-white transition-colors
                        hover:bg-orange-600
                        disabled:opacity-50
                    "
                >

                    <BrainCircuit size={20} />

                    Analizar motocicleta

                    <ArrowRight size={17} />

                </button>

                {/* Acciones secundarias */}
                <div className="grid grid-cols-2 gap-3">

                    <button
                        type="button"
                        disabled={procesando}
                        onClick={() => onEditar(motocicleta)}
                        className="
                            flex items-center justify-center
                            gap-2 rounded-xl border
                            border-slate-700 px-3 py-3
                            text-sm font-medium text-slate-300
                            transition-colors
                            hover:border-orange-500/30
                            hover:bg-slate-800
                            hover:text-orange-400
                            disabled:opacity-50
                        "
                    >

                        <Pencil size={17} />

                        Editar

                    </button>

                    <button
                        type="button"
                        disabled={procesando}
                        onClick={() => onEliminar(motocicleta)}
                        className="
                            flex items-center justify-center
                            gap-2 rounded-xl border
                            border-red-500/20 px-3 py-3
                            text-sm font-medium text-red-400
                            transition-colors
                            hover:bg-red-500/10
                            disabled:opacity-50
                        "
                    >

                        <Trash2 size={17} />

                        Eliminar

                    </button>

                </div>

            </div>

        </article>

    );

}