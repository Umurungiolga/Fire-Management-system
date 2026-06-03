# Entity Relationship Diagram — TZW Fire Extinguisher Management System

Because this is a **microservices** architecture, each service owns its own database (no physical foreign keys across service boundaries — cross-service references are validated at the application layer).

```mermaid
erDiagram
    USERS ||--o{ REFRESH_TOKENS : "has"
    USERS ||--o{ PASSWORD_RESETS : "requests"
    EXTINGUISHERS ||--o{ INSPECTIONS : "scheduled for (logical)"
    EXTINGUISHERS ||--o{ MAINTENANCE_LOGS : "serviced by (logical)"
    INSPECTIONS ||--o{ MAINTENANCE_LOGS : "may produce"
    USERS ||--o{ NOTIFICATIONS : "receives (logical)"

    USERS {
        uuid id PK
        varchar first_name
        varchar last_name
        varchar email UK
        varchar password_hash
        enum role "admin|inspector|user"
        boolean is_active
        timestamptz last_login_at
        timestamptz created_at
        timestamptz updated_at
    }

    REFRESH_TOKENS {
        uuid id PK
        uuid user_id FK
        varchar token_hash
        timestamptz expires_at
        boolean revoked
        timestamptz created_at
    }

    PASSWORD_RESETS {
        uuid id PK
        uuid user_id FK
        varchar token_hash
        timestamptz expires_at
        boolean used
        timestamptz created_at
    }

    EXTINGUISHERS {
        uuid id PK
        varchar serial_number UK
        varchar location
        enum type "water|co2|foam|dry_chemical"
        enum size "1.5lb|5lb|9lb|12lb"
        date installation_date
        date expiry_date
        enum status "active|maintenance|expired|decommissioned"
        uuid created_by
        timestamptz created_at
        timestamptz updated_at
    }

    INSPECTIONS {
        uuid id PK
        uuid extinguisher_id "logical FK -> EXTINGUISHERS"
        varchar extinguisher_serial
        date scheduled_date
        time scheduled_time
        enum status "scheduled|completed|overdue|cancelled"
        enum result "pass|fail"
        uuid assigned_inspector_id
        text notes
        uuid created_by
        timestamptz created_at
        timestamptz updated_at
    }

    MAINTENANCE_LOGS {
        uuid id PK
        uuid extinguisher_id "logical FK -> EXTINGUISHERS"
        varchar extinguisher_serial
        uuid inspection_id FK
        varchar action_taken
        date maintenance_date
        text issues_identified
        text notes
        text recommendations
        uuid performed_by
        timestamptz created_at
    }

    NOTIFICATIONS {
        uuid id PK
        uuid recipient_id "null = broadcast"
        varchar type
        varchar title
        text message
        varchar related_entity
        boolean is_read
        timestamptz created_at
    }
```

## Database boundaries

| Database | Owner service | Tables |
|----------|---------------|--------|
| `userdb` | user-service | `users`, `refresh_tokens`, `password_resets` |
| `extinguisherdb` | extinguisher-service | `extinguishers` |
| `inspectiondb` | inspection-service | `inspections`, `maintenance_logs` |
| `notificationdb` | notification-service | `notifications` |

## Constraints & indexes (highlights)
- `users.email` UNIQUE; `extinguishers.serial_number` UNIQUE.
- `extinguishers` CHECK: `expiry_date >= installation_date`.
- Indexes on: `users.role`; `extinguishers(status, type, expiry_date, location)`; `inspections(extinguisher_id, status, scheduled_date)`; `maintenance_logs(extinguisher_id, maintenance_date)`; `notifications(recipient_id, is_read)`.
- `updated_at` auto-maintained via triggers.

> View the rendered diagram by pasting this file into any Mermaid viewer (e.g. mermaid.live) or a Markdown preview that supports Mermaid. The full DDL lives in each service's `src/db/schema.sql`.
