import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import {
    Bike,
    Plus,
    Search,
    RefreshCw,
    LoaderCircle,
    AlertTriangle,
    CheckCircle2,
    Gauge
} from "lucide-react";

import FormularioMotocicleta from "../components/FormularioMotocicleta";
import TarjetaMotocicleta from "../components/TarjetaMotocicleta";

import {
    listarMotocicletas,
    registrarMotocicleta,
    actualizarMotocicleta,
    eliminarMotocicleta
} from "../services/motocicletaService";
import { solicitarAPI } from "../services/apiService";

export default function Motocicletas() {

    const navigate = useNavigate();

    const [motocicletas, setMotocicletas] = useState([]);

    const [busqueda, setBusqueda] = useState("");

    const [cargando, setCargando] = useState(true);

    const [procesando, setProcesando] = useState(false);

    const [mostrarFormulario, setMostrarFormulario] =
        useState(false);

    const [motocicletaEditar, setMotocicletaEditar] =
        useState(null);

    const [error, setError] = useState("");

    const [errorFormulario, setErrorFormulario] =
        useState("");

    const [aviso, setAviso] = useState("");

    const operacionActiva = useRef(false);

    // Cargar motocicletas al iniciar
    useEffect(() => {

        let activo = true;

        async function iniciar() {

            try {

                const respuesta =
                    await listarMotocicletas();

                if (!activo) return;

                if (!respuesta.correcto) {

                    throw new Error(
                        "No fue posible consultar las motocicletas."
                    );

                }

                setMotocicletas(
                    respuesta.datos.datos ?? []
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

    // Actualizar la lista
    async function cargarMotocicletas() {

        setCargando(true);
        setError("");

        try {

            const respuesta =
                await listarMotocicletas();

            if (!respuesta.correcto) {

                throw new Error(
                    "No fue posible consultar las motocicletas."
                );

            }

            setMotocicletas(
                respuesta.datos.datos ?? []
            );

        } catch (error) {

            setError(error.message);

        } finally {

            setCargando(false);

        }

    }

    // Abrir formulario de registro
    function abrirRegistro() {

        setMotocicletaEditar(null);
        setErrorFormulario("");
        setAviso("");
        setMostrarFormulario(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }

    // Abrir formulario de edicion
    function abrirEdicion(motocicleta) {

        setMotocicletaEditar(motocicleta);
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
        setMotocicletaEditar(null);
        setErrorFormulario("");

    }

    // Registrar o actualizar motocicleta
    async function guardarMotocicleta(datos) {

        if (operacionActiva.current) return;

        operacionActiva.current = true;

        setProcesando(true);
        setErrorFormulario("");
        setAviso("");

        try {

            const respuesta = motocicletaEditar

                ? await actualizarMotocicleta(
                    motocicletaEditar.placa,
                    datos
                )

                : await registrarMotocicleta(datos);

            if (!respuesta.correcto) {

                if (respuesta.codigo === 409) {

                    throw new Error(
                        "Ya existe una motocicleta con esa placa."
                    );

                }

                throw new Error(

                    respuesta.datos.errores?.join(" ") ||

                    respuesta.datos.mensaje ||

                    "No fue posible guardar la motocicleta."

                );

            }

            const motocicletaGuardada =
                respuesta.datos.datos;

            // Refresh the Sheets report after a successful motorcycle change.
            // A Sheets outage must not undo the local motorcycle save.
            let avisoSheets = "";
            try {
                const sincronizacion = await solicitarAPI(
                    "/google-sheets/exportar",
                    { method: "POST", body: JSON.stringify({}), tiempoMaximo: 30000 }
                );
                if (!sincronizacion.correcto) {
                    avisoSheets = " No se pudo actualizar Google Sheets; reintenta la exportación desde Mantenimientos.";
                }
            } catch {
                avisoSheets = " No se pudo actualizar Google Sheets; reintenta la exportación desde Mantenimientos.";
            }

            if (motocicletaEditar) {

                setMotocicletas(anteriores =>

                    anteriores.map(moto =>

                        moto.placa === motocicletaEditar.placa

                            ? motocicletaGuardada

                            : moto

                    )

                );

                setAviso(
                    `Motocicleta actualizada correctamente.${avisoSheets}`
                );

            } else {

                setMotocicletas(anteriores => [

                    ...anteriores,

                    motocicletaGuardada

                ]);

                setAviso(
                    `Motocicleta registrada correctamente.${avisoSheets}`
                );

            }

            cerrarFormulario();

        } catch (error) {

            setErrorFormulario(error.message);

        } finally {

            operacionActiva.current = false;
            setProcesando(false);

        }

    }

    // Eliminar motocicleta
    async function borrarMotocicleta(motocicleta) {

        if (operacionActiva.current) return;

        const confirmado = window.confirm(

            `¿Deseas eliminar la motocicleta ${
                motocicleta.marca
            } ${
                motocicleta.modelo
            } con placa ${
                motocicleta.placa
            }?\n\nEsta acción no se puede deshacer.`

        );

        if (!confirmado) return;

        operacionActiva.current = true;

        setProcesando(true);
        setError("");
        setAviso("");

        try {

            const respuesta =
                await eliminarMotocicleta(
                    motocicleta.placa
                );

            if (!respuesta.correcto) {

                throw new Error(

                    respuesta.datos.mensaje ||

                    "No fue posible eliminar la motocicleta."

                );

            }

            setMotocicletas(anteriores =>

                anteriores.filter(

                    moto =>
                        moto.placa !== motocicleta.placa

                )

            );
            try {
                const sincronizacion = await solicitarAPI(
                    "/google-sheets/exportar",
                    { method: "POST", body: JSON.stringify({}), tiempoMaximo: 30000 }
                );
                setAviso(sincronizacion.correcto
                    ? "Motocicleta eliminada y Google Sheets actualizado."
                    : "Motocicleta eliminada, pero Sheets no se actualizó. Reintenta desde Mantenimientos.");
            } catch {
                setAviso("Motocicleta eliminada, pero Sheets no se actualizó. Reintenta desde Mantenimientos.");
            }

        } catch (error) {

            setError(error.message);

        } finally {

            operacionActiva.current = false;
            setProcesando(false);

        }

    }

    // Enviar motocicleta seleccionada al analisis
    function analizarMotocicleta(motocicleta) {

        navigate("/analisis", {

            state: {

                motocicleta: {

                    marca: motocicleta.marca,

                    modelo: motocicleta.modelo,

                    anio: motocicleta.anio,

                    kilometraje: motocicleta.kilometraje

                }

            }

        });

    }

    // Filtrar motocicletas
    const termino = busqueda.trim().toLowerCase();

    const motocicletasFiltradas =
        motocicletas.filter(moto =>

            `${moto.placa} ${moto.marca} ${moto.modelo}`
                .toLowerCase()
                .includes(termino)

        );

    const kilometrajeTotal = motocicletas.reduce(

        (total, moto) =>
            total + Number(moto.kilometraje),

        0

    );

    return (

        <div className="mx-auto max-w-7xl space-y-7">

            {/* Encabezado */}
            <section className="
                flex flex-wrap items-center
                justify-between gap-5
            ">

                <div className="flex items-center gap-4">

                    <div className="
                        flex h-16 w-16 shrink-0
                        items-center justify-center
                        rounded-2xl bg-orange-500/10
                    ">

                        <Bike
                            size={32}
                            className="text-orange-400"
                        />

                    </div>

                    <div>

                        <h1 className="
                            text-2xl font-black
                            md:text-3xl
                        ">

                            Mis motocicletas

                        </h1>

                        <p className="
                            mt-2 text-sm text-slate-400
                        ">

                            Registra y administra tus vehículos.

                        </p>

                    </div>

                </div>

                <button
                    type="button"
                    onClick={abrirRegistro}
                    disabled={
                        cargando ||
                        procesando ||
                        mostrarFormulario
                    }
                    className="
                        flex items-center gap-2
                        rounded-xl bg-orange-500
                        px-5 py-3.5 text-sm font-bold
                        hover:bg-orange-600
                        disabled:opacity-50
                    "
                >

                    <Plus size={21} />

                    Registrar motocicleta

                </button>

            </section>

            {/* Estadisticas */}
            <section className="grid gap-4 md:grid-cols-2">

                <article className="
                    rounded-2xl border border-slate-800
                    bg-[#151B28] p-5
                ">

                    <Bike
                        size={27}
                        className="text-orange-400"
                    />

                    <p className="mt-4 text-3xl font-black">

                        {cargando || error
                            ? "—"
                            : motocicletas.length}

                    </p>

                    <p className="mt-2 text-sm text-slate-400">

                        Motocicletas registradas

                    </p>

                </article>

                <article className="
                    rounded-2xl border border-slate-800
                    bg-[#151B28] p-5
                ">

                    <Gauge
                        size={27}
                        className="text-blue-400"
                    />

                    <p className="mt-4 text-3xl font-black">

                        {cargando || error
                            ? "—"
                            : kilometrajeTotal.toLocaleString("es-CO")}

                        <span className="
                            ml-2 text-sm
                            font-normal text-slate-400
                        ">

                            km

                        </span>

                    </p>

                    <p className="mt-2 text-sm text-slate-400">

                        Kilometraje acumulado registrado

                    </p>

                </article>

            </section>

            {/* Formulario */}
            {mostrarFormulario && (

                <FormularioMotocicleta

                    key={
                        motocicletaEditar?.placa ??
                        "nueva"
                    }

                    motocicleta={motocicletaEditar}

                    onGuardar={guardarMotocicleta}

                    onCancelar={cerrarFormulario}

                    guardando={procesando}

                    error={errorFormulario}

                />

            )}

            {/* Mensaje de error */}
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
                        size={21}
                        className="shrink-0"
                    />

                    {error}

                </div>

            )}

            {/* Mensaje de confirmacion */}
            {aviso && (

                <div
                    role="status"
                    className="
                        flex items-center gap-3
                        rounded-xl border border-emerald-500/30
                        bg-emerald-500/10 p-4
                        text-sm text-emerald-400
                    "
                >

                    <CheckCircle2 size={21} />

                    {aviso}

                </div>

            )}

            {/* Buscador */}
            <section className="
                flex flex-wrap items-center gap-3
                rounded-2xl border border-slate-800
                bg-[#151B28] p-4
            ">

                <div className="
                    flex min-w-0 flex-1 items-center gap-3
                    rounded-xl border border-slate-700
                    bg-[#0B0F19] px-4 py-3
                    focus-within:border-orange-500
                ">

                    <Search
                        size={21}
                        className="shrink-0 text-slate-500"
                    />

                    <input
                        type="search"
                        aria-label="Buscar motocicletas"
                        value={busqueda}
                        onChange={evento =>
                            setBusqueda(evento.target.value)
                        }
                        placeholder="Buscar por placa, marca o modelo..."
                        className="
                            w-full min-w-0 bg-transparent
                            text-sm text-white outline-none
                            placeholder:text-slate-500
                        "
                    />

                </div>

                <button
                    type="button"
                    onClick={cargarMotocicletas}
                    disabled={cargando || procesando}
                    className="
                        flex items-center gap-2
                        rounded-xl border border-slate-700
                        px-4 py-3 text-sm text-slate-300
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

            {/* Lista de motocicletas */}
            <section className="space-y-5">

                <div className="
                    flex flex-wrap items-center
                    justify-between gap-3
                ">

                    <h2 className="text-xl font-bold">

                        Vehículos registrados

                    </h2>

                    <span className="text-sm text-slate-400">

                        {cargando
                            ? "Consultando..."
                            : `${motocicletasFiltradas.length} resultados`}

                    </span>

                </div>

                {cargando ? (

                    <div className="
                        rounded-2xl border border-slate-800
                        bg-[#151B28] p-12 text-center
                    ">

                        <LoaderCircle
                            size={40}
                            className="
                                mx-auto animate-spin
                                text-orange-400
                            "
                        />

                        <p className="mt-4 text-sm text-slate-400">

                            Cargando motocicletas...

                        </p>

                    </div>

                ) : motocicletasFiltradas.length === 0 ? (

                    <div className="
                        rounded-2xl border border-dashed
                        border-slate-700 bg-[#151B28]
                        p-12 text-center
                    ">

                        <Bike
                            size={55}
                            className="mx-auto text-slate-600"
                        />

                        <h3 className="mt-5 text-lg font-bold">

                            {error

                                ? "No se pudieron cargar los vehículos"

                                : termino

                                    ? "No se encontraron resultados"

                                    : "Aún no tienes motocicletas"}

                        </h3>

                        <p className="mt-3 text-sm text-slate-400">

                            {error

                                ? "Intenta actualizar la información."

                                : termino

                                    ? "Prueba con otra placa, marca o modelo."

                                    : "Registra tu primera motocicleta para comenzar."}

                        </p>

                        {!termino && !error && (

                            <button
                                type="button"
                                onClick={abrirRegistro}
                                disabled={
                                    procesando ||
                                    mostrarFormulario
                                }
                                className="
                                    mx-auto mt-6 flex
                                    items-center gap-2
                                    rounded-xl bg-orange-500
                                    px-5 py-3 text-sm font-bold
                                    hover:bg-orange-600
                                    disabled:opacity-50
                                "
                            >

                                <Plus size={19} />

                                Registrar primera motocicleta

                            </button>

                        )}

                    </div>

                ) : (

                    <div className="
                        grid gap-5
                        md:grid-cols-2
                        2xl:grid-cols-3
                    ">

                        {motocicletasFiltradas.map(moto => (

                            <TarjetaMotocicleta

                                key={moto.id}

                                motocicleta={moto}

                                onEditar={abrirEdicion}

                                onEliminar={borrarMotocicleta}

                                onAnalizar={analizarMotocicleta}

                                procesando={
                                    procesando ||
                                    mostrarFormulario ||
                                    Boolean(error)
                                }

                            />

                        ))}

                    </div>

                )}

            </section>

        </div>

    );

}
