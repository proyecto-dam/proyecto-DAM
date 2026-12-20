import React, { useState } from 'react';


/**
 * Listado de clientes con búsqueda, filtros
 * y acceso a la ficha individual.
 */

export default function ListadoClientes({
  clientes = [],
  cargando = false,
  error = '',
  onConsultar,
  onActualizar,
}) {

  // Estados de búsqueda y filtrado

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('TODOS');


  // Etiquetas de los estados

  const estados = {

    ACTIVO: 'Activo',
    INACTIVO: 'Inactivo',
    BLOQUEADO: 'Bloqueado',

  };


  // Normalizar texto para facilitar las búsquedas

  const normalizar = (valor) => {

    return String(valor ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('es-ES')
      .trim();

  };


  // Obtener el nombre completo del cliente

  const obtenerNombreCompleto = (cliente) => {

    return [
      cliente.nombre,
      cliente.apellidos,
    ]
      .filter(Boolean)
      .join(' ');

  };


  // Aplicar búsqueda y filtro de estado

  const clientesFiltrados = clientes.filter((cliente) => {

    const termino = normalizar(busqueda);

    const textoCliente = normalizar([

      cliente.idUnico,
      cliente.nif,
      obtenerNombreCompleto(cliente),

    ].join(' '));

    const coincideBusqueda = termino
      .split(/\s+/)
      .every((palabra) => textoCliente.includes(palabra));

    const coincideEstado =
      filtroEstado === 'TODOS' ||
      cliente.estado === filtroEstado;

    return coincideBusqueda && coincideEstado;

  });


  // Limpiar búsqueda y filtros

  const limpiarFiltros = () => {

    setBusqueda('');
    setFiltroEstado('TODOS');

    requestAnimationFrame(() => {

      document.getElementById('busqueda-clientes')?.focus();

    });

  };


  // Comprobar si existen filtros activos

  const filtrosActivos =
    busqueda.trim() !== '' ||
    filtroEstado !== 'TODOS';


  return (

    <section
      className="client-card client-list-card"
      aria-labelledby="listado-title"
      aria-busy={cargando}
    >

      <div className="client-card-header client-list-header">

        <div>

          <h2
            id="listado-title"
            tabIndex={-1}
          >
            Fichas de cliente
          </h2>

          <p>
            Busca y consulta los clientes registrados
            en el sistema.
          </p>

        </div>

        {onActualizar && (

          <button
            type="button"
            className="secondary-button refresh-button"
            onClick={onActualizar}
            disabled={cargando}
          >

            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >

              <path d="M20 7v5h-5" />

              <path d="M4 17v-5h5" />

              <path d="M6.1 8a7 7 0 0 1 11.6-2L20 12" />

              <path d="M4 12l2.3 6A7 7 0 0 0 17.9 16" />

            </svg>

            Actualizar

          </button>

        )}

      </div>


      {/* Buscador y filtros */}

      <div className="client-list-controls">

        <div className="client-search-field">

          <label htmlFor="busqueda-clientes">
            Buscar cliente
          </label>

          <div className="client-search-input">

            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >

              <circle cx="10.5" cy="10.5" r="6.5" />

              <path d="M16 16l5 5" />

            </svg>

            <input
              id="busqueda-clientes"
              type="search"
              placeholder="NIF, nombre o identificador..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              autoComplete="off"
            />

          </div>

        </div>


        <div className="client-filter-field">

          <label htmlFor="filtro-estado">
            Estado
          </label>

          <select
            id="filtro-estado"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
          >

            <option value="TODOS">
              Todos los estados
            </option>

            <option value="ACTIVO">
              Activos
            </option>

            <option value="INACTIVO">
              Inactivos
            </option>

            <option value="BLOQUEADO">
              Bloqueados
            </option>

          </select>

        </div>


        <button
          type="button"
          className="secondary-button clear-filters-button"
          onClick={limpiarFiltros}
          disabled={!filtrosActivos}
        >
          Limpiar filtros
        </button>

      </div>


      {/* Contador de resultados */}

      <div
        className="client-list-summary"
        role="status"
        aria-live="polite"
      >

        {cargando ? (

          <span>
            Cargando clientes...
          </span>

        ) : error ? (

          <span>
            Listado no disponible.
          </span>

        ) : (

          <span>

            Mostrando{' '}

            <strong>
              {clientesFiltrados.length}
            </strong>

            {' '}de{' '}

            <strong>
              {clientes.length}
            </strong>

            {' '}

            {clientes.length === 1
              ? 'cliente'
              : 'clientes'}

          </span>

        )}

      </div>


      {/* Estado de carga */}

      {cargando && (

        <div className="client-list-empty">

          <div
            className="client-list-spinner"
            aria-hidden="true"
          />

          <h3>
            Cargando clientes
          </h3>

          <p>
            Estamos recuperando la información.
          </p>

        </div>

      )}


      {/* Error de consulta */}

      {!cargando && error && (

        <div
          className="client-list-error"
          role="alert"
        >

          <h3>
            No se ha podido cargar el listado
          </h3>

          <p>
            {error}
          </p>

          {onActualizar && (

            <button
              type="button"
              className="secondary-button"
              onClick={onActualizar}
            >
              Reintentar
            </button>

          )}

        </div>

      )}


      {/* Tabla de clientes */}

      {!cargando && !error && clientesFiltrados.length > 0 && (

        <div
          className="client-table-container"
          role="region"
          aria-label="Listado de clientes registrados"
          tabIndex={0}
        >

          <table className="client-table">

            <thead>

              <tr>

                <th scope="col">
                  ID único
                </th>

                <th scope="col">
                  NIF
                </th>

                <th scope="col">
                  Nombre o razón social
                </th>

                <th scope="col">
                  Estado
                </th>

                <th scope="col">
                  Acciones
                </th>

              </tr>

            </thead>


            <tbody>

              {clientesFiltrados.map((cliente) => (

                <tr key={cliente.idUnico}>

                  <td className="client-table-id">

                    {cliente.idUnico}

                  </td>

                  <td>

                    {cliente.nif}

                  </td>

                  <td className="client-table-name">

                    {obtenerNombreCompleto(cliente)}

                  </td>

                  <td>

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

                  </td>

                  <td>

                    <button
                      type="button"
                      className="client-view-button"
                      onClick={() => onConsultar?.(cliente.idUnico)}
                      disabled={!onConsultar}
                      aria-label={
                        `Ver ficha de ${obtenerNombreCompleto(cliente)}, ${cliente.idUnico}`
                      }
                    >

                      Ver ficha

                      <span aria-hidden="true">
                        →
                      </span>

                    </button>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}


      {/* Listado vacío o sin coincidencias */}

      {!cargando && !error && clientesFiltrados.length === 0 && (

        <div className="client-list-empty">

          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >

            <circle cx="10.5" cy="10.5" r="6.5" />

            <path d="M16 16l5 5" />

            <path d="M8 10.5h5" />

          </svg>

          <h3>

            {clientes.length === 0
              ? 'No hay clientes registrados'
              : 'No se han encontrado resultados'}

          </h3>

          <p>

            {clientes.length === 0
              ? 'Los clientes registrados aparecerán en este listado.'
              : 'Prueba con otros términos de búsqueda o modifica los filtros.'}

          </p>

          {filtrosActivos && (

            <button
              type="button"
              className="secondary-button"
              onClick={limpiarFiltros}
            >
              Limpiar filtros
            </button>

          )}

        </div>

      )}


      <div className="client-list-footer">

        SoftWorld Solutions · Registro de clientes

      </div>

    </section>

  );

}