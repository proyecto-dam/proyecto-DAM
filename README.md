# Proyecto IPEI — SoftWorld Solutions S.L.

## MVP «Cliente único multicanal» — Vertical slice

Proyecto intermodular DAM · Desarrollo de Aplicaciones Multiplataforma  
Caso guía: SoftWorld Solutions S.L. (datos ficticios)

---

### Estructura del repositorio

| Carpeta | Contenido |
|---------|-----------|
| `backend/` | API REST con Spring Boot 3, Java 21, Spring Data JPA, PostgreSQL y Flyway |
| `frontend/` | Interfaz React (login con roles y formulario de alta de cliente) |
| `database/` | Migraciones de Flyway (SQL versionado) |
| `docs/` | ADR (decisiones de arquitectura), README técnico y evidencias |
| `.github/workflows/` | Pipeline CI/CD conceptual (UT3) |

---

### Requisitos del slice (HU-01 / HU-02)

- **RF-01**: Al dar de alta un cliente se genera un identificador único. El mismo NIF exige confirmación explícita.
- **RF-04**: Aviso de duplicados potenciales antes de crear la ficha.
- **RF-02**: Consulta de ficha unificada por ID, nombre o NIF.
- **NFR-01**: Roles con permisos diferenciados (comercial, soporte, administración) y auditoría básica de cambios.
- **WCAG 2.1 AA**: Formulario accesible con teclado desde el primer commit.

---

### Cómo arrancar (Semana 1)

1. Clonar el repositorio.
2. Backend: levantar PostgreSQL con Docker y ejecutar `./mvnw spring-boot:run` en `backend/`.
3. Base de datos: las migraciones de Flyway se aplican automáticamente al arrancar.
4. Frontend: `npm install` y `npm run dev` en `frontend/`.
5. Documentar cada decisión en `docs/` siguiendo la plantilla ADR de UT3.

---

### Reglas del equipo (UT3)

- Ramas cortas `feature/HU-xx` (máximo 3 días).
- Pull request con revisor distinto del autor y checklist de DoD.
- Commits con referencia a la historia: `feat(HU-01): alta de cliente con ID único`.
- Datos sintéticos o anonimizados: nunca datos personales reales en desarrollo (RGPD).

---

### Licencia

Uso académico — Proyecto intermodular DAM.
4. Haz clic en Commit changes... → escribe un mensaje como docs: añadir README.md → Commit changes.