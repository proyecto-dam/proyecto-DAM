import React, { useEffect, useRef } from 'react';

export default function DuplicadoCliente({
  datosNuevos,
  clienteExistente,
  onCancelar,
  onUsarExistente,
}) {

  const tituloRef = useRef(null);

  useEffect(() => {
    tituloRef.current?.focus();
  }, []);


  // Campos que se mostrarán en la comparación

  const campos = [
    { clave: 'nif', etiqueta: 'NIF' },
    { clave: 'nombre', etiqueta: 'Nombre o razón social' },
    { clave: 'apellidos', etiqueta: 'Apellidos' },
    { clave: 'email', etiqueta: 'Correo electrónico' },
    { clave: 'telefono', etiqueta: 'Teléfono' },
  ];


  // Normalización básica de valores

  const normalizar = (valor) => {

    return String(valor ?? '').trim();

  };


  // Mostrar valores vacíos de forma comprensible

  const mostrarValor = (valor) => {

    return normalizar(valor) || 'No informado';

  };


  // Normalización específica para comparar cada campo

  const normalizarComparacion = (clave, valor) => {

    const texto = normalizar(valor).normalize('NFC');

    switch (clave) {

      case 'nif':

        return texto.toUpperCase();


      case 'nombre':
      case 'apellidos':

        return texto
          .replace(/\s+/g, ' ')
          .toLocaleLowerCase('es-ES');


      case 'email':

        return texto.replace(
          /@(.+)$/,
          (_, dominio) => `@${dominio.toLowerCase()}`
        );


      case 'telefono':

        return texto.replace(/[\s()-]/g, '');


      default:

        return texto;

    }

  };


  return (

    <section
      className="duplicate-card"
      aria-labelledby="duplicate-title"
    >

      <div className="duplicate-header">

        <span className="duplicate-label">
          AVISO DE DUPLICIDAD
        </span>

        <h2
          id="duplicate-title"
          ref={tituloRef}
          tabIndex={-1}
        >
          Posible cliente duplicado
        </h2>

        <p>
          Ya existe un cliente registrado con este NIF.
          Compara los datos antes de continuar.
        </p>

      </div>


      <div className="duplicate-reference">

        <span>
          Identificador del cliente existente
        </span>

        <strong>
          {mostrarValor(clienteExistente.idUnico)}
        </strong>

      </div>


      <div className="duplicate-table-container">

        <table className="duplicate-table">

          <caption>
            Comparación de los datos del cliente
          </caption>

          <thead>

            <tr>

              <th scope="col">
                Campo
              </th>

              <th scope="col">
                Datos introducidos
              </th>

              <th scope="col">
                Cliente existente
              </th>

            </tr>

          </thead>


          <tbody>

            {campos.map(({ clave, etiqueta }) => {

              const nuevo = datosNuevos[clave];

              const existente = clienteExistente[clave];


              // Comparar valores normalizados

              const diferente =
                normalizarComparacion(clave, nuevo) !==
                normalizarComparacion(clave, existente);


              return (

                <tr
                  key={clave}
                  className={
                    diferente ? 'duplicate-difference' : ''
                  }
                >

                  <th scope="row">
                    {etiqueta}
                  </th>

                  <td>
                    {mostrarValor(nuevo)}
                  </td>

                  <td>

                    {mostrarValor(existente)}

                    {diferente && (

                      <span className="difference-label">
                        Dato diferente
                      </span>

                    )}

                  </td>

                </tr>

              );

            })}

          </tbody>

        </table>

      </div>


      <div className="duplicate-notice">

        <strong>Importante:</strong>

        {' '}

        No se ha creado ningún cliente nuevo.
        Puedes cancelar el alta o consultar la ficha
        del cliente existente.

      </div>


      <div className="duplicate-actions">

        <button
          type="button"
          className="secondary-button"
          onClick={onCancelar}
        >
          Cancelar alta
        </button>

        <button
          type="button"
          onClick={onUsarExistente}
        >
          Usar cliente existente
        </button>

      </div>

    </section>

  );

}