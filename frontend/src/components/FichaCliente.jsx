import React, { useEffect, useRef } from 'react';


/**
 * Ventana modal de consulta individual de clientes.
 * Componente de solo lectura.
 */

export default function FichaCliente({
  cliente,
  cargando = false,
  error = '',
  onCerrar,
}) {

  const dialogRef = useRef(null);
  const cerrarRef = useRef(null);


  // Abrir la ventana modal y gestionar el foco

  useEffect(() => {

    const dialog = dialogRef.current;
    const elementoAnterior = document.activeElement;
    const overflowAnterior = document.body.style.overflow;

    if (dialog && !dialog.open) {

      dialog.showModal();

    }

    document.body.style.overflow = 'hidden';

    cerrarRef.current?.focus();

    return () => {

      if (dialog?.open) {

        dialog.close();

      }

      document.body.style.overflow = overflowAnterior;

      if (
        elementoAnterior instanceof HTMLElement &&
        elementoAnterior.isConnected
      ) {

        elementoAnterior.focus();

      }

    };

  }, []);


  // Etiquetas de los estados

  const estados = {

    ACTIVO: 'Activo',
    INACTIVO: 'Inactivo',
    BLOQUEADO: 'Bloqueado',

  };


  // Mostrar campos vacíos de forma comprensible

  const mostrarValor = (valor) => {

    if (
      valor === null ||
      valor === undefined ||
      String(valor).trim() === ''
    ) {

      return 'No informado';

    }

    return String(valor);

  };


  // Formatear las fechas recibidas del servidor

  const formatearFecha = (valor) => {

    if (!valor) {

      return 'No registrada';

    }

    const fecha = new Date(valor);

    if (Number.isNaN(fecha.getTime())) {

      return 'Fecha no disponible';

    }

    return fecha.toLocaleString('es-ES', {

      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',

    });

  };


  // Obtener el nombre completo

  const nombreCompleto = cliente
    ? [cliente.nombre, cliente.apellidos]
        .filter(Boolean)
        .join(' ')
    : '';


  // Cerrar mediante la tecla Escape

  const manejarCancelacion = (e) => {

    e.preventDefault();

    onCerrar();

  };


  return (

    <dialog
      ref={dialogRef}
      className="client-detail-dialog"
      aria-labelledby="ficha-cliente-title"
      onCancel={manejarCancelacion}
    >

      <div className="client-detail-layout">


        {/* Cabecera de la ventana */}

        <header className="client-detail-header">

          <div className="client-detail-heading">

            <span className="client-detail-brand">
              SOFTWORLD · REGISTRO DE CLIENTES
            </span>

            <h2 id="ficha-cliente-title">
              Ficha de cliente
            </h2>

          </div>


          <button
            ref={cerrarRef}
            type="button"
            className="client-detail-close"
            aria-label="Cerrar ficha de cliente"
            onClick={onCerrar}
          >

            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >

              <path d="M6 6l12 12" />

              <path d="M18 6L6 18" />

            </svg>

          </button>

        </header>


        {/* Contenido de la ficha */}

        <div
          className="client-detail-content"
          aria-busy={cargando}
        >


          {/* Estado de carga */}

          {cargando && (

            <div
              className="client-detail-loading"
              role="status"
            >

              <div
                className="client-list-spinner"
                aria-hidden="true"
              />

              <h3>
                Cargando ficha del cliente
              </h3>

              <p>
                Estamos recuperando la información.
              </p>

            </div>

          )}


          {/* Error de consulta */}

          {!cargando && error && (

            <div
              className="client-detail-error"
              role="alert"
            >

              <h3>
                No se ha podido consultar la ficha
              </h3>

              <p>
                {error}
              </p>

            </div>

          )}


          {/* Cliente no disponible */}

          {!cargando && !error && !cliente && (

            <div
              className="client-detail-error"
              role="status"
            >

              <h3>
                Cliente no disponible
              </h3>

              <p>
                No se ha encontrado la ficha solicitada.
              </p>

            </div>

          )}


          {/* Información del cliente */}

          {!cargando && !error && cliente && (

            <>

              <div className="client-detail-identity">

                <div className="client-detail-avatar">

                  <svg
                    width="30"
                    height="30"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >

                    <circle cx="12" cy="8" r="4" />

                    <path d="M4 21v-2a8 8 0 0 1 16 0v2" />

                  </svg>

                </div>


                <div className="client-detail-name">

                  <h3>
                    {nombreCompleto || 'Cliente'}
                  </h3>

                  <p>
                    {mostrarValor(cliente.idUnico)}
                  </p>

                </div>


                <span
                  className={
                    `client-status client-status-${
                      String(cliente.estado ?? 'desconocido')
                        .toLowerCase()
                    }`
                  }
                >

                  <span
                    className="client-status-dot"
                    aria-hidden="true"
                  />

                  {estados[cliente.estado] || 'Desconocido'}

                </span>

              </div>


              {/* Datos identificativos */}

              <section
                className="client-detail-section"
                aria-labelledby="ficha-identificacion"
              >

                <h3 id="ficha-identificacion">
                  Datos identificativos
                </h3>

                <dl className="client-detail-grid">

                  <div className="client-detail-field">

                    <dt>NIF</dt>

                    <dd>
                      {mostrarValor(cliente.nif)}
                    </dd>

                  </div>


                  <div className="client-detail-field">

                    <dt>Identificador único</dt>

                    <dd>
                      {mostrarValor(cliente.idUnico)}
                    </dd>

                  </div>


                  <div className="client-detail-field">

                    <dt>Nombre o razón social</dt>

                    <dd>
                      {mostrarValor(cliente.nombre)}
                    </dd>

                  </div>


                  <div className="client-detail-field">

                    <dt>Apellidos</dt>

                    <dd>
                      {mostrarValor(cliente.apellidos)}
                    </dd>

                  </div>

                </dl>

              </section>


              {/* Datos de contacto */}

              <section
                className="client-detail-section"
                aria-labelledby="ficha-contacto"
              >

                <h3 id="ficha-contacto">
                  Datos de contacto
                </h3>

                <dl className="client-detail-grid">

                  <div className="client-detail-field">

                    <dt>Correo electrónico</dt>

                    <dd>
                      {mostrarValor(cliente.email)}
                    </dd>

                  </div>


                  <div className="client-detail-field">

                    <dt>Teléfono</dt>

                    <dd>
                      {mostrarValor(cliente.telefono)}
                    </dd>

                  </div>

                </dl>

              </section>


              {/* Información del registro */}

              <section
                className="client-detail-section"
                aria-labelledby="ficha-registro"
              >

                <h3 id="ficha-registro">
                  Información del registro
                </h3>

                <dl className="client-detail-grid">

                  <div className="client-detail-field">

                    <dt>Fecha de alta</dt>

                    <dd>
                      {formatearFecha(cliente.fechaAlta)}
                    </dd>

                  </div>


                  <div className="client-detail-field">

                    <dt>Última modificación</dt>

                    <dd>
                      {formatearFecha(
                        cliente.fechaModificacion
                      )}
                    </dd>

                  </div>


                  <div className="client-detail-field">

                    <dt>Usuario de modificación</dt>

                    <dd>
                      {mostrarValor(
                        cliente.usuarioModificacion
                      )}
                    </dd>

                  </div>


                  <div className="client-detail-field">

                    <dt>Estado del cliente</dt>

                    <dd>
                      {estados[cliente.estado] || 'Desconocido'}
                    </dd>

                  </div>

                </dl>

              </section>

            </>

          )}

        </div>


        {/* Pie de la ventana */}

        <footer className="client-detail-footer">

          <span className="client-detail-readonly">

            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >

              <rect
                x="5"
                y="10"
                width="14"
                height="11"
                rx="2"
              />

              <path d="M8 10V7a4 4 0 0 1 8 0v3" />

            </svg>

            Consulta de solo lectura

          </span>


          <button
            type="button"
            className="client-detail-close-button"
            onClick={onCerrar}
          >

            Cerrar ficha

          </button>

        </footer>

      </div>

    </dialog>

  );

}