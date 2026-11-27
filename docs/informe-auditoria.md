# Informe de auditoría local

## Estado observado

- Frontend React/Vite y backend Express existentes; no se reconstruyeron.
- El directorio entregado no contiene `.git`, remoto ni commits consultables.
- Los JSON locales contienen placas y texto libre; se excluyen del repositorio público y se conservan en el equipo. Una clonación nueva genera almacenes vacíos al arrancar.
- Los endpoints de motocicletas, reservas, análisis, historial y estado estaban implementados.
- Preferencia de motor se guardaba, pero Análisis iniciaba siempre en comparación; ahora lee configuración local al montar.
- No había recurso de mantenimientos, workflow CI, README raíz ni documentación académica requerida.
- No se encontraron Google Sheets, Stitch ni credenciales configuradas.

## Cambios realizados

- CRUD JSON de mantenimientos, validación y pantalla navegable con edición, filtros y dashboard con conteos reales, con instantánea del vehículo en el registro.
- Capa Sheets basada en `googleapis`, exportación de cuatro pestañas y referencias de placas anonimizadas; no exporta síntomas. Endpoint reporta solo éxito confirmado por la API.
- Scripts raíz `npm run dev`, `setup`, `test`, `lint`, `build` y CI para Node 22.
- README, arquitectura, ER, prompts Stitch, matriz, checklist de evidencia, guion de video y roadmap.
- Límite de JSON entrante de 32 KB y variables de entorno de ejemplo.

## Validación

- Línea base: `node --test` en backend: 176/176 aprobadas.
- Línea base: frontend build aprobado; oxlint terminó con advertencias existentes.
- Ejecución final: `npm test` aprobó 181/181 pruebas; `npm run build` aprobó; `npm run lint` terminó sin errores y emitió advertencias React.
- GitHub Actions remoto y Sheets externo no verificables sin repositorio/credenciales. No hay capturas de Stitch ni video.

## Pendientes académicos externos

Inicializar Git y publicar con nombre `web-design-motoassist-ai`; crear ramas/PR/revisión/merge reales; ejecutar CI remota; configurar hoja de prueba y acceso de cuenta de servicio; producir proyecto/capturas Stitch; capturar pantallas reales; grabar video <=5 minutos con equipo real. No publicar backend de uso abierto: no hay autenticación ni aislamiento de datos.
