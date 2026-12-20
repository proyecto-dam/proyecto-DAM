package com.softworld.mvp.controller;

import com.softworld.mvp.model.Cliente;
import com.softworld.mvp.service.ClienteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controlador REST de clientes.
 * RF-01 / RF-04 / RF-02 / NFR-01.
 * Contrato versionado bajo /api/v1 (evidencia para UT4 apartado 8).
 */
@RestController
@RequestMapping("/api/v1/clientes")
public class ClienteController {

    private final ClienteService clienteService;

    public ClienteController(ClienteService clienteService) {
        this.clienteService = clienteService;
    }

    /**
     * Da de alta un cliente.
     * Si existe duplicado por NIF, devuelve 409 con el cliente existente y aviso.
     * El frontend debe mostrar el aviso y exigir confirmación explícita (RF-04).
     */
    @Operation(summary = "Alta de cliente con detección de duplicados")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Cliente creado",
                content = @Content(schema = @Schema(implementation = Cliente.class))),
        @ApiResponse(responseCode = "409", description = "Duplicado detectado (aviso RF-04)",
                content = @Content(schema = @Schema(implementation = Cliente.class))),
        @ApiResponse(responseCode = "400", description = "Datos inválidos")
    })
    @PostMapping
    public ResponseEntity<?> altaCliente(@Valid @RequestBody Cliente cliente,
                                         @RequestHeader(value = "X-Usuario", required = false) String usuario) {
        String usuarioAuditoria = (usuario != null) ? usuario : "sistema";

        ClienteService.AltaResultado resultado = clienteService.altaCliente(cliente, usuarioAuditoria);

        if (resultado.creado()) {
            return ResponseEntity.status(HttpStatus.CREATED).body(resultado.cliente());
        } else {
            // 409 Conflict: duplicado, el cliente existente se devuelve para que el frontend muestre el aviso
            Map<String, Object> respuesta = Map.of(
                    "duplicado", true,
                    "mensaje", resultado.mensaje(),
                    "clienteExistente", resultado.cliente()
            );
            return ResponseEntity.status(HttpStatus.CONFLICT).body(respuesta);
        }
    }

    /**
     * Consulta de ficha por identificador único (RF-02).
     */
    @Operation(summary = "Consulta de ficha de cliente por ID único")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Cliente encontrado",
                content = @Content(schema = @Schema(implementation = Cliente.class))),
        @ApiResponse(responseCode = "404", description = "Cliente no encontrado")
    })
    @GetMapping("/{idUnico}")
    public ResponseEntity<Cliente> buscarPorIdUnico(@PathVariable String idUnico) {
        return clienteService.buscarPorIdUnico(idUnico)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Listado y búsqueda de clientes (RF-02).
     * Parámetros opcionales combinables: {@code nombre} (parcial, sin distinción
     * de mayúsculas) y {@code nif} (exacto). Sin parámetros devuelve todas las fichas.
     */
    @Operation(summary = "Listado y búsqueda de clientes por nombre y/o NIF")
    @GetMapping
    public ResponseEntity<List<Cliente>> listarClientes(
            @Parameter(description = "Texto parcial del nombre (sin distinción de mayúsculas)")
            @RequestParam(required = false) String nombre,
            @Parameter(description = "NIF exacto del cliente")
            @RequestParam(required = false) String nif) {
        return ResponseEntity.ok(clienteService.buscarPorCriterios(nombre, nif));
    }
}
