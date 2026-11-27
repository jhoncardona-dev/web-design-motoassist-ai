import { useState, useEffect } from "react";

import {
    History,
    ClipboardList,
    BrainCircuit,
    ShieldAlert,
    Filter,
    Search,
    Eye,
    Trash2,
    RefreshCw,
    LoaderCircle,
    AlertTriangle,
    ArrowLeft,
    CalendarDays
} from "lucide-react";

import {
    consultarHistorial,
    consultarDiagnostico,
    eliminarDiagnostico
} from "../services/apiService";

import ResultadoAnalisis from "../components/ResultadoAnalisis";

const estiloPanel = `
    rounded-2xl border border-slate-800
    bg-[#151B28] p-5
`;

const estiloCampo = `
    w-full rounded-xl border border-slate-700
    bg-[#0B0F19] px-4 py-3 text-sm
    text-white outline-none
    focus:border-orange-500
`;

const filtrosIniciales = {
    marca: "",
    modelo: "",
    nivelRiesgo: "",
    tipo: ""
};

const nombresTipos = {
    comparacion: "Comparación inteligente",
    gemini: "Google Gemini",
    groq: "Groq AI"
};

const riesgos = {
    bajo: {
        nombre: "Bajo",
        estilo: "bg-emerald-500/10 text-emerald-400"
    },
    medio: {
        nombre: "Medio",
        estilo: "bg-yellow-500/10 text-yellow-400"
    },
    alto: {
        nombre: "Alto",
        estilo: "bg-red-500/10 text-red-400"
    },
    indeterminado: {
        nombre: "Indeterminado",
        estilo: "bg-slate-800 text-slate-300"
    }
};

function formatearFecha(fecha) {

    const valor = new Date(fecha);

    if (Number.isNaN(valor.getTime())) {
        return "Fecha no disponible";
    }

    return valor.toLocaleString("es-CO", {
        dateStyle: "medium",
        timeStyle: "short"
    });

}

function EtiquetaRiesgo({ nivel }) {

    const riesgo =
        riesgos[nivel] ?? riesgos.indeterminado;

    return (

        <span className={`
            rounded-full px-3 py-1.5
            text-xs font-semibold
            ${riesgo.estilo}
        `}>

            {riesgo.nombre}

        </span>

    );
}

