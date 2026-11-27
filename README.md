# MotoAssist AI — Smart Motorcycle Assistant

Aplicación web en español para organizar motocicletas, reservas, mantenimientos e historial de orientación preventiva. La IA propone hipótesis de revisión; no confirma averías ni sustituye una inspección mecánica profesional. Proyecto académico SENA: **Taller de Arquitectura y Desarrollo Web Integrado — De la Idea al Blueprint Digital**.

> Estado honesto: el código y la documentación académica están preparados localmente. No hay repositorio Git inicializado ni enlaces/capturas reales de Stitch, Sheets, GitHub Actions o video en esta copia. Esas evidencias están listadas como pendientes en [`docs/evidencias/checklist.md`](docs/evidencias/checklist.md).

## Requisitos

- Node.js 22.12 o posterior y npm.
- Variables Gemini/Groq solo para análisis mediante esos proveedores.
- Google Cloud Sheets API y cuenta de servicio solo para exportar reportes.

## Instalación y ejecución

```powershell
npm run setup
Copy-Item backend/.env.example backend/.env
# Edita backend/.env y agrega las claves que vayas a utilizar.
npm run dev
```

La interfaz queda en <http://localhost:5173> y la API en <http://127.0.0.1:3000>. `npm run dev` inicia ambos procesos; `Ctrl+C` los detiene. Los comandos por separado son `npm run dev:backend`, `npm run start:backend` y `npm run dev:frontend`. Si los puertos 3000 o 5173 están ocupados, detén el proceso que los usa; Vite rechaza un puerto alternativo para conservar el proxy configurado. El backend permite cambiar `PORT` en `backend/.env`.

## Comandos

```powershell
npm test
npm run lint
npm run build
```

Backend individual: `npm --prefix backend test`. El frontend ejecuta oxlint y Vite. Lint emite advertencias preexistentes en componentes React; CI conserva esas advertencias y falla ante errores.

## Stack y herramientas TIC

- **React 19, Vite 8, Tailwind CSS 4**: interfaz responsive, enrutamiento y prototipado iterativo.
- **Node.js 22, Express 5 y API REST**: servicios, validaciones y persistencia local JSON.
- **Google Gemini API**: análisis individual con salida estructurada, validaciones y protección independiente de riesgo.
- **Google Sheets API (`googleapis`)**: exportación administrativa en cuatro pestañas, con referencias de placas anonimizadas y sin síntomas.
- **GitHub Actions**: pruebas, lint y compilación en push/PR; ejecución remota pendiente de evidencia.
- **Google Stitch**: herramienta de prototipado planificada; instrucciones y prompts en [`docs/prototipos/prompts-stitch.md`](docs/prototipos/prompts-stitch.md). El enlace y capturas reales siguen pendientes.
- **Groq** es un proveedor adicional para análisis comparativo, no se cuenta como herramienta obligatoria del curso.

## Vistas y navegación

| Vista | Ruta | Recursos/endpoints principales |
|---|---|---|
| Inicio | `/` | Accesos a los módulos |
| Análisis inteligente | `/analisis` | `POST /api/gemini/analizar`, `/api/groq/analizar`, `/api/comparar/analizar` |
| Motocicletas | `/motocicletas` | `GET/POST /api/motocicletas`, `GET/PUT/DELETE /api/motocicletas/:placa` |
| Reservas | `/reservas` | `GET/POST /api/reservas`, `GET /api/reservas/disponibilidad`, `GET /api/reservas/motocicleta/:placa`, `DELETE /api/reservas/:id` |
| Historial | `/historial` | `GET /api/historial`, `GET/DELETE /api/historial/:id` |
| Mantenimientos | `/mantenimientos` | `GET/POST /api/mantenimientos`, `GET/PUT/DELETE /api/mantenimientos/:id`, `GET /api/mantenimientos/motocicleta/:placa`, `POST /api/google-sheets/exportar` |
| Configuración | `/configuracion` | `GET /api/estado`; preferencias locales en `localStorage` |

Los contratos completos y flujos se documentan en [`docs/arquitectura/arquitectura.md`](docs/arquitectura/arquitectura.md).

## Recursos API

1. Motocicletas.
2. Reservas.
3. Diagnósticos/historial.
4. Mantenimientos con alta, consulta, edición y eliminación.

