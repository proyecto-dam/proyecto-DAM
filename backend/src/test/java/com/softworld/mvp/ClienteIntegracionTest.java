package com.softworld.mvp;

import com.softworld.mvp.model.Cliente;
import com.softworld.mvp.repository.ClienteRepository;
import com.softworld.mvp.service.ClienteService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Prueba de integración contra PostgreSQL real (HU-01 / RF-02).
 *
 * <p>Verifica lo que las pruebas unitarias no pueden: que el contexto arranca,
 * que Flyway aplica V1 y crea la tabla {@code clientes}, y que JPA y el servicio
 * funcionan contra la base de datos (incluido el {@code UNIQUE} de NIF).</p>
 *
 * <p>Requisitos: PostgreSQL accesible según {@code application.yml}
 * (en local: {@code docker compose up -d}; en CI: el servicio {@code postgres}
 * del job backend). Cada prueba se envuelve en transacción con rollback,
 * así que no deja datos en la base.</p>
 */
@SpringBootTest
@Transactional
class ClienteIntegracionTest {

    @Autowired
    private ClienteRepository clienteRepository;

    @Autowired
    private ClienteService clienteService;

    @Test
    @DisplayName("El contexto arranca, Flyway creó la tabla y JPA persiste y recupera")
    void contexto_y_persistencia() {
        Cliente cliente = new Cliente("87654321X", "Prueba", "Integración Uno", null, null);
        cliente.setIdUnico("CLI-99999999-0001");
        cliente.setEstado(Cliente.EstadoCliente.ACTIVO);
        clienteRepository.saveAndFlush(cliente);

        assertThat(clienteRepository.findByNif("87654321X")).isPresent();
        assertThat(clienteRepository.findByIdUnico("CLI-99999999-0001")).isPresent();
    }

    @Test
    @DisplayName("El servicio da de alta contra la BD y detecta el duplicado por NIF (RF-01/RF-04)")
    void alta_y_duplicado_contra_bd() {
        var primero = clienteService.altaCliente(
                new Cliente("76543210S", "Lucía", "Integración Dos", null, null), "test-integracion");

        assertThat(primero.creado()).isTrue();
        assertThat(primero.cliente().getIdUnico()).isNotBlank();
        assertThat(clienteRepository.findByNif("76543210S")).isPresent();

        var segundo = clienteService.altaCliente(
                new Cliente("76543210s", "Lucía", "Integración Dos", null, null), "test-integracion");

        assertThat(segundo.creado()).isFalse();
        assertThat(segundo.mensaje()).contains("No se ha creado ninguna ficha nueva");
    }

    @Test
    @DisplayName("La búsqueda por nombre y NIF funciona contra la BD (RF-02)")
    void busqueda_por_criterios_contra_bd() {
        guardarConId("65432109Q", "CLI-99999999-0010", "NombreBusquedaUno");
        guardarConId("65432109R", "CLI-99999999-0011", "NombreBusquedaDos");

        assertThat(clienteService.buscarPorCriterios("busquedauno", null))
                .extracting(Cliente::getNif)
                .containsExactly("65432109Q");

        assertThat(clienteService.buscarPorCriterios(null, "65432109r"))
                .extracting(Cliente::getNombre)
                .containsExactly("NombreBusquedaDos");
    }

    private void guardarConId(String nif, String idUnico, String nombre) {
        Cliente cliente = new Cliente(nif, nombre, "Apellidos Test", null, null);
        cliente.setIdUnico(idUnico);
        cliente.setEstado(Cliente.EstadoCliente.ACTIVO);
        clienteRepository.saveAndFlush(cliente);
    }
}
