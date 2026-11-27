import {
    BrainCircuit,
    Sparkles,
    Zap,
    ShieldAlert,
    ShieldCheck,
    Wrench,
    Clock,
    GitMerge,
    AlertTriangle,
    CheckCircle2,
    XCircle,
    History,
    ClipboardList
} from "lucide-react";

const coloresRiesgo = {
    bajo: {
        nombre: "Riesgo bajo",
        estilo: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
    },
    medio: {
        nombre: "Riesgo medio",
        estilo: "border-yellow-500/30 bg-yellow-500/10 text-yellow-400"
    },
    alto: {
        nombre: "Riesgo alto",
        estilo: "border-red-500/30 bg-red-500/10 text-red-400"
    },
    indeterminado: {
        nombre: "Riesgo indeterminado",
        estilo: "border-slate-600 bg-slate-800 text-slate-300"
    }
};

const estiloPanel = `
    rounded-2xl border border-slate-800
    bg-[#151B28] p-6
`;

// Formatear tiempo de respuesta
function formatearTiempo(tiempo) {

    if (!Number.isFinite(tiempo) || tiempo < 0) {
        return "No disponible";
    }

    return `${(tiempo / 1000).toFixed(2)} segundos`;

}

// Mostrar nivel de riesgo
function NivelRiesgo({ nivel }) {

    const riesgo =
        coloresRiesgo[nivel] ??
        coloresRiesgo.indeterminado;

    return (

        <span className={`
            inline-flex rounded-full border
            px-3 py-1.5 text-xs font-bold
            ${riesgo.estilo}
        `}>

            {riesgo.nombre}

        </span>

    );
}

