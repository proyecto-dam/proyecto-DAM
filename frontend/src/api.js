/**
 * Cliente HTTP del MVP «Cliente único multicanal».
 *
 * NFR-01: autenticación HTTP Basic en cada petición.
 * RF-07: comunicación mediante rutas versionadas /api/v1.
 *
 * Las credenciales se mantienen únicamente en memoria
 * mediante el estado de sesión de React.
 */


// CLIENTE HTTP CENTRALIZADO

export async function api(ruta, opciones = {}, credenciales = null) {

  // VALIDAR LA RUTA DE LA API

  if (
    typeof ruta !== 'string' ||
    !ruta.startsWith('/api/v1/')
  ) {

    throw new Error('Ruta de API no permitida.');

  }


  // PREPARAR LAS CABECERAS

  const headers = new Headers(opciones.headers || {});

  headers.set('Accept', 'application/json');


  // AUTENTICACIÓN HTTP BASIC

  if (credenciales) {

    headers.set(
      'Authorization',
      `Basic ${credenciales}`
    );

  }


  // FORMATO DE LOS DATOS ENVIADOS

  if (
    typeof opciones.body === 'string' &&
    !headers.has('Content-Type')
  ) {

    headers.set(
      'Content-Type',
      'application/json'
    );

  }


  // EJECUTAR LA PETICIÓN

  return fetch(ruta, {

    ...opciones,

    headers,

  });

}