# Arquitectura, contratos y navegación

## Capas

- `frontend/src/pages`: pantallas React; `components`: navegación, formularios y tarjetas; `services`: proxy HTTP y preferencias locales.
- `backend/server.js`: middleware JSON limitado a 32 KB, estado y montaje de rutas.
- `backend/src/routes`: contratos REST; `controllers`: validación/respuestas HTTP; `services`: reglas de negocio y persistencia; `data`: JSON local.
- Proveedores IA: Gemini y Groq tras servicios propios; controles de estructura y riesgo operan en el backend. Google Sheets es una integración opcional del servidor.
- GitHub Actions valida tests, lint y build, sin secretos externos.

## Navegación y endpoints

| Vista | Flujo | Endpoints consumidos |
|---|---|---|
| Inicio `/` | Atajos a módulos | No requiere endpoint propio |
| Análisis `/analisis` | Prefill desde motocicletas, motor configurado, resultado preventivo | `POST /api/{gemini,groq,comparar}/analizar`; guarda resultado en historial en el backend |
| Motocicletas `/motocicletas` | Listar, buscar, crear, editar, analizar, eliminar | `GET/POST /api/motocicletas`; `GET/PUT/DELETE /api/motocicletas/:placa` |
| Reservas `/reservas` | Consultar disponibilidad y citas, crear/cancelar | `GET/POST /api/reservas`; `GET /api/reservas/disponibilidad?fecha=YYYY-MM-DD`; `GET /api/reservas/motocicleta/:placa`; `DELETE /api/reservas/:id` |
| Historial `/historial` | Filtrar y consultar registros, borrar | `GET /api/historial?marca=&modelo=&nivelRiesgo=&tipo=`; `GET/DELETE /api/historial/:id` |
| Mantenimientos `/mantenimientos` | CRUD y filtros; exportar reporte | `GET/POST /api/mantenimientos`; `GET/PUT/DELETE /api/mantenimientos/:id`; `GET /api/mantenimientos/motocicleta/:placa`; `GET /api/google-sheets/estado`; `POST /api/google-sheets/exportar` |
| Configuración `/configuracion` | Nombre y motor local, estado de backend | `GET /api/estado` |

## Contratos principales

- `GET /api/motocicletas` devuelve `{ cantidad, motocicletas }`; POST recibe placa, marca, modelo, anio, kilometraje y devuelve 201 con `motocicleta`. PUT actualiza. DELETE devuelve 409 si hay reservas activas.
- `GET /api/reservas` devuelve la lista; POST recibe placa, fecha, hora y motivo. Las horas son de lunes a sábado, 08:00–17:00 Colombia. DELETE cancela conservando estado.
- IA: POST recibe `marca`, `modelo`, `sintomas`, con `anio` y `kilometraje` opcionales. Riesgo crítico se procesa aun si el proveedor falla.
- Historial GET devuelve `{ cantidad, historial }`; GET por ID devuelve `{ diagnostico }`; DELETE borra un diagnóstico.
- Mantenimiento POST/PUT recibe `placa`, `fecha`, `tipo`, `kilometraje`, `descripcion`; acepta `costo`, `taller`, `proximaRevision` opcionales. Lista devuelve `{ cantidad, mantenimientos }`. Errores: 400 validación, 404 no existe, 422 motocicleta asociada no registrada.
- Sheets GET estado informa `configurado`/`conectado`; POST exportar no acepta filas del cliente y genera desde el almacenamiento del servidor. Sin configuración devuelve 503; fallos upstream 502; éxito solo tras respuesta de Google.

Los contratos reflejan código local y deben volver a comprobarse ante cambios. El servicio local no autentica usuarios ni ofrece aislamiento por propietario.