// Tarjeta individual de cada proveedor
function TarjetaProveedor({
    nombre,
    icono: Icono,
    color,
    resultado
}) {

    const disponible =
        resultado?.estado === "correcto" ||
        resultado?.disponible === true;

    const analisis = resultado?.analisis;

    const sistemas =
        resultado?.orientacionPublica?.sistemasPosibles ??
        analisis?.posiblesCausas ??
        [];

    return (

        <article className={estiloPanel}>

            <div className="mb-5 flex items-center gap-3">

                <Icono size={28} className={color} />

                <h3 className="text-lg font-bold">
                    {nombre}
                </h3>

            </div>

            {disponible ? (

                <>

                    <div className="
                        mb-5 flex items-center gap-2
                        text-sm text-emerald-400
                    ">

                        <CheckCircle2 size={17} />

                        Análisis disponible

                    </div>

                    <div className="
                        mb-5 flex items-center gap-2
                        text-xs text-slate-400
                    ">

                        <Clock size={16} />

                        {formatearTiempo(
                            resultado?.tiempoRespuesta
                        )}

                    </div>

                    <h4 className="mb-3 text-sm font-bold">

                        Posibles sistemas de revisión

                    </h4>

                    {sistemas.length > 0 ? (

                        <div className="space-y-3">

                            {sistemas.map((sistema, indice) => (

                                <div
                                    key={indice}
                                    className="
                                        rounded-xl border
                                        border-slate-800
                                        bg-[#0B0F19] p-4
                                    "
                                >

                                    <p className="text-sm font-semibold">

                                        {sistema.nombre}

                                    </p>

                                    {sistema.explicacion && (

                                        <p className="
                                            mt-2 text-xs
                                            leading-relaxed
                                            text-slate-400
                                        ">

                                            {sistema.explicacion}

                                        </p>

                                    )}

                                </div>

                            ))}

                        </div>

                    ) : (

                        <p className="text-sm text-slate-400">

                            No se identificaron sistemas
                            específicos de revisión.

                        </p>

                    )}

                </>

            ) : (

                <div className="
                    flex items-start gap-3
                    rounded-xl border border-slate-700
                    bg-slate-800/50 p-4
                ">

                    <XCircle
                        size={20}
                        className="shrink-0 text-slate-400"
                    />

                    <p className="text-sm text-slate-400">

                        No fue posible obtener un análisis
                        válido de este proveedor.

                    </p>

                </div>

            )}

        </article>

    );
}

// Componente principal
export default function ResultadoAnalisis({ resultado }) {

    if (!resultado) {
        return null;
    }

    const seguridad = resultado.informeSeguridad;

    const motocicleta = resultado.motocicleta;

    const comparacion = resultado.comparacion;

    const esComparacion = Boolean(comparacion);

    const coincidencias =
        resultado.coincidenciasMecanicas?.coincidencias ?? [];

    const diferencias =
        resultado.diferenciasMecanicas;

    const historial = resultado.historial;

    const conclusion =
        resultado.conclusionCombinada;

    return (

        <div className="space-y-6">

            {/* Encabezado del resultado */}
            <section className={estiloPanel}>

                <div className="flex items-center gap-3">

                    <ClipboardList
                        size={28}
                        className="text-orange-400"
                    />

                    <h2 className="text-xl font-bold">

                        Resultado del análisis

                    </h2>

                </div>

                {motocicleta && (

                    <p className="mt-3 text-sm text-slate-400">

                        {motocicleta.marca}{" "}
                        {motocicleta.modelo}

                        {motocicleta.anio &&
                            ` · ${motocicleta.anio}`}

                        {motocicleta.kilometraje != null &&
                            ` · ${motocicleta.kilometraje} km`}

                    </p>

                )}

                {resultado.analisisParcial && (

                    <div className="
                        mt-4 flex items-start gap-2
                        rounded-xl border border-yellow-500/20
                        bg-yellow-500/10 p-3
                        text-sm text-yellow-400
                    ">

                        <AlertTriangle
                            size={19}
                            className="shrink-0"
                        />

                        Solo se obtuvo un análisis válido
                        de uno de los proveedores.

                    </div>

                )}

            </section>

            {/* Informe de seguridad */}
            <section className={`
                rounded-2xl border p-6
                ${
                    seguridad?.nivelRiesgo === "alto"
                        ? "border-red-500/40 bg-red-500/5"
                        : "border-slate-800 bg-[#151B28]"
                }
            `}>

                <div className="
                    mb-5 flex flex-wrap
                    items-center justify-between gap-3
                ">

                    <div className="flex items-center gap-3">

                        <ShieldAlert
                            size={26}
                            className="text-orange-400"
                        />

                        <h3 className="text-lg font-bold">

                            Evaluación de seguridad

                        </h3>

                    </div>

                    <NivelRiesgo
                        nivel={seguridad?.nivelRiesgo}
                    />

                </div>

                {seguridad?.riesgoCriticoDetectado && (

                    <div
                        role="alert"
                        className="
                            mb-4 rounded-xl border
                            border-red-500/30
                            bg-red-500/10 p-4
                            text-sm font-semibold text-red-400
                        "
                    >

                        Se detectaron señales de una
                        posible situación de peligro.

                        No intentes reproducir la falla.

                    </div>

                )}

                <p className="
                    text-sm leading-relaxed text-slate-300
                ">

                    {seguridad?.recomendacion ??
                        "No existe información suficiente para determinar el riesgo. Solicita una revisión profesional."}

                </p>

                {seguridad?.advertenciasSistema?.length > 0 && (

                    <ul className="
                        mt-5 space-y-3
                        text-sm text-slate-400
                    ">

                        {seguridad.advertenciasSistema.map(
                            (advertencia, indice) => (

                                <li
                                    key={indice}
                                    className="flex items-start gap-2"
                                >

                                    <AlertTriangle
                                        size={16}
                                        className="
                                            mt-0.5 shrink-0
                                            text-orange-400
                                        "
                                    />

                                    {advertencia}

                                </li>

                            )
                        )}

                    </ul>

                )}

            </section>

            {/* Resultados de los proveedores */}
            <section className={`
                grid gap-5
                ${esComparacion ? "lg:grid-cols-2" : ""}
            `}>

                {esComparacion ? (

                    <>

                        <TarjetaProveedor
                            nombre="Google Gemini"
                            icono={Sparkles}
                            color="text-blue-400"
                            resultado={comparacion.gemini}
                        />

                        <TarjetaProveedor
                            nombre="Groq AI"
                            icono={Zap}
                            color="text-orange-400"
                            resultado={comparacion.groq}
                        />

                    </>

                ) : (

                    <TarjetaProveedor
                        nombre={resultado.proveedor ?? "Proveedor IA"}
                        icono={BrainCircuit}
                        color="text-orange-400"
                        resultado={resultado}
                    />

                )}

            </section>

            {/* Coincidencias */}
            {esComparacion && (

                <section className={estiloPanel}>

                    <div className="mb-4 flex items-center gap-3">

                        <GitMerge
                            size={25}
                            className="text-orange-400"
                        />

                        <h3 className="text-lg font-bold">

                            Coincidencias mecánicas

                        </h3>

                    </div>

                    {!resultado.coincidenciasMecanicas?.disponible ? (

                        <p className="text-sm text-slate-400">

                            No hay dos análisis válidos
                            para establecer coincidencias.

                        </p>

                    ) : coincidencias.length > 0 ? (

                        <div className="space-y-3">

                            {coincidencias.map(
                                (coincidencia, indice) => (

                                    <div
                                        key={indice}
                                        className="
                                            flex items-center gap-3
                                            rounded-xl border
                                            border-slate-700
                                            bg-[#0B0F19] p-4
                                        "
                                    >

                                        <GitMerge
                                            size={19}
                                            className="text-orange-400"
                                        />

                                        <span className="text-sm">

                                            {typeof coincidencia === "string"
                                                ? coincidencia
                                                : coincidencia.nombre ??
                                                  coincidencia.categoria}

                                        </span>

                                    </div>

                                )
                            )}

                        </div>

                    ) : (

                        <p className="text-sm text-slate-400">

                            No se encontraron coincidencias
                            mecánicas entre los proveedores.

                        </p>

                    )}

                    <p className="mt-4 text-xs text-slate-500">

                        Una coincidencia entre inteligencias
                        artificiales no confirma una avería.

                    </p>

                </section>

            )}

            {/* Diferencias */}
            {esComparacion && diferencias?.disponible && (

                <section className={estiloPanel}>

                    <h3 className="mb-5 text-lg font-bold">

                        Diferencias entre proveedores

                    </h3>

                    <div className="grid gap-4 md:grid-cols-2">

                        {[
                            {
                                nombre: "Solo Gemini",
                                sistemas: diferencias.soloGemini
                            },
                            {
                                nombre: "Solo Groq",
                                sistemas: diferencias.soloGroq
                            }
                        ].map(grupo => (

                            <div
                                key={grupo.nombre}
                                className="
                                    rounded-xl border
                                    border-slate-800
                                    bg-[#0B0F19] p-4
                                "
                            >

                                <h4 className="
                                    mb-3 text-sm font-semibold
                                    text-orange-400
                                ">

                                    {grupo.nombre}

                                </h4>

                                {grupo.sistemas?.length > 0 ? (

                                    <ul className="
                                        space-y-2 text-sm
                                        text-slate-400
                                    ">

                                        {grupo.sistemas.map(
                                            (sistema, indice) => (

                                                <li key={indice}>

                                                    {typeof sistema === "string"
                                                        ? sistema
                                                        : sistema.nombre ??
                                                          sistema.categoria}

                                                </li>

                                            )
                                        )}

                                    </ul>

                                ) : (

                                    <p className="
                                        text-sm text-slate-500
                                    ">

                                        Sin diferencias registradas.

                                    </p>

                                )}

                            </div>

                        ))}

                    </div>

                </section>

            )}

            {/* Conclusion */}
            <section className={estiloPanel}>

                <div className="mb-4 flex items-center gap-3">

                    <Wrench
                        size={24}
                        className="text-orange-400"
                    />

                    <h3 className="text-lg font-bold">

                        Conclusión y orientación preventiva

                    </h3>

                </div>

                <p className="
                    text-sm leading-relaxed text-slate-300
                ">

                    {conclusion?.conclusion ??
                        seguridad?.recomendacion ??
                        "Se requiere una valoración mecánica profesional."}

                </p>

            </section>

            {/* Estado del historial */}
            {historial && (

                <section className="
                    flex items-start gap-3
                    rounded-xl border border-slate-800
                    bg-[#151B28] p-4
                ">

                    <History
                        size={22}
                        className={`
                            shrink-0
                            ${historial.guardado
                                ? "text-emerald-400"
                                : "text-orange-400"}
                        `}
                    />

                    <div>

                        <h4 className="text-sm font-semibold">

                            {historial.guardado
                                ? "Análisis guardado en el historial"
                                : "Análisis no almacenado"}

                        </h4>

                        <p className="mt-1 text-xs text-slate-400">

                            {historial.mensaje}

                        </p>

                    </div>

                </section>

            )}

            {/* Advertencia permanente */}
            <section className="
                flex items-start gap-3
                rounded-xl border border-orange-500/20
                bg-orange-500/5 p-4
            ">

                <ShieldCheck
                    size={23}
                    className="shrink-0 text-orange-400"
                />

                <p className="text-sm text-slate-400">

                    Este informe proporciona orientación
                    preventiva. Las hipótesis no han sido
                    verificadas mediante una inspección física
                    y no constituyen un diagnóstico confirmado.

                </p>

            </section>

        </div>

    );
}