import { useEffect, useState } from "react";
import { Wrench, Plus, Trash2, FileSpreadsheet, Pencil, X } from "lucide-react";
import { listarMotocicletas } from "../services/motocicletaService";
import { solicitarAPI } from "../services/apiService";

const inicial = { placa: "", fecha: new Date().toLocaleDateString("en-CA"), tipo: "Cambio de aceite", kilometraje: "", descripcion: "", costo: "", taller: "", proximaRevision: "" };
const tipos = ["Cambio de aceite", "Revisión general", "Filtro de aire", "Cadena", "Frenos", "Llantas", "Repuestos", "Otros"];

function extraerListaMotocicletas(respuesta) {
    const datos = respuesta?.datos;
    const posiblesListas = [datos, datos?.datos, datos?.motocicletas];
    return posiblesListas.find(Array.isArray) ?? [];
}

export default function Mantenimientos() {
    const [motos, setMotos] = useState([]); const [filas, setFilas] = useState([]); const [form, setForm] = useState(inicial); const [filtro, setFiltro] = useState(""); const [mensaje, setMensaje] = useState(""); const [error, setError] = useState(""); const [cargando, setCargando] = useState(true); const [exportando, setExportando] = useState(false); const [edicion, setEdicion] = useState(null);
    async function cargar() { try { const [m, r] = await Promise.all([listarMotocicletas(), solicitarAPI("/mantenimientos")]); if (!m.correcto) throw new Error("No fue posible consultar las motocicletas."); setMotos(extraerListaMotocicletas(m)); if (!r.correcto) throw new Error("No fue posible consultar los mantenimientos."); setFilas(Array.isArray(r.datos?.mantenimientos) ? r.datos.mantenimientos : []); } catch (e) { setError(e.message); } finally { setCargando(false); } }
    useEffect(() => {
        let vigente = true;
        Promise.all([listarMotocicletas(), solicitarAPI("/mantenimientos")])
            .then(([m, r]) => {
                if (!vigente) return;
                if (!m.correcto) throw new Error("No fue posible consultar las motocicletas.");
                if (!r.correcto) throw new Error("No fue posible consultar los mantenimientos.");
                setMotos(extraerListaMotocicletas(m));
                setFilas(Array.isArray(r.datos?.mantenimientos) ? r.datos.mantenimientos : []);
            })
            .catch(e => { if (vigente) setError(e.message); })
            .finally(() => { if (vigente) setCargando(false); });
        return () => { vigente = false; };
    }, []);
    async function guardar(e) { e.preventDefault(); setError(""); setMensaje(""); try { const r = await solicitarAPI(edicion ? `/mantenimientos/${encodeURIComponent(edicion)}` : "/mantenimientos", { method: edicion ? "PUT" : "POST", body: JSON.stringify({ ...form, kilometraje: Number(form.kilometraje), costo: form.costo === "" ? null : Number(form.costo) }) }); if (!r.correcto) throw new Error(r.datos.mensaje || r.datos.error); setMensaje(`${edicion ? "Mantenimiento actualizado." : "Mantenimiento registrado."}${r.datos.avisoSheets ? ` ${r.datos.avisoSheets}` : " Reporte de Sheets actualizado."}`); setEdicion(null); setForm({ ...inicial, placa: form.placa }); await cargar(); } catch (err) { setError(err.message); } }
    function editar(f) { setEdicion(f.id); setForm({ placa: f.placa, fecha: f.fecha, tipo: f.tipo, kilometraje: String(f.kilometraje), descripcion: f.descripcion, costo: f.costo == null ? "" : String(f.costo), taller: f.taller ?? "", proximaRevision: f.proximaRevision ?? "" }); setError(""); setMensaje(""); window.scrollTo({ top: 0, behavior: "smooth" }); }
    async function borrar(id) { if (!window.confirm("¿Eliminar este registro de mantenimiento?")) return; try { const r = await solicitarAPI(`/mantenimientos/${encodeURIComponent(id)}`, { method: "DELETE" }); if (!r.correcto) throw new Error(r.datos.error); setMensaje(r.datos.avisoSheets ?? "Mantenimiento eliminado y reporte de Sheets actualizado."); await cargar(); } catch (e) { setError(e.message); } }
    async function exportar() { setError(""); setMensaje(""); setExportando(true); try { const r = await solicitarAPI("/google-sheets/exportar", { method: "POST", body: JSON.stringify({}), tiempoMaximo: 30000 }); if (!r.correcto) throw new Error(r.datos.mensaje || r.datos.error); setMensaje(`${r.datos.mensaje} ${r.datos.pestañasActualizadas} pestañas y ${r.datos.celdasActualizadas} celdas confirmadas.`); } catch (e) { setError(e.message); } finally { setExportando(false); } }
    const visibles = filas.filter(f => !filtro || f.placa.includes(filtro.toUpperCase()));
    const campo = "w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-4 py-3 text-sm text-white outline-none focus:border-orange-500";
    return <div className="mx-auto max-w-5xl space-y-7"><header className="flex items-center gap-4"><div className="rounded-2xl bg-orange-500/10 p-4 text-orange-400"><Wrench size={30}/></div><div><h1 className="text-3xl font-black">Mantenimientos</h1><p className="mt-2 text-sm text-slate-400">Registra los servicios realizados; las fechas no implican intervalos universales.</p></div></header>
        <form onSubmit={guardar} className="grid gap-4 rounded-2xl border border-slate-800 bg-[#151B28] p-6 md:grid-cols-2">
            <label className="space-y-2 text-sm">Motocicleta<select className={campo} required value={form.placa} onChange={e => setForm({ ...form, placa: e.target.value })}><option value="">Selecciona una motocicleta</option>{motos.map(m => <option key={m.placa} value={m.placa}>{m.placa} · {m.marca} {m.modelo}</option>)}</select></label>
            <label className="space-y-2 text-sm">Fecha<input className={campo} type="date" required value={form.fecha} onChange={e => setForm({ ...form, fecha: e.target.value })}/></label>
            <label className="space-y-2 text-sm">Tipo<select className={campo} value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })}>{tipos.map(t => <option key={t}>{t}</option>)}</select></label>
            <label className="space-y-2 text-sm">Kilometraje<input className={campo} type="number" min="0" step="1" required value={form.kilometraje} onChange={e => setForm({ ...form, kilometraje: e.target.value })}/></label>
            <label className="space-y-2 text-sm">Costo (COP, opcional)<input className={campo} type="number" min="0" step="1" value={form.costo} onChange={e => setForm({ ...form, costo: e.target.value })}/></label>
            <label className="space-y-2 text-sm">Taller (opcional)<input className={campo} maxLength="120" value={form.taller} onChange={e => setForm({ ...form, taller: e.target.value })}/></label>
            <label className="space-y-2 text-sm">Próxima revisión (opcional)<input className={campo} type="date" value={form.proximaRevision} onChange={e => setForm({ ...form, proximaRevision: e.target.value })}/></label>
            <label className="space-y-2 text-sm md:col-span-2">Descripción<textarea className={campo} required maxLength="500" value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })}/></label>
            <div className="md:col-span-2">{error && <p role="alert" className="mb-3 text-sm text-red-400">{error}</p>}{mensaje && <p role="status" className="mb-3 text-sm text-emerald-400">{mensaje}</p>}<div className="flex gap-3"><button disabled={motos.length === 0} className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-bold disabled:opacity-50"><Plus size={18}/>{edicion ? "Guardar cambios" : "Registrar mantenimiento"}</button>{edicion && <button type="button" onClick={() => { setEdicion(null); setForm(inicial); }} className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3"><X size={17}/> Cancelar edición</button>}</div>{motos.length === 0 && <p className="mt-2 text-sm text-slate-400">Registra una motocicleta antes de añadir mantenimientos.</p>}</div>
        </form>
        <section className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Historial de servicios</h2><input className={campo+" max-w-xs"} placeholder="Filtrar por placa" value={filtro} onChange={e => setFiltro(e.target.value)}/></div><div className="rounded-2xl border border-slate-800 bg-[#151B28] p-5"><div className="flex flex-wrap items-center justify-between gap-4"><div><h3 className="font-bold">Reporte administrativo · Google Sheets</h3><p className="mt-1 text-sm text-slate-400">Exporta placas anonimizadas, sin síntomas ni texto libre. Escribe cuatro pestañas cuando las credenciales estén configuradas.</p></div><button type="button" disabled={exportando} onClick={exportar} className="flex items-center gap-2 rounded-xl border border-emerald-500/30 px-4 py-3 text-sm font-bold text-emerald-300 disabled:opacity-50"><FileSpreadsheet size={18}/>{exportando ? "Exportando…" : "Exportar reporte"}</button></div>{error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}{mensaje && <p role="status" className="mt-3 text-sm text-emerald-400">{mensaje}</p>}{!error && !mensaje && <p className="mt-3 text-xs text-slate-500">La aplicación funciona sin configurar Google Sheets; la exportación se habilita al conectar una cuenta de servicio.</p>}</div>{cargando ? <p role="status">Cargando…</p> : visibles.length === 0 ? <p className="rounded-xl border border-slate-800 p-5 text-slate-400">No hay registros para mostrar.</p> : visibles.map(f => <article key={f.id} className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-800 bg-[#151B28] p-5"><div><h3 className="font-bold">{f.tipo} · {f.placa}</h3><p className="mt-1 text-sm text-slate-400">{f.fecha} · {f.kilometraje.toLocaleString("es-CO")} km{f.taller ? ` · ${f.taller}` : ""}</p><p className="mt-2 text-sm">{f.descripcion}</p>{f.costo != null && <p className="mt-2 text-sm text-slate-400">{Number(f.costo).toLocaleString("es-CO", { style: "currency", currency: "COP" })}</p>}</div><div className="flex items-center gap-3"><button aria-label={`Editar mantenimiento ${f.id}`} onClick={() => editar(f)} className="text-slate-300"><Pencil/></button><button aria-label={`Eliminar mantenimiento ${f.id}`} onClick={() => borrar(f.id)} className="text-red-400"><Trash2/></button></div></article>)}</section>
    </div>;
}
