import { google } from "googleapis";
import { listarMantenimientos } from "./mantenimientoService.js";
import { obtenerMotocicletas } from "./motocicletaService.js";
import { obtenerReservas } from "./reservaService.js";
import { obtenerHistorial } from "./historialDiagnosticosService.js";

const scopes = ["https://www.googleapis.com/auth/spreadsheets"];
export function sheetsConfigurado() { return Boolean(process.env.GOOGLE_SHEETS_ID && process.env.GOOGLE_SERVICE_ACCOUNT_JSON); }

function crearCliente() {
    if (!sheetsConfigurado()) { const e = new Error("Google Sheets aún no está habilitado. Configura GOOGLE_SHEETS_ID y GOOGLE_SERVICE_ACCOUNT_JSON."); e.code = "SHEETS_NO_CONFIGURADO"; throw e; }
    let credentials;
    try { credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON); }
    catch { const e = new Error("La configuración de la cuenta de servicio no es JSON válido."); e.code = "SHEETS_CONFIG_INVALIDA"; throw e; }
    const auth = new google.auth.GoogleAuth({ credentials, scopes });
    return google.sheets({ version: "v4", auth });
}

async function prepararPestanas(sheets, spreadsheetId) {
    const actuales = await sheets.spreadsheets.get({ spreadsheetId });
    const nombres = new Set((actuales.data.sheets ?? []).map(s => s.properties.title));
    const faltantes = ["Motocicletas", "Reservas", "Mantenimientos", "Resumen análisis"].filter(n => !nombres.has(n));
    if (faltantes.length) await sheets.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests: faltantes.map(title => ({ addSheet: { properties: { title } } })) } });
}

export async function consultarEstadoSheets() {
    if (!sheetsConfigurado()) return { configurado: false, conectado: false, mensaje: "Integración pendiente de configuración." };
    const sheets = crearCliente();
    const resultado = await sheets.spreadsheets.get({ spreadsheetId: process.env.GOOGLE_SHEETS_ID, fields: "spreadsheetId,properties.title" });
    return { configurado: true, conectado: true, titulo: resultado.data.properties?.title ?? "Hoja disponible" };
}

export function construirTablasReporte({ motos, reservas, mantenimientos, historial }) {
    const anonimos = new Map(motos.map((m, i) => [m.placa, `MOTO-${String(i + 1).padStart(3, "0")}`]));
    return [
        { range: "Motocicletas!A1", values: [["Referencia", "Marca", "Modelo", "Año", "Kilometraje"], ...motos.map(m => [anonimos.get(m.placa), m.marca, m.modelo, m.anio, m.kilometraje])] },
        { range: "Reservas!A1", values: [["ID", "Referencia", "Fecha", "Hora", "Estado"], ...reservas.map(r => [r.id, anonimos.get(r.placa) ?? "MOTOCICLETA-ELIMINADA", r.fecha, r.hora, r.estado])] },
        { range: "Mantenimientos!A1", values: [["ID", "Referencia", "Fecha", "Tipo", "Kilometraje", "Costo COP", "Próxima revisión"], ...mantenimientos.map(m => [m.id, anonimos.get(m.placa) ?? "MOTOCICLETA-ELIMINADA", m.fecha, m.tipo, m.kilometraje, m.costo ?? "", m.proximaRevision ?? ""])] },
        { range: "'Resumen análisis'!A1", values: [["ID", "Fecha", "Tipo de análisis", "Marca", "Modelo", "Nivel de riesgo", "Sistemas posibles", "Conclusión preventiva", "Proveedores disponibles", "Requiere revisión profesional"], ...historial.map(h => {
            const analisis = h.resultado?.analisis ?? {};
            const sistemas = h.sistemasPosibles?.length
                ? h.sistemasPosibles.map(s => typeof s === "string" ? s : s.nombre).filter(Boolean)
                : (analisis.posiblesCausas ?? []).map(c => c.nombre).filter(Boolean);
            return [h.id, h.fecha, h.tipo ?? h.resultado?.proveedor ?? "", h.motocicleta?.marca ?? "", h.motocicleta?.modelo ?? "", h.nivelRiesgo ?? analisis.nivelRiesgo ?? "", sistemas.join(", "), analisis.conclusion ?? h.recomendacion ?? "", h.proveedoresDisponibles ?? "", h.requiereRevisionProfesional ? "Sí" : "No"];
        })] }
    ];
}

export async function exportarReporteSheets() {
    const sheets = crearCliente();
    const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
    const [motos, reservas, mantenimientos, historial] = await Promise.all([
        obtenerMotocicletas(), obtenerReservas(), listarMantenimientos(), Promise.resolve(obtenerHistorial())
    ]);
    await prepararPestanas(sheets, spreadsheetId);
    const tablas = construirTablasReporte({ motos, reservas, mantenimientos, historial });
    await sheets.spreadsheets.values.batchClear({ spreadsheetId, requestBody: { ranges: ["Motocicletas", "Reservas", "Mantenimientos", "'Resumen análisis'"] } });
    const resultado = await sheets.spreadsheets.values.batchUpdate({ spreadsheetId, requestBody: { valueInputOption: "RAW", data: tablas } });
    return { spreadsheetId, pestañasActualizadas: tablas.length, celdasActualizadas: resultado.data.totalUpdatedCells ?? 0, exportadoEn: new Date().toISOString() };
}
