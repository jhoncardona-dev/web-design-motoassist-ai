# Prompts para Google Stitch

**Estado:** instrucciones listas; proyecto, capturas y enlace real de Stitch pendientes. El frontend ya existía antes de este refinamiento; no se presenta como prototipo previo al desarrollo.

## Prompt base de identidad

Diseña una aplicación web responsive en español llamada “MotoAssist AI — Smart Motorcycle Assistant”, para motociclistas de Colombia. Mantén una identidad oscura sobria: fondo azul carbón, paneles azul grisáceo, acento naranja, tipografía legible, iconos lineales y buen contraste. Usa navegación lateral adaptable, encabezado con saludo y jerarquía clara. La aplicación ofrece orientación preventiva, no diagnósticos confirmados. No inventes métricas, talleres, resultados IA ni alertas; usa contenido de muestra rotulado como ficticio. Diseña estados vacío, cargando, error y éxito. Accesible con teclado, etiquetas explícitas, foco visible y móvil primero.

## Vista 1 — Dashboard

Sobre la identidad base, crea inicio con saludo, CTA “Iniciar análisis”, accesos a motocicletas, reservas, historial y mantenimientos. Resume recursos solo con conteos demostrativos identificados como muestra. Añade una tarjeta de seguridad y actividad reciente vacía. No mostrar cifras inventadas como datos reales.

## Vista 2 — Detalle y análisis

Formulario para seleccionar motocicleta, marca/modelo/año/km, describir síntomas y elegir Gemini, Groq o comparación. Presenta contadores, validación, carga, proveedor no disponible y resultado en secciones de hipótesis, nivel de riesgo, señales críticas y siguiente paso. Advierte que no reemplaza mecánico. Riesgo crítico: detener uso y pedir asistencia, sin instrucciones de pruebas peligrosas.

## Vista 3 — Configuración e integración TIC

Preferencias locales de nombre y motor por defecto; estados realistas de backend y Google Sheets (no configurado, conectado, error). No exponer claves. Acción de exportar reportes describe campos anonimizados y solo confirma escritura tras respuesta de servidor.

## Vistas complementarias

### Motocicletas

Listado con búsqueda por placa/marca/modelo, formulario con validación, edición y acciones analizar/reservar. Confirmación de borrado explica bloqueo cuando hay reservas activas. Incluye estado vacío y tarjetas móviles.

### Reservas

Selector de motocicleta, fecha y disponibilidad por franjas de una hora entre 08:00 y 17:00 de lunes a sábado (America/Bogota); estados activa/cancelada, lista filtrable y estadísticas basadas en registros, no ficticias.

### Historial

Filtros de marca, modelo, riesgo y proveedor; detalle con fecha, vehículo, advertencias y limitaciones; borrar con confirmación.

### Mantenimientos

Registro de fecha, tipo, kilometraje, descripción, costo/taller opcionales y próxima revisión opcional. Filtro por placa. Exportación Sheets con aviso de anonimización y cuatro pestañas. No prescribas intervalos universales.

## Registro real de evidencia

Después de crear manualmente las pantallas en Google Stitch, agrega aquí enlace del proyecto, fecha, responsable real y nombres de las capturas guardadas en `docs/evidencias/`. No marques como generado hasta comprobar que el enlace abre.
