package com.softworld.mvp.repository;

import com.softworld.mvp.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

/**
 * Repositorio de clientes.
 * RF-01 / RF-04: búsquedas por NIF para detectar duplicados.
 */
@Repository
public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    Optional<Cliente> findByNif(String nif);

    Optional<Cliente> findByIdUnico(String idUnico);

    boolean existsByNif(String nif);

    boolean existsByIdUnico(String idUnico);

    boolean existsByNombreContainingIgnoreCase(String nombre);

    List<Cliente> findByNombreContainingIgnoreCase(String nombre);
}
