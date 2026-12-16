/**
 * Cliente HTTP del MVP «Cliente único multicanal».
 *
 * NFR-01: autenticación HTTP Basic en cada petición (cabecera Authorization).
 * RF-07: solo se llaman rutas bajo /api/v1 (contrato versionado).
 * Las credenciales viven solo en memoria (se pierden al recargar): nunca en
 * localStorage ni en el código fuente (regla de secretos de UT3).
 */

let credencialesEnMemoria = null;

export function guardarCredenciales(usuario, contrasena) {
  credencialesEnMemoria = btoa(`${usuario}:${contrasena}`);
}

export function borrarCredenciales() {
  credencialesEnMemoria = null;
}

export async function api(ruta, opciones = {}) {
  return fetch(ruta, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...(credencialesEnMemoria
        ? { Authorization: `Basic ${credencialesEnMemoria}` }
        : {}),
      ...(opciones.headers || {})
    }
  });
}
