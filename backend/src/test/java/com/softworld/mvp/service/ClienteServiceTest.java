package com.softworld.mvp.service;

import com.softworld.mvp.model.Cliente;
import com.softworld.mvp.repository.ClienteRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Pruebas unitarias del servicio de clientes (HU-01 / HU-02).
 * Evidencia de la DoD de UT3: cada historia entrega sus pruebas.
 */
@ExtendWith(MockitoExtension.class)
class ClienteServiceTest {

    @Mock
    private ClienteRepository clienteRepository;

    @InjectMocks
    private ClienteService clienteService;

    private Cliente clienteNuevo;

    @BeforeEach
    void setUp() {
        clienteNuevo = new Cliente("12345678z", "Ana", "García López",
                "ana.garcia@example.com", "600123123");
    }

    @Test
    @DisplayName("Alta correcta: normaliza el NIF, genera ID único y guarda la ficha")
    void altaCliente_generaIdUnicoYGuarda() {
        when(clienteRepository.findByNif("12345678Z")).thenReturn(Optional.empty());
        when(clienteRepository.count()).thenReturn(0L);
        when(clienteRepository.existsByIdUnico(anyString())).thenReturn(false);
        when(clienteRepository.save(any(Cliente.class))).thenAnswer(inv -> inv.getArgument(0));

        var resultado = clienteService.altaCliente(clienteNuevo, "admin");

        assertThat(resultado.creado()).isTrue();
        assertThat(resultado.cliente().getIdUnico()).startsWith("CLI-");
        assertThat(resultado.cliente().getNif()).isEqualTo("12345678Z");
        assertThat(resultado.cliente().getEstado()).isEqualTo(Cliente.EstadoCliente.ACTIVO);
        verify(clienteRepository).save(any(Cliente.class));
    }

    @Test
    @DisplayName("NIF duplicado: devuelve aviso sin crear ninguna ficha (RF-04)")
    void altaCliente_nifDuplicado_devuelveAvisoYNoGuarda() {
        Cliente existente = new Cliente("12345678Z", "Ana", "García López", null, null);
        existente.setIdUnico("CLI-20260101-0001");
        when(clienteRepository.findByNif("12345678Z")).thenReturn(Optional.of(existente));

        var resultado = clienteService.altaCliente(clienteNuevo, "admin");

        assertThat(resultado.creado()).isFalse();
        assertThat(resultado.mensaje()).contains("No se ha creado ninguna ficha nueva");
        assertThat(resultado.cliente().getIdUnico()).isEqualTo("CLI-20260101-0001");
        verify(clienteRepository, never()).save(any(Cliente.class));
    }

    @Test
    @DisplayName("Generación de ID: salta las secuencias ya ocupadas")
    void altaCliente_idUnico_saltaColisiones() {
        String hoy = LocalDate.now().toString().replace("-", "");
        when(clienteRepository.findByNif("12345678Z")).thenReturn(Optional.empty());
        when(clienteRepository.count()).thenReturn(5L);
        // CLI-<hoy>-0006 ya existe; el siguiente intento debe dar CLI-<hoy>-0007
        doReturn(true, false).when(clienteRepository).existsByIdUnico(anyString());
        when(clienteRepository.save(any(Cliente.class))).thenAnswer(inv -> inv.getArgument(0));

        var resultado = clienteService.altaCliente(clienteNuevo, "admin");

        assertThat(resultado.creado()).isTrue();
        assertThat(resultado.cliente().getIdUnico()).isEqualTo("CLI-" + hoy + "-0007");
    }

    @Test
    @DisplayName("Consulta por ID único: devuelve la ficha cuando existe")
    void buscarPorIdUnico_devuelveFichaCuandoExiste() {
        Cliente cliente = new Cliente("12345678Z", "Ana", "García López", null, null);
        cliente.setIdUnico("CLI-20260101-0001");
        when(clienteRepository.findByIdUnico("CLI-20260101-0001")).thenReturn(Optional.of(cliente));

        var resultado = clienteService.buscarPorIdUnico("CLI-20260101-0001");

        assertThat(resultado).isPresent();
        assertThat(resultado.get().getNombre()).isEqualTo("Ana");
    }

    @Test
    @DisplayName("Búsqueda por nombre: delega la coincidencia parcial en el repositorio (RF-02)")
    void buscarPorCriterios_soloNombre_devuelveCoincidencias() {
        when(clienteRepository.findByNombreContainingIgnoreCase("ana"))
                .thenReturn(java.util.List.of(clienteNuevo));

        var resultado = clienteService.buscarPorCriterios("ana", null);

        assertThat(resultado).containsExactly(clienteNuevo);
    }

    @Test
    @DisplayName("Búsqueda por NIF: normaliza espacios y minúsculas antes de buscar (RF-02)")
    void buscarPorCriterios_soloNif_normalizaYBusca() {
        Cliente existente = new Cliente("12345678Z", "Ana", "García López", null, null);
        when(clienteRepository.findByNif("12345678Z")).thenReturn(Optional.of(existente));

        var resultado = clienteService.buscarPorCriterios(null, " 12345678z ");

        assertThat(resultado).containsExactly(existente);
    }

    @Test
    @DisplayName("Búsqueda por NIF y nombre: si el nombre no coincide, devuelve lista vacía (RF-02)")
    void buscarPorCriterios_nifYNombreSinCoincidencia_devuelveVacio() {
        Cliente existente = new Cliente("12345678Z", "Ana", "García López", null, null);
        when(clienteRepository.findByNif("12345678Z")).thenReturn(Optional.of(existente));

        var resultado = clienteService.buscarPorCriterios("pedro", "12345678Z");

        assertThat(resultado).isEmpty();
    }

    @Test
    @DisplayName("Sin criterios: devuelve todas las fichas")
    void buscarPorCriterios_sinCriterios_devuelveTodas() {
        when(clienteRepository.findAll()).thenReturn(java.util.List.of(clienteNuevo));

        var resultado = clienteService.buscarPorCriterios(null, null);

        assertThat(resultado).containsExactly(clienteNuevo);
    }
}
