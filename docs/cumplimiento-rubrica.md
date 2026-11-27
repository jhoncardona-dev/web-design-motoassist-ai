# Matriz de cumplimiento académico

Los pesos se copian de la rúbrica del prompt maestro; no se calcula nota estimada.

| Requisito / criterio | Peso | Estado actual | Evidencia/archivo | Acción pendiente |
|---|---:|---|---|---|
| Integración de herramientas TIC | 25% | Parcial | Gemini/Groq en backend; Sheets implementado; CI workflow; prompts Stitch | Configurar/confirmar Sheets, ejecutar CI remota, crear proyecto Stitch y guardar evidencias reales |
| Diseño y prototipado | 20% | Parcial | Frontend funcional; `docs/prototipos/prompts-stitch.md` | Generar pantallas en Stitch y adjuntar enlace/capturas |
| Modelo de datos y arquitectura | 20% | Implementado documentalmente; persistencia JSON | Mermaid ER en README y `docs/diagramas/modelo-datos.md`; arquitectura | Renderizar y capturar evidencia si el profesor lo solicita |
| Gestión de repositorio/documentación | 20% | Parcial | README, CI, plantilla PR, checklist | Inicializar/configurar repo GitHub público con nombre exigido y evidenciar branches, PR, revisión, merge |
| Video de presentación | 15% | Guion listo; evidencia pendiente | `docs/sustentacion/guion-video.md` | Grabar, publicar, validar duración/enlace y participación del equipo |
| Framework y lenguaje | — | Implementado | React/Vite y JavaScript/Express; package manifests | Instalar desde cero y conservar salida como evidencia |
| Cuatro recursos API | — | Implementado en código | Motocicletas, reservas, historial, mantenimientos | Verificar flujo manual con datos ficticios |
| Mínimo tres vistas/endpoints por vista | — | Implementado/documentado | README y arquitectura | Capturas reales |
| Variables de entorno y gitignore | — | Implementado | `backend/.env.example`, `.gitignore` | Revisar el staging en el repositorio remoto antes de publicar |
| Pruebas/build | — | Verificado localmente en auditoría | 181 tests backend; build frontend | Resultado CI remoto pendiente |
| Seguridad de publicación | — | Parcial | Backend escucha en loopback; env ignorado; exportación anonimiza placa | Revisar datos JSON existentes y `git diff --cached`; no desplegar API pública sin autenticación/aislamiento |
