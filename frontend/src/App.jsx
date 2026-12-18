import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';

import './App.css';

import Login from './components/Login';
import Dashboard from './components/Dashboard';
import AltaCliente from './components/AltaCliente';
import DuplicadoCliente from './components/DuplicadoCliente';
import ListadoClientes from './components/ListadoClientes';
import FichaCliente from './components/FichaCliente';


// APLICACIÓN PRINCIPAL

export default function App() {

  const [sesion, setSesion] = useState(null);

  const cerrarSesion = useCallback(() => {

    setSesion(null);

  }, []);


  if (!sesion) {

    return <Login onLogin={setSesion} />;

  }


  return (

    <Dashboard
      sesion={sesion}
      onLogout={cerrarSesion}
    >

      <GestionClientes
        sesion={sesion}
        onLogout={cerrarSesion}
      />

    </Dashboard>

  );

}


// GESTIÓN DE CLIENTES

function GestionClientes({ sesion, onLogout }) {


  // DATOS DEL FORMULARIO DE ALTA

  const [nif, setNif] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');


  // ESTADOS DEL FORMULARIO

  const [duplicado, setDuplicado] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);


  // ESTADOS DEL LISTADO

  const [clientes, setClientes] = useState([]);
  const [cargandoListado, setCargandoListado] = useState(true);
  const [errorListado, setErrorListado] = useState('');


  // ESTADOS DE LA FICHA INDIVIDUAL

  const [fichaAbierta, setFichaAbierta] = useState(false);

  const [clienteSeleccionado, setClienteSeleccionado] =
    useState(null);

  const [cargandoFicha, setCargandoFicha] = useState(false);
  const [errorFicha, setErrorFicha] = useState('');


  // CONTROL DE PETICIONES AL SERVIDOR

  const peticionListado = useRef(null);
  const peticionFicha = useRef(null);
  const peticionAlta = useRef(null);
  const altaEnCurso = useRef(false);


  // PREPARAR LOS DATOS DEL FORMULARIO

  const datosNuevos = {

    nif: nif.trim().toUpperCase(),
    nombre: nombre.trim(),
    apellidos: apellidos.trim() || null,
    email: email.trim() || null,
    telefono: telefono.trim() || null,

  };


  // LIMPIAR LOS CAMPOS DEL FORMULARIO

  const limpiarDatos = () => {

    setNif('');
    setNombre('');
    setApellidos('');
    setEmail('');
    setTelefono('');

  };


  // RECUPERAR LISTADO DE CLIENTES
  // GET /api/v1/clientes

  const cargarClientes = useCallback(async () => {

    // CANCELAR UNA CONSULTA ANTERIOR SI SIGUE ACTIVA

    peticionListado.current?.abort();

    const controlador = new AbortController();

    peticionListado.current = controlador;

    setCargandoListado(true);
    setErrorListado('');


    try {

      const respuesta = await fetch('/api/v1/clientes', {

        method: 'GET',

        headers: {

          Authorization: `Basic ${sesion.credenciales}`,
          Accept: 'application/json',

        },

        signal: controlador.signal,

      });


      if (controlador.signal.aborted) {
        return;
      }


      if (respuesta.status === 401) {

        onLogout();

        return;

      }


      if (respuesta.status === 403) {

        setErrorListado(
          'No tienes permiso para consultar el listado de clientes.'
        );

        return;

      }


      if (!respuesta.ok) {

        setErrorListado(
          'El servidor no ha podido recuperar el listado de clientes.'
        );

        return;

      }


      const datos = await respuesta.json();


      if (controlador.signal.aborted) {
        return;
      }


      if (!Array.isArray(datos)) {

        setErrorListado(
          'El servidor ha devuelto un formato de datos inesperado.'
        );

        return;

      }


      setClientes(datos);


    } catch (errorPeticion) {

      if (
        errorPeticion.name === 'AbortError' ||
        controlador.signal.aborted
      ) {

        return;

      }


      setErrorListado(
        'No se ha podido establecer comunicación con el servidor.'
      );


    } finally {

      if (peticionListado.current === controlador) {

        peticionListado.current = null;

        if (!controlador.signal.aborted) {

          setCargandoListado(false);

        }

      }

    }

  }, [sesion.credenciales, onLogout]);


  // CARGAR EL LISTADO AL ENTRAR EN GESTIÓN DE CLIENTES

  useEffect(() => {

    cargarClientes();

    return () => {

      peticionListado.current?.abort();
      peticionFicha.current?.abort();
      peticionAlta.current?.abort();

    };

  }, [cargarClientes]);


  // ACTUALIZAR LISTADO

  const actualizarListado = () => {

    if (altaEnCurso.current) {

      return;

    }

    cargarClientes();

  };


  // REGISTRAR CLIENTE
  // POST /api/v1/clientes

  const manejarAlta = async (e) => {

    e.preventDefault();


    if (altaEnCurso.current || duplicado !== null) {

      return;

    }


    setMensaje('');
    setError('');


    if (!nif.trim() || !nombre.trim()) {

      setError(
        'Completa los campos obligatorios.'
      );

      return;

    }


    altaEnCurso.current = true;

    const controlador = new AbortController();

    peticionAlta.current = controlador;

    setCargando(true);


    try {

      const respuesta = await fetch('/api/v1/clientes', {

        method: 'POST',

        headers: {

          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Basic ${sesion.credenciales}`,
          'X-Usuario': sesion.usuario,

        },

        body: JSON.stringify(datosNuevos),

        signal: controlador.signal,

      });


      if (controlador.signal.aborted) {
        return;
      }


      // SESIÓN NO AUTORIZADA

      if (respuesta.status === 401) {

        onLogout();

        return;

      }


      // PERMISOS INSUFICIENTES

      if (respuesta.status === 403) {

        setError(
          'No tienes permiso para registrar clientes.'
        );

        return;

      }


      // CLIENTE DUPLICADO

      if (respuesta.status === 409) {

        const datos = await respuesta.json();

        if (controlador.signal.aborted) {
          return;
        }


        if (!datos.clienteExistente) {

          setError(
            'Existe un conflicto con los datos del cliente.'
          );

          return;

        }


        setDuplicado(datos.clienteExistente);

        return;

      }


      // DATOS RECHAZADOS POR EL SERVIDOR

      if (respuesta.status === 400) {

        setError(
          'El servidor ha rechazado los datos. Revisa el formulario.'
        );

        return;

      }


      // OTROS ERRORES DEL SERVIDOR

      if (!respuesta.ok) {

        setError(
          'No se ha podido registrar el cliente.'
        );

        return;

      }


      // REGISTRO REALIZADO CORRECTAMENTE

      const clienteCreado = await respuesta.json();


      if (controlador.signal.aborted) {
        return;
      }


      if (!clienteCreado?.idUnico) {

        setError(
          'El servidor ha devuelto una respuesta inesperada. Actualiza el listado antes de volver a registrar el cliente.'
        );

        return;

      }


      limpiarDatos();

      setDuplicado(null);

      setMensaje(
        `Cliente registrado correctamente. Identificador: ${clienteCreado.idUnico}.`
      );


      // RECUPERAR EL LISTADO ACTUALIZADO DESDE EL SERVIDOR

      await cargarClientes();


    } catch (errorPeticion) {

      if (
        errorPeticion.name === 'AbortError' ||
        controlador.signal.aborted
      ) {

        return;

      }


      setError(
        'No se ha podido confirmar el registro. Actualiza el listado antes de volver a intentarlo.'
      );


    } finally {

      if (peticionAlta.current === controlador) {

        peticionAlta.current = null;

        altaEnCurso.current = false;

        if (!controlador.signal.aborted) {

          setCargando(false);

        }

      }

    }

  };


  // CANCELAR ALTA DUPLICADA

  const cancelarDuplicado = () => {

    setDuplicado(null);
    setError('');

    setMensaje(
      'Alta cancelada. No se ha creado ningún cliente.'
    );


    requestAnimationFrame(() => {

      document.getElementById('nif')?.focus();

    });

  };


  // CONSULTAR FICHA INDIVIDUAL
  // GET /api/v1/clientes/{idUnico}

  const consultarCliente = async (idUnico) => {

    if (!idUnico) {

      return;

    }


    // CANCELAR UNA CONSULTA ANTERIOR

    peticionFicha.current?.abort();

    const controlador = new AbortController();

    peticionFicha.current = controlador;


    // ABRIR LA VENTANA EN ESTADO DE CARGA

    setClienteSeleccionado(null);
    setErrorFicha('');
    setCargandoFicha(true);
    setFichaAbierta(true);


    try {

      const respuesta = await fetch(

        `/api/v1/clientes/${encodeURIComponent(idUnico)}`,

        {

          method: 'GET',

          headers: {

            Authorization: `Basic ${sesion.credenciales}`,
            Accept: 'application/json',

          },

          signal: controlador.signal,

        }

      );


      if (controlador.signal.aborted) {
        return;
      }


      // SESIÓN NO AUTORIZADA

      if (respuesta.status === 401) {

        onLogout();

        return;

      }


      // PERMISOS INSUFICIENTES

      if (respuesta.status === 403) {

        setErrorFicha(
          'No tienes permiso para consultar esta ficha.'
        );

        return;

      }


      // CLIENTE NO ENCONTRADO

      if (respuesta.status === 404) {

        setErrorFicha(
          'El cliente solicitado no existe o ya no está disponible.'
        );

        return;

      }


      // OTROS ERRORES DEL SERVIDOR

      if (!respuesta.ok) {

        setErrorFicha(
          'El servidor no ha podido recuperar la ficha del cliente.'
        );

        return;

      }


      const cliente = await respuesta.json();


      if (controlador.signal.aborted) {
        return;
      }


      if (!cliente || cliente.idUnico !== idUnico) {

        setErrorFicha(
          'El servidor ha devuelto una ficha inesperada.'
        );

        return;

      }


      setClienteSeleccionado(cliente);


    } catch (errorPeticion) {

      if (
        errorPeticion.name === 'AbortError' ||
        controlador.signal.aborted
      ) {

        return;

      }


      setErrorFicha(
        'No se ha podido establecer comunicación con el servidor.'
      );


    } finally {

      if (peticionFicha.current === controlador) {

        peticionFicha.current = null;

        if (!controlador.signal.aborted) {

          setCargandoFicha(false);

        }

      }

    }

  };


  // CERRAR FICHA INDIVIDUAL

  const cerrarFicha = () => {

    peticionFicha.current?.abort();

    peticionFicha.current = null;

    setFichaAbierta(false);
    setClienteSeleccionado(null);
    setCargandoFicha(false);
    setErrorFicha('');

  };


  // UTILIZAR CLIENTE EXISTENTE

  const usarClienteExistente = () => {

    if (!duplicado?.idUnico) {

      return;

    }


    const idUnico = duplicado.idUnico;


    setDuplicado(null);

    limpiarDatos();

    setError('');


    setMensaje(
      'Cliente existente seleccionado. No se ha creado una nueva ficha.'
    );


    requestAnimationFrame(() => {

      document.getElementById('listado-title')?.focus();

      consultarCliente(idUnico);

    });

  };


  // INTERFAZ DE GESTIÓN DE CLIENTES

  return (

    <div className="clients-page">


      <h1>Gestión de clientes</h1>


      <p className="clients-description">

        Registra nuevos clientes y consulta sus fichas
        desde un único espacio de trabajo.

      </p>


      {/* FORMULARIO DE ALTA */}

      <AltaCliente

        nif={nif}
        setNif={setNif}

        nombre={nombre}
        setNombre={setNombre}

        apellidos={apellidos}
        setApellidos={setApellidos}

        email={email}
        setEmail={setEmail}

        telefono={telefono}
        setTelefono={setTelefono}

        manejarAlta={manejarAlta}

        cargando={cargando}

        duplicado={duplicado}

      />


      {/* AVISO DE CLIENTE DUPLICADO */}

      {duplicado && (

        <DuplicadoCliente

          datosNuevos={datosNuevos}

          clienteExistente={duplicado}

          onCancelar={cancelarDuplicado}

          onUsarExistente={usarClienteExistente}

        />

      )}


      {/* MENSAJES INFORMATIVOS */}

      {mensaje && !duplicado && (

        <p
          role="status"
          style={{ color: 'var(--text)' }}
        >

          {mensaje}

        </p>

      )}


      {/* MENSAJES DE ERROR */}

      {error && (

        <p
          role="alert"
          style={{ color: 'var(--danger)' }}
        >

          {error}

        </p>

      )}


      {/* LISTADO DE CLIENTES */}

      <ListadoClientes

        clientes={clientes}

        cargando={cargandoListado}

        error={errorListado}

        onConsultar={consultarCliente}

        onActualizar={
          cargando ? undefined : actualizarListado
        }

      />


      {/* VENTANA DE CONSULTA INDIVIDUAL */}

      {fichaAbierta && (

        <FichaCliente

          cliente={clienteSeleccionado}

          cargando={cargandoFicha}

          error={errorFicha}

          onCerrar={cerrarFicha}

        />

      )}

    </div>

  );

}