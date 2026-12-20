# ADR-002 — Seguridad del slice y semántica de duplicados (RF-04)

**Estado:** Aceptado  
**Autor:** Álvaro Martinez Godoy (backend)  
**Fecha:** 20 de diciembre de 2026

## Contexto y problema

NFR-01 pide roles diferenciados (comercial, soporte, administración) y auditoría básica.
El slice HU-01/HU-02/HU-03 ya funciona en `main` con autenticación Basic y un usuario único
de desarrollo, y el frontend de Marcel ya implementa el flujo completo (login, alta, aviso de
duplicado, consulta). Quedaban dos decisiones abiertas:

1. Cómo tratar la seguridad sin romper lo ya mergeado y evidenciado.
2. Qué significa exactamente «confirmación explícita» en RF-04 cuando el NIF ya existe:
   ¿crear igualmente una segunda ficha, o no crearla?

## Decisiones

### 1. Seguridad: se mantiene el modelo de `main`

- HTTP Basic obligatoria en `/api/v1/**`; Swagger/OpenAPI abierto para consultar el contrato.
- Usuario único de desarrollo (`APP_USER`/`APP_PASSWORD`, por defecto `admin/admin`),
  nunca con credenciales reales en el repositorio (UT3 §9.3).
- Auditoría básica mediante la cabecera `X-Usuario`, persistida en
  `usuario_modificacion` y `fecha_modificacion`.
- **Deuda registrada:** usuarios por rol en base de datos y JWT quedan diferidos a la
  historia de autenticación (fuera del slice). El selector de rol del login es hoy solo
  visual; hasta que exista esa historia, ningún endpoint diferencia permisos por rol.

### 2. Duplicados: avisar y no crear (identidad única garantizada)

Si el NIF ya existe, la API responde `409` y **no crea ninguna ficha**. El frontend muestra
el aviso y exige una elección explícita: «Cancelar alta» o «Usar cliente existente».
El `UNIQUE` sobre `nif` (JPA + Flyway V1) se mantiene como garantía en base de datos.

Motivos:

- El MVP se llama «Cliente **único** multicanal»: permitir dos fichas con el mismo NIF
  contradice RF-01 en el momento en que más importa.
- Es el comportamiento ya implementado por el frontend y ya evidenciado
  (`docs/evidencias` 03 y 14); cambiarlo exigiría rehacer front, evidencias y migración.
- La «confirmación explícita» de RF-04 se cumple como decisión explícita del usuario
  (cancelar o usar la existente), no como un alta duplicada silenciosa.

## Alternativas consideradas

| Opción | Ventajas | Inconvenientes | Decisión |
|--------|----------|----------------|----------|
| Basic + usuario único (modelo actual de `main`) | Ya mergeado y evidenciado; cero fricción con el front | Sin roles reales hasta la historia de auth | ✅ Aceptada |
| Usuarios por rol en memoria + API abierta | Roles visibles en el slice | Rompe la evidencia 401; login falso | ❌ Rechazada |
| Crear duplicado tras confirmación explícita | Lectura literal de «crear ficha duplicada» | Dos identidades por NIF; migración V2; rehacer front/evidencias | ❌ Rechazada |

## Consecuencias

- **Positivas:** identidad única garantizada en dos niveles (servicio y BD); flujo ya probado en navegador; deuda de roles acotada y documentada.
- **Negativas:** a futuro habrá que sustituir el usuario único por usuarios/roles reales y JWT.
- **Riesgos:** ninguno para el alcance del slice. Si en UT4 se pide la lectura contraria de RF-04, el cambio exige migración V2 + ajuste del frontend, y debe registrarse con un ADR nuevo.

## Relación con entregas

- **UT2:** deuda técnica registrada (autenticación real pendiente), no oculta.
- **UT3:** cualquier cambio de este modelo irá en su rama `feature/HU-xx` con su ADR.
- **UT4:** contrato en `docs/README-API.md`, pruebas en `backend/src/test` y evidencias en `docs/evidencias`.