export default function Historial() {

    const [registros, setRegistros] = useState([]);

    const [filtros, setFiltros] =
        useState({ ...filtrosIniciales });

    const [filtrosAplicados, setFiltrosAplicados] =
        useState({ ...filtrosIniciales });

    const [cargando, setCargando] = useState(true);

    const [error, setError] = useState("");

    const [seleccionado, setSeleccionado] = useState(null);

    const [procesando, setProcesando] = useState(false);

    const [aviso, setAviso] = useState("");

    // Cargar historial al entrar en la pantalla
    useEffect(() => {

        let activo = true;

        async function iniciar() {

            try {

                const respuesta =
                    await consultarHistorial();

                if (!activo) return;

                if (!respuesta.correcto) {

                    throw new Error(
                        "No fue posible consultar el historial."
                    );

                }

                setRegistros(
                    respuesta.datos.historial ?? []
                );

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

        iniciar();

        return () => {
            activo = false;
        };

    }, []);

    // Consultar y filtrar registros
    async function cargarHistorial(
        filtrosConsulta = filtrosAplicados
    ) {

        setCargando(true);
        setError("");

        try {

            const respuesta = await consultarHistorial(
                filtrosConsulta
            );

            if (!respuesta.correcto) {

                throw new Error(
                    "No fue posible consultar el historial."
                );

            }

            setRegistros(
                respuesta.datos.historial ?? []
            );

            setFiltrosAplicados({
                ...filtrosConsulta
            });

        } catch (error) {

            setError(error.message);

        } finally {

            setCargando(false);

        }

    }

    function actualizarFiltro(evento) {

        const { name, value } = evento.target;

        setFiltros(anterior => ({
            ...anterior,
            [name]: value
        }));

    }

    function aplicarFiltros(evento) {

        evento.preventDefault();

        setAviso("");

        cargarHistorial({
            ...filtros,
            marca: filtros.marca.trim(),
            modelo: filtros.modelo.trim()
        });

    }

    function limpiarFiltros() {

        const nuevosFiltros = {
            ...filtrosIniciales
        };

        setFiltros(nuevosFiltros);
        setAviso("");

        cargarHistorial(nuevosFiltros);

    }

    // Consultar el resultado completo
    async function verAnalisis(id) {

        if (procesando) return;

        setProcesando(true);
        setError("");
        setAviso("");

        try {

            const respuesta =
                await consultarDiagnostico(id);

            if (!respuesta.correcto) {

                throw new Error(
                    "No fue posible obtener este análisis."
                );

            }

            setSeleccionado(
                respuesta.datos.diagnostico
            );

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        } catch (error) {

            setError(error.message);

        } finally {

            setProcesando(false);

        }

    }

    // Eliminar un registro
    async function borrarAnalisis(registro) {

        if (procesando) return;

        const confirmado = window.confirm(

            `¿Deseas eliminar el análisis de ${
                registro.motocicleta.marca
            } ${
                registro.motocicleta.modelo
            }?\n\nEsta acción no se puede deshacer.`

        );

        if (!confirmado) return;

        setProcesando(true);
        setError("");
        setAviso("");

        try {

            const respuesta =
                await eliminarDiagnostico(registro.id);

            if (!respuesta.correcto) {

                throw new Error(
                    "No fue posible eliminar el análisis."
                );

            }

            setRegistros(anteriores =>
                anteriores.filter(
                    item => item.id !== registro.id
                )
            );

            setAviso(
                "Análisis eliminado correctamente."
            );

        } catch (error) {

            setError(error.message);

        } finally {

            setProcesando(false);

        }

    }

    const cantidadComparaciones = registros.filter(
        registro => registro.tipo === "comparacion"
    ).length;

    const cantidadRiesgoAlto = registros.filter(
        registro => registro.nivelRiesgo === "alto"
    ).length;

    // Vista individual del analisis
    if (seleccionado) {

        return (

            <div className="mx-auto max-w-5xl space-y-6">

                <button
                    type="button"
                    onClick={() => setSeleccionado(null)}
                    className="
                        flex items-center gap-2
                        text-sm font-semibold
                        text-orange-400
                        hover:text-orange-300
                    "
                >

                    <ArrowLeft size={20} />

                    Volver al historial

                </button>

                <section className={estiloPanel}>

                    <div className="
                        flex items-center gap-2
                        text-xs text-slate-400
                    ">

                        <CalendarDays size={16} />

                        {formatearFecha(
                            seleccionado.fecha
                        )}

                    </div>

                    <h3 className="mt-4 font-bold">

                        Síntomas registrados

                    </h3>

                    <p className="
                        mt-2 whitespace-pre-wrap
                        break-words text-sm
                        leading-relaxed text-slate-400
                    ">

                        {seleccionado.sintomas}

                    </p>

                </section>

                {seleccionado.resultado ? (

                    <ResultadoAnalisis
                        resultado={
                            seleccionado.resultado
                        }
                    />

                ) : (

                    <p className={estiloPanel}>

                        El resultado completo no está
                        disponible.

                    </p>

                )}

            </div>

        );

    }

    // Vista principal del historial
    return (

        <div className="mx-auto max-w-6xl space-y-7">

            {/* Encabezado */}
            <section className="
                flex flex-wrap items-center
                justify-between gap-4
            ">

                <div className="flex items-center gap-4">

                    <div className="
                        flex h-16 w-16 shrink-0
                        items-center justify-center
                        rounded-2xl bg-orange-500/10
                    ">

                        <History
                            size={32}
                            className="text-orange-400"
                        />

                    </div>

                    <div>

                        <h1 className="
                            text-2xl font-black
                            md:text-3xl
                        ">

                            Historial de análisis

                        </h1>

                        <p className="
                            mt-2 text-sm text-slate-400
                        ">

                            Consulta tus orientaciones
                            mecánicas anteriores.

                        </p>

                    </div>

                </div>

                <button
                    type="button"
                    disabled={cargando || procesando}
                    onClick={() => cargarHistorial()}
                    className="
                        flex items-center gap-2
                        rounded-xl border
                        border-slate-700 px-4 py-3
                        text-sm text-slate-300
                        hover:bg-slate-800
                        disabled:opacity-50
                    "
                >

                    <RefreshCw
                        size={18}
                        className={
                            cargando ? "animate-spin" : ""
                        }
                    />

                    Actualizar

                </button>

            </section>

            {/* Estadisticas de los registros consultados */}
            <section className="grid gap-4 md:grid-cols-3">

                {[
                    {
                        nombre: "Análisis encontrados",
                        valor: registros.length,
                        icono: ClipboardList,
                        color: "text-orange-400"
                    },
                    {
                        nombre: "Comparaciones",
                        valor: cantidadComparaciones,
                        icono: BrainCircuit,
                        color: "text-blue-400"
                    },
                    {
                        nombre: "Registros de riesgo alto",
                        valor: cantidadRiesgoAlto,
                        icono: ShieldAlert,
                        color: "text-red-400"
                    }
                ].map(item => {

                    const Icono = item.icono;

                    return (

                        <article
                            key={item.nombre}
                            className={estiloPanel}
                        >

                            <Icono
                                size={27}
                                className={item.color}
                            />

                            <p className="
                                mt-4 text-3xl font-black
                            ">

                                {cargando ? "—" : item.valor}

                            </p>

                            <p className="
                                mt-2 text-sm text-slate-400
                            ">

                                {item.nombre}

                            </p>

                        </article>

                    );

                })}

            </section>

            {/* Filtros */}
            <form
                onSubmit={aplicarFiltros}
                className={estiloPanel}
            >

                <div className="mb-5 flex items-center gap-3">

                    <Filter
                        size={21}
                        className="text-orange-400"
                    />

                    <h2 className="font-bold">

                        Filtrar historial

                    </h2>

                </div>

                <div className="grid gap-4 md:grid-cols-2">

                    <label className="space-y-2">

                        <span className="text-sm">

                            Marca

                        </span>

                        <input
                            name="marca"
                            value={filtros.marca}
                            onChange={actualizarFiltro}
                            placeholder="Ej. Hero"
                            className={estiloCampo}
                            disabled={cargando || procesando}
                        />

                    </label>

                    <label className="space-y-2">

                        <span className="text-sm">

                            Modelo

                        </span>

                        <input
                            name="modelo"
                            value={filtros.modelo}
                            onChange={actualizarFiltro}
                            placeholder="Ej. Hunk 125 R"
                            className={estiloCampo}
                            disabled={cargando || procesando}
                        />

                    </label>

                    <label className="space-y-2">

                        <span className="text-sm">

                            Nivel de riesgo

                        </span>

                        <select
                            name="nivelRiesgo"
                            value={filtros.nivelRiesgo}
                            onChange={actualizarFiltro}
                            className={estiloCampo}
                            disabled={cargando || procesando}
                        >

                            <option value="">
                                Todos los niveles
                            </option>

                            <option value="bajo">Bajo</option>
                            <option value="medio">Medio</option>
                            <option value="alto">Alto</option>

                            <option value="indeterminado">
                                Indeterminado
                            </option>

                        </select>

                    </label>

                    <label className="space-y-2">

                        <span className="text-sm">

                            Motor de IA

                        </span>

                        <select
                            name="tipo"
                            value={filtros.tipo}
                            onChange={actualizarFiltro}
                            className={estiloCampo}
                            disabled={cargando || procesando}
                        >

                            <option value="">
                                Todos los motores
                            </option>

                            <option value="comparacion">
                                Comparación inteligente
                            </option>

                            <option value="gemini">
                                Gemini
                            </option>

                            <option value="groq">
                                Groq
                            </option>

                        </select>

                    </label>

                </div>

                <div className="mt-5 flex flex-wrap gap-3">

                    <button
                        type="submit"
                        disabled={cargando || procesando}
                        className="
                            flex items-center gap-2
                            rounded-xl bg-orange-500
                            px-5 py-3 text-sm font-bold
                            hover:bg-orange-600
                            disabled:opacity-50
                        "
                    >

                        <Search size={18} />

                        Aplicar filtros

                    </button>

                    <button
                        type="button"
                        disabled={cargando || procesando}
                        onClick={limpiarFiltros}
                        className="
                            rounded-xl border
                            border-slate-700 px-5 py-3
                            text-sm text-slate-300
                            hover:bg-slate-800
                            disabled:opacity-50
                        "
                    >

                        Limpiar filtros

                    </button>

                </div>

            </form>

            {/* Mensajes */}
            {error && (

                <div
                    role="alert"
                    className="
                        flex items-start gap-3
                        rounded-xl border border-red-500/30
                        bg-red-500/10 p-4
                        text-sm text-red-400
                    "
                >

                    <AlertTriangle
                        size={20}
                        className="shrink-0"
                    />

                    {error}

                </div>

            )}

            {aviso && (

                <div
                    role="status"
                    className="
                        rounded-xl border
                        border-emerald-500/30
                        bg-emerald-500/10 p-4
                        text-sm text-emerald-400
                    "
                >

                    {aviso}

                </div>

            )}

            {/* Lista de registros */}
            <section className="space-y-4">

                <h2 className="text-xl font-bold">

                    Análisis registrados

                </h2>

                {cargando ? (

                    <div className={`
                        ${estiloPanel}
                        py-12 text-center
                    `}>

                        <LoaderCircle
                            size={36}
                            className="
                                mx-auto animate-spin
                                text-orange-400
                            "
                        />

                        <p className="
                            mt-4 text-sm text-slate-400
                        ">

                            Cargando historial...

                        </p>

                    </div>

                ) : registros.length === 0 ? (

                    <div className={`
                        ${estiloPanel}
                        py-12 text-center
                    `}>

                        <History
                            size={45}
                            className="
                                mx-auto text-slate-600
                            "
                        />

                        <h3 className="mt-4 font-bold">

                            {error
                                ? "Historial no disponible"
                                : "No se encontraron análisis"}

                        </h3>

                        <p className="
                            mt-2 text-sm text-slate-400
                        ">

                            {error
                                ? "Intenta actualizar el historial."
                                : "Realiza un análisis o modifica los filtros."}

                        </p>

                    </div>

                ) : (

                    registros.map(registro => (

                        <article
                            key={registro.id}
                            className={estiloPanel}
                        >

                            <div className="
                                flex flex-wrap items-start
                                justify-between gap-4
                            ">

                                <div className="
                                    flex min-w-0
                                    items-start gap-3
                                ">

                                    <div className="
                                        rounded-xl
                                        bg-orange-500/10
                                        p-3
                                    ">

                                        <ClipboardList
                                            size={23}
                                            className="
                                                text-orange-400
                                            "
                                        />

                                    </div>

                                    <div className="min-w-0">

                                        <h3 className="
                                            break-words
                                            font-bold
                                        ">

                                            {registro.motocicleta.marca}{" "}
                                            {registro.motocicleta.modelo}

                                        </h3>

                                        <p className="
                                            mt-1 text-sm
                                            text-slate-400
                                        ">

                                            {nombresTipos[
                                                registro.tipo
                                            ] ?? registro.tipo}

                                        </p>

                                        <p className="
                                            mt-2 text-xs
                                            text-slate-500
                                        ">

                                            {formatearFecha(
                                                registro.fecha
                                            )}

                                        </p>

                                    </div>

                                </div>

                                <EtiquetaRiesgo
                                    nivel={
                                        registro.nivelRiesgo
                                    }
                                />

                            </div>

                            <p className="
                                mt-4 line-clamp-2
                                break-words text-sm
                                leading-relaxed
                                text-slate-400
                            ">

                                {registro.sintomas}

                            </p>

                            <div className="
                                mt-5 flex flex-wrap
                                justify-end gap-3
                                border-t border-slate-800
                                pt-4
                            ">

                                <button
                                    type="button"
                                    disabled={procesando}
                                    onClick={() =>
                                        verAnalisis(registro.id)
                                    }
                                    className="
                                        flex items-center gap-2
                                        rounded-xl border
                                        border-orange-500/20
                                        bg-orange-500/10
                                        px-4 py-2.5 text-sm
                                        text-orange-400
                                        hover:bg-orange-500/20
                                        disabled:opacity-50
                                    "
                                >

                                    <Eye size={18} />

                                    Ver análisis

                                </button>

                                <button
                                    type="button"
                                    disabled={procesando}
                                    onClick={() =>
                                        borrarAnalisis(registro)
                                    }
                                    aria-label="Eliminar análisis"
                                    className="
                                        flex items-center gap-2
                                        rounded-xl border
                                        border-red-500/20
                                        px-4 py-2.5 text-sm
                                        text-red-400
                                        hover:bg-red-500/10
                                        disabled:opacity-50
                                    "
                                >

                                    <Trash2 size={18} />

                                    Eliminar

                                </button>

                            </div>

                        </article>

                    ))

                )}

            </section>

        </div>

    );

}