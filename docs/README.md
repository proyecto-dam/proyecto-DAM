# Documentación técnica — SoftWorld MVP

Esta carpeta contiene las decisiones de arquitectura (ADR), evidencias del proceso y documentación del vertical slice.

## Estructura sugerida

| Archivo | Contenido |
|---------|-----------|
| `ADR-001-stack.md` | Decisión de stack: Java 21 + Spring Boot 3 + JPA + PostgreSQL + Flyway |
| `ADR-002-seguridad.md` | Seguridad del slice (Basic, usuario único) y semántica de duplicados RF-04 |
| `README-API.md` | Contrato REST `/api/v1`: peticiones, respuestas y códigos de error |
| `DoD-checklist.md` | Definition of Done aplicada a cada historia y a cada Pull Request |
| `registro-cambios-infra.md` | Registro de cambios de infraestructura (Luis) |
| `evidencias/` | Capturas y payloads sintéticos del vertical slice |

## Reglas del equipo (UT3)

- Documentación como parte del producto (apartado 10 de UT3).
- Cada decisión relevante queda registrada en un ADR con contexto, alternativas, decisión y consecuencias.
- Las decisiones dejan de vivir en el chat.

## Evidencias para UT4

- Capturas del tablero de tareas (GitHub Projects o equivalente).
- Historial de revisiones de Pull Requests.
- Informe de pruebas del pipeline (apartado 7 de UT3).
