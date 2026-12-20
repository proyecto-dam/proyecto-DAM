package com.softworld.mvp.controller;

import com.softworld.mvp.model.Cliente;
import com.softworld.mvp.service.ClienteService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Pruebas de contrato del endpoint /api/v1/clientes (HU-01 / HU-02).
 * Los filtros de seguridad se desactivan aquí: la seguridad se prueba aparte
 * y en el frontend con credenciales reales (evidencia 06 en docs/evidencias).
 */
@WebMvcTest(ClienteController.class)
@AutoConfigureMockMvc(addFilters = false)
class ClienteControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ClienteService clienteService;

    private Cliente ficha;

    @BeforeEach
    void setUp() {
        ficha = new Cliente("12345678Z", "Ana", "García López",
                "ana.garcia@example.com", "600123123");
        ficha.setId(1L);
        ficha.setIdUnico("CLI-20261219-0001");
        ficha.setEstado(Cliente.EstadoCliente.ACTIVO);
    }

    @Test
    @DisplayName("POST devuelve 201 y la ficha creada")
    void alta_devuelve201CuandoSeCrea() throws Exception {
        when(clienteService.altaCliente(any(Cliente.class), anyString()))
                .thenReturn(new ClienteService.AltaResultado(true, ficha, "Cliente dado de alta correctamente"));

        mockMvc.perform(post("/api/v1/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Usuario", "admin")
                        .content("""
                                {"nif":"12345678Z","nombre":"Ana","apellidos":"García López"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idUnico").value("CLI-20261219-0001"))
                .andExpect(jsonPath("$.estado").value("ACTIVO"));
    }

    @Test
    @DisplayName("POST devuelve 409 con el aviso de duplicado (RF-04)")
    void alta_devuelve409CuandoHayDuplicado() throws Exception {
        when(clienteService.altaCliente(any(Cliente.class), anyString()))
                .thenReturn(new ClienteService.AltaResultado(false, ficha,
                        "Ya existe un cliente con el NIF 12345678Z. No se ha creado ninguna ficha nueva."));

        mockMvc.perform(post("/api/v1/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nif":"12345678Z","nombre":"Ana"}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.duplicado").value(true))
                .andExpect(jsonPath("$.mensaje").isNotEmpty())
                .andExpect(jsonPath("$.clienteExistente.idUnico").value("CLI-20261219-0001"));
    }

    @Test
    @DisplayName("POST devuelve 400 cuando faltan datos obligatorios")
    void alta_devuelve400CuandoFaltanDatos() throws Exception {
        mockMvc.perform(post("/api/v1/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nombre":"Ana"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Datos inválidos"))
                .andExpect(jsonPath("$.detalles.nif").exists());
    }

    @Test
    @DisplayName("GET por ID único devuelve 200 con la ficha")
    void consulta_devuelve200CuandoExiste() throws Exception {
        when(clienteService.buscarPorIdUnico("CLI-20261219-0001")).thenReturn(Optional.of(ficha));

        mockMvc.perform(get("/api/v1/clientes/CLI-20261219-0001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nif").value("12345678Z"));
    }

    @Test
    @DisplayName("GET por ID único devuelve 404 cuando no existe")
    void consulta_devuelve404CuandoNoExiste() throws Exception {
        when(clienteService.buscarPorIdUnico("CLI-0000")).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/v1/clientes/CLI-0000"))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("GET con nombre y nif pasa los criterios al servicio (RF-02)")
    void listado_conCriterios_devuelveFiltrado() throws Exception {
        when(clienteService.buscarPorCriterios("ana", "12345678Z"))
                .thenReturn(java.util.List.of(ficha));

        mockMvc.perform(get("/api/v1/clientes")
                        .param("nombre", "ana")
                        .param("nif", "12345678Z"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].idUnico").value("CLI-20261219-0001"))
                .andExpect(jsonPath("$[0].nif").value("12345678Z"));
    }

    @Test
    @DisplayName("GET sin criterios devuelve todas las fichas (RF-02)")
    void listado_sinCriterios_devuelveTodas() throws Exception {
        when(clienteService.buscarPorCriterios(null, null))
                .thenReturn(java.util.List.of(ficha));

        mockMvc.perform(get("/api/v1/clientes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nombre").value("Ana"));
    }
}
