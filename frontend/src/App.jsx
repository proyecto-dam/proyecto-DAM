import { useState, useEffect } from 'react';
import { api, guardarCredenciales, borrarCredenciales } from './api';

/**
 * Frontend del MVP «Cliente único multicanal».
 * HU-01: alta de cliente con ID único generado por el sistema.
 * HU-02 (RF-04): aviso de duplicados con datos del cliente existente.
 * HU-03 (RF-02): consulta por ID único y listado.
 * NFR-01: login con credenciales nominativas (HTTP Basic) y rol declarado.
 * Accesibilidad WCAG 2.1 AA: labels asociados, foco visible, estados con
 * role="alert"/aria-live, operable solo con teclado.
 */

const ROLES = ['administración', 'comercial', 'soporte'];

export default function App() {
  const [sesion, setSesion] = useState(null); // { usuario, rol }
  const [vista, setVista] = useState('alta'); // 'alta' | 'consulta'

  if (!sesion) {
    return <Login alEntrar={setSesion} />;
  }

  return (
    <div className="app">
      <header className="cabecera">
        <h1>SoftWorld — Cliente único</h1>
        <p className="sesion">
          Sesión: <strong>{sesion.usuario}</strong> · rol <strong>{sesion.rol}</strong>
        </p>
        <nav aria-label="Navegación principal">
          <button
            className={vista === 'alta' ? 'tab activa' : 'tab'}
            aria-current={vista === 'alta' ? 'page' : undefined}
            onClick={() => setVista('alta')}
          >
            Alta de cliente
          </button>
          <button
            className={vista === 'consulta' ? 'tab activa' : 'tab'}
            aria-current={vista === 'consulta' ? 'page' : undefined}
            onClick={() => setVista('consulta')}
          >
            Consulta
          </button>
          <button
            className="tab salir"
            onClick={() => { borrarCredenciales(); setSesion(null); }}
          >
            Cerrar sesión
          </button>
        </nav>
      </header>
      <main>
        {vista === 'alta' ? <AltaCliente usuario={sesion.usuario} /> : <ConsultaClientes />}
      </main>
    </div>
  );
}

/* ---------------- Login (NFR-01) ---------------- */

function Login({ alEntrar }) {
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [rol, setRol] = useState(ROLES[0]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const entrar = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    guardarCredenciales(usuario, contrasena);
    // Validamos las credenciales contra la API: si devuelve 401, son incorrectas.
    const respuesta = await api('/api/v1/clientes');
    setCargando(false);
    if (respuesta.status === 401) {
      borrarCredenciales();
      setError('Usuario o contraseña incorrectos. Inténtelo de nuevo.');
      return;
    }
    if (!respuesta.ok) {
      borrarCredenciales();
      setError('No se puede conectar con el servidor. ¿Está el backend arrancado?');
      return;
    }
    alEntrar({ usuario, rol });
  };

  return (
    <main className="login">
      <h1>SoftWorld — Cliente único</h1>
      <form onSubmit={entrar} aria-label="Formulario de acceso">
        <div className="campo">
          <label htmlFor="usuario">Usuario</label>
          <input
            id="usuario"
            name="usuario"
            autoComplete="username"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            required
            aria-describedby={error ? 'login-error' : undefined}
          />
        </div>
        <div className="campo">
          <label htmlFor="contrasena">Contraseña</label>
          <input
            id="contrasena"
            name="contrasena"
            type="password"
            autoComplete="current-password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            required
            aria-describedby={error ? 'login-error' : undefined}
          />
        </div>
        <div className="campo">
          <label htmlFor="rol">Rol</label>
          <select id="rol" name="rol" value={rol} onChange={(e) => setRol(e.target.value)}>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        {error && <p id="login-error" role="alert" className="error">{error}</p>}
        <button type="submit" disabled={cargando}>
          {cargando ? 'Comprobando…' : 'Entrar'}
        </button>
      </form>
      <p className="nota">Entorno de desarrollo: usuario <code>admin</code>, contraseña <code>admin</code>.</p>
    </main>
  );
}

/* ---------------- Alta de cliente (HU-01 / HU-02) ---------------- */

const VACIO = { nif: '', nombre: '', apellidos: '', email: '', telefono: '' };