Datos locales en `backend/src/data/*.json`. Esos archivos se excluyen de Git por privacidad (pueden contener placas y síntomas); el backend crea almacenes vacíos automáticamente en una clonación nueva. Los datos existentes de tu copia local se conservan. Las preferencias del perfil permanecen en el navegador. La eliminación de una motocicleta con reservas activas se bloquea; los mantenimientos ya guardados conservan una instantánea si la motocicleta se elimina después.

## Modelo entidad-relación

```mermaid
erDiagram
    MOTOCICLETA ||--o{ RESERVA : agenda
    MOTOCICLETA ||--o{ DIAGNOSTICO : analiza
    MOTOCICLETA ||--o{ MANTENIMIENTO : registra
    MOTOCICLETA {
        string placa PK
        string marca
        string modelo
        int anio
        int kilometraje
    }
    RESERVA {
        string id PK
        string placa FK
        date fecha
        string hora
        string estado
        string motivo
    }
    DIAGNOSTICO {
        string id PK
        string placa_snapshot
        datetime fecha
        string tipo
        string nivel_riesgo
        boolean riesgo_critico
    }
    MANTENIMIENTO {
        string id PK
        string placa FK
        date fecha
        string tipo
        int kilometraje
        decimal costo_cop
        date proxima_revision
    }
```

El almacenamiento actual no aplica restricciones FK relacionales: `placa` es una referencia lógica. Diagnósticos guardan una instantánea del vehículo y mantenimientos conservan el registro histórico, por lo que pueden sobrevivir la eliminación de la motocicleta.

## Arquitectura

```mermaid
flowchart LR
    U[Usuario] --> R[React + Router]
    R -->|/api vía proxy Vite| E[Express REST]
    E --> M[Servicios de dominio]
    M --> J[(Archivos JSON)]
    M --> G[Google Gemini API]
    M --> Q[Groq API opcional]
    M --> S[Google Sheets API opcional]
    A[GitHub Actions] --> T[Node test + oxlint + Vite build]
    P[Google Stitch · prototipo manual] -. referencia UX/UI .-> R
```

Diagrama y decisiones: [`docs/arquitectura/arquitectura.md`](docs/arquitectura/arquitectura.md). El servidor escucha en loopback por defecto y está pensado para desarrollo académico; no hay autenticación ni aislamiento entre usuarios.

## Configuración de servicios externos

`backend/.env.example` contiene nombres de variables, nunca credenciales. Para Sheets, habilita Google Sheets API, crea una cuenta de servicio, comparte la hoja con su correo con permiso Editor y define `GOOGLE_SHEETS_ID` y `GOOGLE_SERVICE_ACCOUNT_JSON` en `backend/.env`. La respuesta de exportación solo indica éxito si Google confirma la escritura. Sin credenciales, la aplicación sigue funcionando y devuelve un estado de integración pendiente. No subas archivos de claves.

La API escribe las pestañas `Motocicletas`, `Reservas`, `Mantenimientos` y `Resumen análisis`. Las placas se sustituyen por referencias secuenciales; los síntomas no se exportan. Para la demostración académica usa registros ficticios.

## Colaboración y automatización

GitHub Flow propuesto: rama `feature/...` desde `main`, cambios acotados, PR hacia `main`, revisión por otra persona, CI aprobada y merge. El workflow se encuentra en `.github/workflows/ci.yml`; no hay una ejecución remota disponible aún. La carpeta entregada actualmente no es un repositorio Git; configura el remoto público bajo el nombre `web-design-motoassist-ai` y captura ramas, PR, revisión, merge y CI cuando existan de verdad.

Los participantes y tareas de evidencia propuestas están en [`docs/colaboracion-github.md`](docs/colaboracion-github.md). Los commits se atribuyen a sus autores reales.

## Evidencia académica

- Cumplimiento, pesos y estado por criterio: [`docs/cumplimiento-rubrica.md`](docs/cumplimiento-rubrica.md).
- Capturas que faltan: [`docs/evidencias/checklist.md`](docs/evidencias/checklist.md).
- Prototipado Stitch: [`docs/prototipos/prompts-stitch.md`](docs/prototipos/prompts-stitch.md).
- Guion de video de máximo cinco minutos: [`docs/sustentacion/guion-video.md`](docs/sustentacion/guion-video.md).
- Auditoría de esta iteración: [`docs/informe-auditoria.md`](docs/informe-auditoria.md).
- Roadmap no requerido para aprobar el esqueleto: [`docs/roadmap-comercial.md`](docs/roadmap-comercial.md).

No se han inventado integrantes, enlaces, pruebas de servicios externos, capturas ni contribuciones.
