# Modelo entidad-relación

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
    }
    DIAGNOSTICO {
        string id PK
        string placa_snapshot
        datetime fecha
        string tipo
        string nivel_riesgo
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

Es modelo conceptual. JSON no hace cumplir integridad referencial; `placa_snapshot` representa una referencia histórica persistida dentro de cada diagnóstico.
