package com.softworld.mvp.service;

import com.softworld.mvp.model.Cliente;
import com.softworld.mvp.repository.ClienteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

/**
 * Servicio de clientes.
 * RF-01: genera identificador único al dar de alta.
 * RF-04: detecta duplicados por NIF y devuelve aviso sin crear
 * (decisión: no se crean dos fichas con el mismo NIF; ver ADR-002).
 * NFR-01: registra usuario de modificación para auditoría básica.
 */
@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;

    public ClienteService(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    /**
     * Intenta dar de alta un cliente.
     *
     * @return Resultado con el cliente creado, o con aviso de duplicado si ya existe un NIF igual.
     */
    @Transactional
    public AltaResultado altaCliente(Cliente cliente, String usuario) {
        // Normalizar el NIF: la detección de duplicados no debe depender de
        // que el cliente (front, Swagger, curl) lo envíe en mayúsculas.
        String nifNormalizado = normalizarNif(cliente.getNif());
        cliente.setNif(nifNormalizado);

        Optional<Cliente> existentePorNif = clienteRepository.findByNif(nifNormalizado);

        if (existentePorNif.isPresent()) {
            // RF-04: aviso de duplicado. No se crea ninguna ficha nueva:
            // el usuario debe consultar la existente o cancelar el alta.
            return new AltaResultado(false, existentePorNif.get(),
                    "Ya existe un cliente con el NIF " + nifNormalizado
                            + ". No se ha creado ninguna ficha nueva: consulte el cliente existente o cancele el alta.");
        }

        // Generar identificador único (RF-01)
        String idUnico = generarIdUnico();
        cliente.setIdUnico(idUnico);
        cliente.setEstado(Cliente.EstadoCliente.ACTIVO);

        // NFR-01: auditoría básica
        cliente.setUsuarioModificacion(usuario);
        cliente.setFechaModificacion(LocalDateTime.now());

        Cliente guardado = clienteRepository.save(cliente);
        return new AltaResultado(true, guardado, "Cliente dado de alta correctamente");
    }

    public Optional<Cliente> buscarPorId(Long id) {
        return clienteRepository.findById(id);
    }

    public Optional<Cliente> buscarPorIdUnico(String idUnico) {
        return clienteRepository.findByIdUnico(idUnico);
    }

    public List<Cliente> buscarTodos() {
        return clienteRepository.findAll();
    }

    /**
     * Búsqueda de fichas por criterios (RF-02: consulta por nombre o NIF).
     *
     * <ul>
     *   <li>Sin criterios: devuelve todas las fichas.</li>
     *   <li>{@code nif}: coincidencia exacta tras normalizar (trim + mayúsculas).</li>
     *   <li>{@code nombre}: coincidencia parcial sin distinción de mayúsculas sobre el campo nombre.</li>
     *   <li>Ambos: se aplica el NIF y el resultado se filtra además por nombre.</li>
     * </ul>
     */
    @Transactional(readOnly = true)
    public List<Cliente> buscarPorCriterios(String nombre, String nif) {
        String nifNormalizado = (nif == null || nif.isBlank()) ? null : normalizarNif(nif);
        String nombreBuscado = (nombre == null || nombre.isBlank()) ? null : nombre.trim();

        if (nifNormalizado != null) {
            return clienteRepository.findByNif(nifNormalizado)
                    .stream()
                    .filter(cliente -> nombreBuscado == null
                            || (cliente.getNombre() != null
                            && cliente.getNombre().toLowerCase(Locale.ROOT)
                            .contains(nombreBuscado.toLowerCase(Locale.ROOT))))
                    .toList();
        }

        if (nombreBuscado != null) {
            return clienteRepository.findByNombreContainingIgnoreCase(nombreBuscado);
        }

        return clienteRepository.findAll();
    }

    private String generarIdUnico() {
        // Formato: CLI-YYYYMMDD-NNNN (secuencial simple para el slice).
        // Se verifica la unicidad porque count()+1 puede colisionar si hay
        // altas simultáneas o huecos por bajas.
        String fecha = LocalDate.now().toString().replace("-", "");
        long secuencia = clienteRepository.count() + 1;
        String candidato;
        do {
            candidato = String.format(Locale.ROOT, "CLI-%s-%04d", fecha, secuencia++);
        } while (clienteRepository.existsByIdUnico(candidato));
        return candidato;
    }

    private static String normalizarNif(String nif) {
        return nif == null ? null : nif.trim().toUpperCase(Locale.ROOT);
    }

    /**
     * Resultado del alta: indica si se creó o si hay un duplicado detectado.
     */
    public record AltaResultado(boolean creado, Cliente cliente, String mensaje) {}
}
