import { consultarEstadoSheets, exportarReporteSheets } from "../services/googleSheetsService.js";

export async function estado(req, res) {
    try { const datos = await consultarEstadoSheets(); return res.status(datos.conectado || !datos.configurado ? 200 : 503).json(datos); }
    catch (error) { console.error("No fue posible consultar Google Sheets."); return res.status(503).json({ configurado: true, conectado: false, mensaje: "No fue posible verificar la hoja de cálculo. Revisa permisos e identificador." }); }
}

export async function exportar(req, res) {
    try { const resultado = await exportarReporteSheets(); return res.status(200).json({ mensaje: "Reporte enviado a Google Sheets.", ...resultado }); }
    catch (error) {
        if (error.code === "SHEETS_NO_CONFIGURADO") return res.status(503).json({ error: "Integración pendiente", mensaje: error.message });
        if (error.code === "SHEETS_CONFIG_INVALIDA") return res.status(500).json({ error: "Configuración inválida", mensaje: error.message });
        console.error("No fue posible exportar el reporte a Google Sheets.");
        return res.status(502).json({ error: "Exportación fallida", mensaje: "Google Sheets no confirmó la escritura. Revisa el acceso de la cuenta de servicio a la hoja." });
    }
}
