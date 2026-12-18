import React, { useState } from 'react';

export default function AltaCliente({
  nif,
  setNif,
  nombre,
  setNombre,
  apellidos,
  setApellidos,
  email,
  setEmail,
  telefono,
  setTelefono,
  manejarAlta,
  cargando,
  duplicado,
}) {

  const [errores, setErrores] = useState({});

  // Validación de los campos del formulario

  const validarCampo = (campo, valor) => {

    const texto = valor.trim();

    switch (campo) {

      case 'nif':
        if (!texto) {
          return 'Introduce el NIF del cliente.';
        }
        if (texto.length > 15) {
          return 'El NIF no puede superar los 15 caracteres.';
        }
        break;

      case 'nombre':
        if (!texto) {
          return 'Introduce el nombre o razón social.';
        }
        if (texto.length > 100) {
          return 'El nombre no puede superar los 100 caracteres.';
        }
        break;

      case 'apellidos':
        if (texto.length > 100) {
          return 'Los apellidos no pueden superar los 100 caracteres.';
        }
        break;

      case 'email':
        if (texto && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)) {
          return 'Introduce un correo electrónico válido.';
        }
        if (texto.length > 100) {
          return 'El correo no puede superar los 100 caracteres.';
        }
        break;

      case 'telefono':
        if (texto && !/^\+?[\d\s()-]+$/.test(texto)) {
          return 'Introduce un teléfono válido.';
        }
        if (texto && texto.replace(/\D/g, '').length < 7) {
          return 'Introduce un teléfono válido.';
        }
        if (texto.length > 20) {
          return 'El teléfono no puede superar los 20 caracteres.';
        }
        break;

      default:
        break;
    }

    return '';
  };


  // Actualizar los campos y sus errores

  const actualizarCampo = (campo, valor, setter) => {

    setter(valor);

    if (errores[campo]) {

      setErrores((anteriores) => {

        const nuevosErrores = { ...anteriores };
        const error = validarCampo(campo, valor);

        if (error) {
          nuevosErrores[campo] = error;
        } else {
          delete nuevosErrores[campo];
        }

        return nuevosErrores;

      });

    }

  };


  // Validar el formulario antes del registro

  const validarFormulario = (e) => {

    e.preventDefault();

    if (cargando || duplicado !== null) {
      return;
    }

    const campos = {
      nif,
      nombre,
      apellidos,
      email,
      telefono,
    };

    const nuevosErrores = {};

    Object.entries(campos).forEach(([campo, valor]) => {

      const error = validarCampo(campo, valor);

      if (error) {
        nuevosErrores[campo] = error;
      }

    });

    setErrores(nuevosErrores);

    if (Object.keys(nuevosErrores).length > 0) {

      const primerCampo = Object.keys(nuevosErrores)[0];

      requestAnimationFrame(() => {
        document.getElementById(primerCampo)?.focus();
      });

      return;
    }

    manejarAlta(e);

  };


  // Limpiar los campos y los mensajes de error

  const limpiarFormulario = () => {

    setNif('');
    setNombre('');
    setApellidos('');
    setEmail('');
    setTelefono('');
    setErrores({});

  };


  return (

    <section
      className="client-card"
      aria-labelledby="alta-title"
    >

      <div className="client-card-header">

        <h2 id="alta-title">Alta de cliente</h2>

        <p>
          Introduce los datos identificativos y de contacto
          del nuevo cliente.
        </p>

      </div>

      <form
        className="client-form"
        onSubmit={validarFormulario}
        noValidate
      >

        <p className="required-notice">
          Los campos marcados con * son obligatorios.
        </p>

        {Object.keys(errores).length > 0 && (

          <div className="form-error-summary" role="alert">

            <strong>No se puede registrar el cliente.</strong>

            <p>
              Revisa los campos indicados antes de continuar.
            </p>

          </div>

        )}

        <fieldset
          className="client-fieldset"
          disabled={cargando || duplicado !== null}
        >

          <legend>Datos identificativos</legend>

          <div className="client-form-grid">

            <div className="form-field nif-centered">

              <label htmlFor="nif">NIF *</label>

              <input
                id="nif"
                name="nif"
                type="text"
                placeholder="00000000T"
                maxLength={15}
                value={nif}
                onChange={(e) =>
                  actualizarCampo('nif', e.target.value, setNif)
                }
                aria-invalid={Boolean(errores.nif)}
                aria-describedby={
                  errores.nif
                    ? 'nif-help nif-error'
                    : 'nif-help'
                }
                required
              />

              <small id="nif-help">
                Documento de identificación fiscal.
              </small>

              {errores.nif && (

                <span id="nif-error" className="field-error">
                  {errores.nif}
                </span>

              )}

            </div>

            <div className="form-field">

              <label htmlFor="nombre">
                Nombre o razón social *
              </label>

              <input
                id="nombre"
                name="nombre"
                type="text"
                placeholder="Nombre del particular o empresa"
                maxLength={100}
                value={nombre}
                onChange={(e) =>
                  actualizarCampo('nombre', e.target.value, setNombre)
                }
                aria-invalid={Boolean(errores.nombre)}
                aria-describedby={
                  errores.nombre ? 'nombre-error' : undefined
                }
                required
              />

              {errores.nombre && (

                <span id="nombre-error" className="field-error">
                  {errores.nombre}
                </span>

              )}

            </div>

            <div className="form-field">

              <label htmlFor="apellidos">
                Apellidos
              </label>

              <input
                id="apellidos"
                name="apellidos"
                type="text"
                placeholder="Apellidos del cliente"
                maxLength={100}
                value={apellidos}
                onChange={(e) =>
                  actualizarCampo('apellidos', e.target.value, setApellidos)
                }
                aria-invalid={Boolean(errores.apellidos)}
                aria-describedby={
                  errores.apellidos ? 'apellidos-error' : undefined
                }
              />

              {errores.apellidos && (

                <span id="apellidos-error" className="field-error">
                  {errores.apellidos}
                </span>

              )}

            </div>

          </div>

        </fieldset>

        <fieldset
          className="client-fieldset"
          disabled={cargando || duplicado !== null}
        >

          <legend>Datos de contacto</legend>

          <div className="client-form-grid">

            <div className="form-field">

              <label htmlFor="email">
                Correo electrónico
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="cliente@example.test"
                maxLength={100}
                value={email}
                onChange={(e) =>
                  actualizarCampo('email', e.target.value, setEmail)
                }
                aria-invalid={Boolean(errores.email)}
                aria-describedby={
                  errores.email ? 'email-error' : undefined
                }
              />

              {errores.email && (

                <span id="email-error" className="field-error">
                  {errores.email}
                </span>

              )}

            </div>

            <div className="form-field">

              <label htmlFor="telefono">
                Teléfono
              </label>

              <input
                id="telefono"
                name="telefono"
                type="tel"
                placeholder="+34 600 000 000"
                maxLength={20}
                value={telefono}
                onChange={(e) =>
                  actualizarCampo('telefono', e.target.value, setTelefono)
                }
                aria-invalid={Boolean(errores.telefono)}
                aria-describedby={
                  errores.telefono ? 'telefono-error' : undefined
                }
              />

              {errores.telefono && (

                <span id="telefono-error" className="field-error">
                  {errores.telefono}
                </span>

              )}

            </div>

          </div>

        </fieldset>

        <div className="client-form-actions">

          <button
            type="button"
            className="secondary-button"
            disabled={cargando || duplicado !== null}
            onClick={limpiarFormulario}
          >
            Limpiar formulario
          </button>

          <button
            type="submit"
            disabled={cargando || duplicado !== null}
          >
            {cargando
              ? 'Registrando cliente...'
              : 'Registrar cliente'}
          </button>

        </div>

      </form>

    </section>

  );
}