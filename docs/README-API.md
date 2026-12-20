# Contrato de la API — `/api/v1`

Base local: `http://localhost:8080`  
Formato: `application/json`  
Autenticación: **HTTP Basic en todas las peticiones** a `/api/v1/**` (usuario de desarrollo `admin/admin`, configurable con `APP_USER`/`APP_PASSWORD`). Sin credenciales → `401` (evidencia 06 en `docs/evidencias/`).  
Cabecera de auditoría: `X-Usuario: <usuario>` (opcional; por defecto `sistema`).

> En desarrollo el frontend llama a rutas relativas (`/api/v1/...`) y Vite las proxya al 8080 (`frontend/vite.config.js`), así que no hace falta CORS.

---

## 1. Alta de cliente

`POST /api/v1/clientes`

### Petición

```json
{
  "nif": "12345678Z",
  "nombre": "Ana",
  "apellidos": "García López",
  "email": "ana.garcia@example.com",
  "telefono": "600123123"
}
```

| Campo | Obligatorio | Validación |
|-------|-------------|------------|
| `nif` | Sí | máximo 15 caracteres; el backend lo normaliza (trim + mayúsculas) |
| `nombre` | Sí | máximo 100 caracteres |
| `apellidos` | No | máximo 100 caracteres |
| `email` | No | formato email, máximo 100 caracteres |
| `telefono` | No | máximo 20 caracteres |

El `idUnico` **no se envía**: lo genera el backend con formato `CLI-YYYYMMDD-NNNN` (RF-01).

### Respuesta 201 — creado

```json
{
  "id": 1,
  "idUnico": "CLI-20261219-0001",
  "nif": "12345678Z",
  "nombre": "Ana",
  "apellidos": "García López",
  "email": "ana.garcia@example.com",
  "telefono": "600123123",
  "estado": "ACTIVO",
  "fechaAlta": "2026-12-19T18:10:00",
  "fechaModificacion": "2026-12-19T18:10:00",
  "usuarioModificacion": "admin"
}
```

### Respuesta 409 — duplicado detectado (RF-04)

Se devuelve cuando ya existe una ficha con ese NIF. **No se crea ninguna ficha nueva**
(decisión ADR-002): el frontend muestra el aviso con dos opciones explícitas,
«Cancelar alta» o «Usar cliente existente».

```json
{
  "duplicado": true,
  "mensaje": "Ya existe un cliente con el NIF 12345678Z. No se ha creado ninguna ficha nueva: consulte el cliente existente o cancele el alta.",
  "clienteExistente": {
    "id": 1,
    "idUnico": "CLI-20260115-0001",
    "nif": "12345678Z",
    "nombre": "Ana",
    "estado": "ACTIVO"
  }
}
```

### Respuesta 400 — datos inválidos

```json
{
  "error": "Datos inválidos",
  "detalles": {
    "nif": "El NIF es obligatorio",
    "email": "El email no tiene un formato válido"
  }
}
```

---

## 2. Consulta de ficha por ID único

`GET /api/v1/clientes/{idUnico}`

- `200` → ficha (mismo formato que la respuesta 201).
- `404` → sin cuerpo.

## 3. Listado y búsqueda de fichas

`GET /api/v1/clientes`

Parámetros opcionales y combinables (RF-02):

| Parámetro | Tipo | Comportamiento |
|-----------|------|----------------|
| `nombre` | texto | Coincidencia parcial sin distinción de mayúsculas sobre el campo `nombre` |
| `nif` | texto | Coincidencia exacta tras normalizar (trim + mayúsculas) |

- Sin parámetros → `200` con todas las fichas.
- Solo `nombre` → `200` con las coincidencias parciales.
- Solo `nif` → `200` con la ficha de ese NIF (lista de 0 o 1 elementos).
- Ambos → intersección: la ficha del NIF solo si además coincide el nombre.

Ejemplos:

```
GET /api/v1/clientes
GET /api/v1/clientes?nombre=ana
GET /api/v1/clientes?nif=12345678Z
GET /api/v1/clientes?nombre=ana&nif=12345678Z
```

> Desde el frontend del slice la búsqueda se hace filtrando la lista ya cargada;
> estos parámetros quedan para clientes API (Swagger, curl, futura app móvil).

---

## 4. Códigos de estado usados

| Código | Significado en este slice |
|--------|---------------------------|
| `200` | Consulta correcta |
| `201` | Cliente creado |
| `400` | Validación fallida o JSON mal formado |
| `401` | Sin credenciales o credenciales incorrectas |
| `404` | ID único inexistente |
| `409` | NIF duplicado (RF-04), o conflicto de integridad |

---

## 5. Swagger / OpenAPI

- UI: `GET /api/v1/swagger-ui.html` (abierto, sin autenticación)
- Especificación: `GET /api/v1/openapi.json` (abierto, sin autenticación)

## 6. Variables de entorno relevantes

Ver `.env.example`: `DB_URL`, `DB_USER`, `DB_PASSWORD`, `APP_USER`, `APP_PASSWORD`, `SERVER_PORT`.
