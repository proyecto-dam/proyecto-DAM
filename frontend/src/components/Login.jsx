import React, { useState } from 'react';

export default function Login({ onLogin }) {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState('comercial');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const iniciarSesion = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const credenciales = btoa(`${usuario}:${password}`);

      const respuesta = await fetch('/api/v1/clientes', {
        headers: {
          Authorization: `Basic ${credenciales}`,
        },
      });

      if (respuesta.status === 401) {
        setError('Usuario o contraseña incorrectos.');
        return;
      }

      if (respuesta.status === 403) {
        setError('No tienes permiso para acceder al sistema.');
        return;
      }

      if (!respuesta.ok) {
        setError('El servicio no está disponible en este momento.');
        return;
      }

      onLogin({
        usuario,
        rol,
        credenciales,
      });

    } catch {
      setError('No se ha podido conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="login-layout">

      <aside className="login-identity">

        <div className="identity-brand">

          <svg
            className="softworld-symbol"
            width="48"
            height="48"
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

        <div className="identity-content">

          <span className="identity-category">
            SISTEMAS DE INFORMACIÓN
          </span>

          <h1>
            Gestión unificada<br />
            de clientes.
          </h1>

          <div className="identity-line" />

          <p>
            Un único entorno de trabajo para los equipos
            comerciales, de soporte y administración.
          </p>

        </div>

        <footer className="identity-footer">
          SoftWorld Solutions S.L.
          <br />
          Sistema de gestión interna
        </footer>

      </aside>

      <section
        className="login-workspace"
        aria-labelledby="login-title"
      >

        <div className="login-topbar">
          Área de empleados
        </div>

        <div className="login-form-container">

          <span className="login-category">
            ACCESO AL SISTEMA
          </span>

          <h2 id="login-title">
            Iniciar sesión
          </h2>

          <p className="login-description">
            Introduce tus credenciales de acceso.
          </p>

          <form
            className="login-form"
            onSubmit={iniciarSesion}
          >

            <label htmlFor="usuario">
              Usuario
            </label>

            <input
              id="usuario"
              name="usuario"
              autoComplete="username"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              required
            />

            <label htmlFor="password">
              Contraseña
            </label>

            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <label htmlFor="rol">
              Perfil de trabajo
            </label>

            <select
              id="rol"
              value={rol}
              aria-describedby="perfil-ayuda"
              onChange={(e) => setRol(e.target.value)}
            >
              <option value="comercial">
                Comercial
              </option>

              <option value="soporte">
                Soporte
              </option>

              <option value="administracion">
                Administración
              </option>
            </select>

            <small
              id="perfil-ayuda"
              className="field-help"
            >
              Selecciona tu área de trabajo.
              Los permisos dependen de tu cuenta.
            </small>

            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="login-submit"
            >
              {cargando
                ? 'Verificando acceso...'
                : 'Acceder al sistema'}
            </button>

          </form>

          <div className="login-notice">
            Aplicación de uso interno.
            Acceso reservado a personal autorizado.
          </div>

        </div>

        <footer className="workspace-footer">
          Cliente único multicanal · MVP
          <span>Proyecto intermodular DAM</span>
        </footer>

      </section>

    </main>
  );
}