function AltaCliente({ usuario }) {
  const [form, setForm] = useState(VACIO);
  const [estado, setEstado] = useState('idle'); // idle | enviando
  const [exito, setExito] = useState(null);     // cliente creado
  const [duplicado, setDuplicado] = useState(null); // { mensaje, clienteExistente }
  const [error, setError] = useState('');

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setExito(null); setDuplicado(null); setError('');
    setEstado('enviando');
    const respuesta = await api('/api/v1/clientes', {
      method: 'POST',
      headers: { 'X-Usuario': usuario },
      body: JSON.stringify(form)
    });
    setEstado('idle');

    if (respuesta.status === 201) {
      setExito(await respuesta.json());
      setForm(VACIO);
      return;
    }
    if (respuesta.status === 409) {
      // RF-04: aviso con el cliente existente; el usuario decide qué hacer.
      setDuplicado(await respuesta.json());
      return;
    }
    if (respuesta.status === 400) {
      setError('Los datos no son válidos. Revise que NIF y nombre estén completos.');
      return;
    }
    setError(`Error inesperado (${respuesta.status}). Inténtelo de nuevo.`);
  };

  return (
    <section aria-labelledby="titulo-alta">
      <h2 id="titulo-alta">Alta de cliente</h2>

      {exito && (
        <div role="status" className="exito">
          <p><strong>Cliente creado correctamente.</strong></p>
          <p>ID único asignado: <code>{exito.idUnico}</code> — {exito.nombre}</p>
        </div>
      )}

      {duplicado && (
        <div role="alert" className="aviso-duplicado">
          <h3>Posible duplicado detectado</h3>
          <p>{duplicado.mensaje}</p>
          <dl className="ficha-existente">
            <dt>ID único</dt><dd><code>{duplicado.clienteExistente.idUnico}</code></dd>
            <dt>NIF</dt><dd>{duplicado.clienteExistente.nif}</dd>
            <dt>Nombre</dt><dd>{duplicado.clienteExistente.nombre}</dd>
            <dt>Estado</dt><dd>{duplicado.clienteExistente.estado}</dd>
          </dl>
          <p className="nota">
            El NIF es un identificador legal único: no se creará una segunda ficha con el mismo NIF.
            Compruebe la ficha existente o corrija los datos del formulario.
          </p>
          <button type="button" onClick={() => setDuplicado(null)}>Entendido, corregir datos</button>
        </div>
      )}

      {error && <p role="alert" className="error">{error}</p>}

      <form onSubmit={enviar} aria-label="Formulario de alta de cliente">
        <div className="campo">
          <label htmlFor="nif">NIF *</label>
          <input id="nif" name="nif" value={form.nif} onChange={cambiar} required maxLength={15}
                 aria-describedby="ayuda-nif" />
          <small id="ayuda-nif">Obligatorio. Máximo 15 caracteres.</small>
        </div>
        <div className="campo">
          <label htmlFor="nombre">Nombre *</label>
          <input id="nombre" name="nombre" value={form.nombre} onChange={cambiar} required maxLength={100} />
        </div>
        <div className="campo">
          <label htmlFor="apellidos">Apellidos</label>
          <input id="apellidos" name="apellidos" value={form.apellidos} onChange={cambiar} maxLength={100} />
        </div>
        <div className="campo">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={cambiar} maxLength={100} />
        </div>
        <div className="campo">
          <label htmlFor="telefono">Teléfono</label>
          <input id="telefono" name="telefono" type="tel" value={form.telefono} onChange={cambiar} maxLength={20} />
        </div>
        <button type="submit" disabled={estado === 'enviando'}>
          {estado === 'enviando' ? 'Creando…' : 'Crear cliente'}
        </button>
      </form>
    </section>
  );
}

/* ---------------- Consulta (HU-03 / RF-02) ---------------- */

function ConsultaClientes() {
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [resultado, setResultado] = useState(null); // ficha encontrada
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  const cargarTodos = async () => {
    setCargando(true);
    setMensaje('');
    const respuesta = await api('/api/v1/clientes');
    setCargando(false);
    if (respuesta.ok) {
      setClientes(await respuesta.json());
    } else {
      setMensaje(`No se pudo cargar el listado (${respuesta.status}).`);
    }
  };

  useEffect(() => { cargarTodos(); }, []);

  const buscar = async (e) => {
    e.preventDefault();
    setResultado(null); setMensaje('');
    const respuesta = await api(`/api/v1/clientes/${encodeURIComponent(busqueda.trim())}`);
    if (respuesta.status === 404) {
      setMensaje(`No existe ningún cliente con el ID «${busqueda.trim()}».`);
      return;
    }
    if (respuesta.ok) {
      setResultado(await respuesta.json());
      return;
    }
    setMensaje(`Error inesperado (${respuesta.status}).`);
  };

  return (
    <section aria-labelledby="titulo-consulta">
      <h2 id="titulo-consulta">Consulta de clientes</h2>

      <form onSubmit={buscar} aria-label="Buscar cliente por ID único" className="buscador">
        <div className="campo">
          <label htmlFor="buscar-id">Buscar por ID único</label>
          <input id="buscar-id" value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
                 placeholder="CLI-20261210-0004" required />
        </div>
        <button type="submit">Buscar</button>
      </form>

      <div aria-live="polite">
        {mensaje && <p role="alert" className="error">{mensaje}</p>}
        {resultado && (
          <article className="ficha" aria-label="Ficha del cliente">
            <h3>{resultado.nombre} {resultado.apellidos || ''}</h3>
            <dl>
              <dt>ID único</dt><dd><code>{resultado.idUnico}</code></dd>
              <dt>NIF</dt><dd>{resultado.nif}</dd>
              <dt>Email</dt><dd>{resultado.email || '—'}</dd>
              <dt>Teléfono</dt><dd>{resultado.telefono || '—'}</dd>
              <dt>Estado</dt><dd>{resultado.estado}</dd>
              <dt>Fecha de alta</dt><dd>{new Date(resultado.fechaAlta).toLocaleString('es-ES')}</dd>
            </dl>
          </article>
        )}
      </div>

      <h3>Listado completo</h3>
      {cargando ? <p role="status">Cargando clientes…</p> : (
        clientes.length === 0 ? <p>No hay clientes registrados todavía.</p> : (
          <table>
            <caption>Listado de clientes registrados en el sistema</caption>
            <thead>
              <tr><th scope="col">ID único</th><th scope="col">NIF</th><th scope="col">Nombre</th><th scope="col">Estado</th></tr>
            </thead>
            <tbody>
              {clientes.map((c) => (
                <tr key={c.idUnico}>
                  <td><code>{c.idUnico}</code></td>
                  <td>{c.nif}</td>
                  <td>{c.nombre}</td>
                  <td>{c.estado}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      )}
    </section>
  );
}
