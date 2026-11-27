import * as service from "../services/mantenimientoService.js";

function responderError(res, error) {
    if (error.code === "VALIDACION") return res.status(400).json({ error: "Datos inválidos", mensaje: error.message });
    if (error.code === "MOTOCICLETA_NO_ENCONTRADA") return res.status(422).json({ error: "Motocicleta no encontrada", mensaje: error.message });
    console.error("Error al procesar mantenimiento.");
    return res.status(500).json({ error: "Error interno", mensaje: "No fue posible procesar el mantenimiento." });
}

export async function listar(req, res) { try { const mantenimientos = await service.listarMantenimientos({ placa: req.params.placa ?? req.query.placa, tipo: req.query.tipo }); return res.json({ cantidad: mantenimientos.length, mantenimientos }); } catch (e) { return responderError(res, e); } }
export async function obtener(req, res) { try { const mantenimiento = await service.obtenerMantenimiento(req.params.id); return mantenimiento ? res.json({ mantenimiento }) : res.status(404).json({ error: "Registro no encontrado" }); } catch (e) { return responderError(res, e); } }
export async function crear(req, res) { try { const mantenimiento = await service.crearMantenimiento(req.body ?? {}); return res.status(201).json({ mensaje: "Mantenimiento registrado.", mantenimiento }); } catch (e) { return responderError(res, e); } }
export async function actualizar(req, res) { try { const mantenimiento = await service.actualizarMantenimiento(req.params.id, req.body ?? {}); return mantenimiento ? res.json({ mantenimiento }) : res.status(404).json({ error: "Registro no encontrado" }); } catch (e) { return responderError(res, e); } }
export async function eliminar(req, res) { try { const eliminado = await service.eliminarMantenimiento(req.params.id); return eliminado ? res.json({ mensaje: "Mantenimiento eliminado.", id: req.params.id }) : res.status(404).json({ error: "Registro no encontrado" }); } catch (e) { return responderError(res, e); } }
