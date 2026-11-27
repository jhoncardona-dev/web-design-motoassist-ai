import { useState } from "react";

import {
    Bike,
    Save,
    X,
    LoaderCircle,
    AlertTriangle
} from "lucide-react";

const estiloCampo = `
    w-full rounded-xl border border-slate-700
    bg-[#0B0F19] px-4 py-3.5 text-sm text-white
    outline-none transition-colors
    placeholder:text-slate-600
    focus:border-orange-500
    disabled:opacity-50
`;

export default function FormularioMotocicleta({
    motocicleta = null,
    onGuardar,
    onCancelar,
    guardando = false,
    error = ""
}) {

    const modoEdicion = motocicleta !== null;

    const [datos, setDatos] = useState({

        placa: motocicleta?.placa ?? "",

        marca: motocicleta?.marca ?? "",

        modelo: motocicleta?.modelo ?? "",

        anio: motocicleta?.anio ?? "",

        kilometraje: motocicleta?.kilometraje ?? ""

    });

    const [errorLocal, setErrorLocal] = useState("");

    function actualizarCampo(evento) {

        const { name, value } = evento.target;

        setDatos(anterior => ({

            ...anterior,

            [name]: name === "placa"
                ? value.toUpperCase()
                : value

        }));

        setErrorLocal("");

    }

    async function enviarFormulario(evento) {

        evento.preventDefault();

        if (guardando) return;

        if (
            !datos.placa.trim() ||
            !datos.marca.trim() ||
            !datos.modelo.trim()
        ) {

            setErrorLocal(
                "Completa todos los campos obligatorios."
            );

            return;

        }

        const anio = Number(datos.anio);

        const kilometraje = Number(datos.kilometraje);

        if (
            String(datos.anio).trim() === "" ||
            !Number.isInteger(anio) ||
            anio < 1900 ||
            anio > new Date().getFullYear() + 1
        ) {

            setErrorLocal(
                "Ingresa un año válido."
            );

            return;

        }

        if (
            String(datos.kilometraje).trim() === "" ||
            !Number.isFinite(kilometraje) ||
            kilometraje < 0
        ) {

            setErrorLocal(
                "Ingresa un kilometraje válido."
            );

            return;

        }

        setErrorLocal("");

        try {

            await onGuardar({

                placa: datos.placa.trim().toUpperCase(),

                marca: datos.marca.trim(),

                modelo: datos.modelo.trim(),

                anio,

                kilometraje

            });

        } catch (error) {

            setErrorLocal(
                error.message ||
                "No fue posible guardar la motocicleta."
            );

        }

    }

    return (

        <section className="
            rounded-2xl border border-orange-500/20
            bg-[#151B28] p-6
        ">

            {/* Encabezado */}
            <div className="
                mb-6 flex items-center
                justify-between gap-4
            ">

                <div className="flex items-center gap-3">

                    <div className="
                        flex h-12 w-12 shrink-0
                        items-center justify-center
                        rounded-xl bg-orange-500/10
                    ">

                        <Bike
                            size={26}
                            className="text-orange-400"
                        />

                    </div>

                    <div>

                        <h2 className="text-lg font-bold">

                            {modoEdicion
                                ? "Editar motocicleta"
                                : "Registrar motocicleta"}

                        </h2>

                        <p className="mt-1 text-xs text-slate-400">

                            Completa la información del vehículo.

                        </p>

                    </div>

                </div>

                <button
                    type="button"
                    disabled={guardando}
                    onClick={onCancelar}
                    aria-label="Cerrar formulario"
                    className="
                        rounded-lg p-2 text-slate-400
                        hover:bg-slate-800 hover:text-white
                        disabled:opacity-50
                    "
                >

                    <X size={22} />

                </button>

            </div>

            {/* Formulario */}
            <form
                onSubmit={enviarFormulario}
                aria-busy={guardando}
                className="space-y-6"
            >

                {/* Placa */}
                <label className="block space-y-2">

                    <span className="text-sm font-medium">

                        Placa *

                    </span>

                    <input
                        type="text"
                        name="placa"
                        value={datos.placa}
                        onChange={actualizarCampo}
                        placeholder="Ej. ABC12D"
                        className={`${estiloCampo} uppercase`}
                        disabled={guardando || modoEdicion}
                        required
                    />

                    {modoEdicion && (

                        <p className="text-xs text-slate-500">

                            La placa no puede modificarse.

                        </p>

                    )}

                </label>

                <div className="grid gap-5 md:grid-cols-2">

                    {/* Marca */}
                    <label className="space-y-2">

                        <span className="text-sm font-medium">

                            Marca *

                        </span>

                        <input
                            type="text"
                            name="marca"
                            value={datos.marca}
                            onChange={actualizarCampo}
                            placeholder="Ej. Hero"
                            className={estiloCampo}
                            disabled={guardando}
                            required
                        />

                    </label>

                    {/* Modelo */}
                    <label className="space-y-2">

                        <span className="text-sm font-medium">

                            Modelo *

                        </span>

                        <input
                            type="text"
                            name="modelo"
                            value={datos.modelo}
                            onChange={actualizarCampo}
                            placeholder="Ej. Hunk 125 R"
                            className={estiloCampo}
                            disabled={guardando}
                            required
                        />

                    </label>

                    {/* Año */}
                    <label className="space-y-2">

                        <span className="text-sm font-medium">

                            Año *

                        </span>

                        <input
                            type="number"
                            name="anio"
                            value={datos.anio}
                            onChange={actualizarCampo}
                            placeholder="Ej. 2026"
                            min="1900"
                            max={new Date().getFullYear() + 1}
                            step="1"
                            className={estiloCampo}
                            disabled={guardando}
                            required
                        />

                    </label>

                    {/* Kilometraje */}
                    <label className="space-y-2">

                        <span className="text-sm font-medium">

                            Kilometraje *

                        </span>

                        <input
                            type="number"
                            name="kilometraje"
                            value={datos.kilometraje}
                            onChange={actualizarCampo}
                            placeholder="Ej. 5000"
                            min="0"
                            step="any"
                            className={estiloCampo}
                            disabled={guardando}
                            required
                        />

                    </label>

                </div>

                {/* Errores */}
                {(errorLocal || error) && (

                    <div
                        role="alert"
                        className="
                            flex items-start gap-3
                            rounded-xl border
                            border-red-500/30
                            bg-red-500/10 p-4
                            text-sm text-red-400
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
                <div className="
                    flex flex-wrap justify-end
                    gap-3 border-t border-slate-800 pt-5
                ">

                    <button
                        type="button"
                        onClick={onCancelar}
                        disabled={guardando}
                        className="
                            rounded-xl border border-slate-700
                            px-5 py-3 text-sm font-medium
                            text-slate-300 hover:bg-slate-800
                            disabled:opacity-50
                        "
                    >

                        Cancelar

                    </button>

                    <button
                        type="submit"
                        disabled={guardando}
                        className="
                            flex items-center justify-center
                            gap-2 rounded-xl bg-orange-500
                            px-5 py-3 text-sm font-bold
                            text-white hover:bg-orange-600
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                        "
                    >

                        {guardando ? (

                            <>

                                <LoaderCircle
                                    size={19}
                                    className="animate-spin"
                                />

                                Guardando...

                            </>

                        ) : (

                            <>

                                <Save size={19} />

                                {modoEdicion
                                    ? "Guardar cambios"
                                    : "Registrar motocicleta"}

                            </>

                        )}

                    </button>

                </div>

            </form>

        </section>

    );

}