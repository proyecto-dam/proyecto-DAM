import React, { useState } from 'react';

export default function Dashboard({ sesion, onLogout, children }) {
  const [seccion, setSeccion] = useState('inicio');

  const perfiles = {
    comercial: 'Comercial',
    soporte: 'Soporte',
    administracion: 'Administración',
  };

  return (
    <div className="dashboard">

      <header className="dashboard-header">

        <div className="identity-brand">

          <svg
            className="softworld-symbol"
            width="36"
            height="36"
            viewBox="0 0 48 48"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 10L18 3L32 10L18 17L4 10Z"
              fill="currentColor"
            />
            <path
              d="M4 17L18 24L32 17V25L18 32L4 25V17Z"
              fill="currentColor"
            />
            <path
              d="M18 39L32 32L44 26V34L18 47V39Z"
              fill="#54B8AA"
            />
          </svg>

          <div className="identity-name">
            softworld<span>.</span>
            <small>SOLUTIONS</small>
          </div>

        </div>

        <div className="dashboard-user">

          <div className="user-info">
            <strong>{sesion.usuario}</strong>
            <span>{perfiles[sesion.rol]}</span>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={onLogout}
          >
            Cerrar sesión
          </button>

        </div>

      </header>

      <div className="dashboard-body">

        <aside className="dashboard-sidebar">

          <p className="sidebar-title">
            ÁREA DE TRABAJO
          </p>

          <nav aria-label="Navegación principal">

            <button
              type="button"
              className={seccion === 'inicio' ? 'nav-active' : ''}
              aria-current={seccion === 'inicio' ? 'page' : undefined}
              onClick={() => setSeccion('inicio')}
            >
              Inicio
            </button>

            <button
              type="button"
              className={seccion === 'clientes' ? 'nav-active' : ''}
              aria-current={seccion === 'clientes' ? 'page' : undefined}
              onClick={() => setSeccion('clientes')}
            >
              Gestión de clientes
            </button>

          </nav>

          <div className="sidebar-footer">
            SoftWorld Solutions S.L.
            <br />
            Sistema de gestión interna
          </div>

        </aside>

        <main className="dashboard-content">

          {seccion === 'inicio' && (
            <section className="welcome-panel">

              <p className="breadcrumb">
                Área de trabajo / Inicio
              </p>

              <h1>Bienvenido, {sesion.usuario}</h1>

              <p className="welcome-description">
                Desde este espacio puedes acceder a las
                herramientas de gestión de clientes.
              </p>

              <div className="welcome-card">

                <h2>Gestión de clientes</h2>

                <p>
                  Registra nuevos clientes, consulta sus fichas
                  y comprueba posibles duplicidades.
                </p>

                <button
                  type="button"
                  onClick={() => setSeccion('clientes')}
                >
                  Acceder a clientes
                </button>

              </div>

            </section>
          )}

          {seccion === 'clientes' && (
            <section>
              <p className="breadcrumb">
                Área de trabajo / Gestión de clientes
              </p>

              {children}
            </section>
          )}

        </main>

      </div>

    </div>
  );
}