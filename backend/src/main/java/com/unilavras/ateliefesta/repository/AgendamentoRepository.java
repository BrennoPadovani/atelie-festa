package com.unilavras.ateliefesta.repository;

import com.unilavras.ateliefesta.model.AgendamentoFesta;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

public interface AgendamentoRepository extends JpaRepository<AgendamentoFesta, Long>,
        JpaSpecificationExecutor<AgendamentoFesta> {

    long countByClienteId(Long clienteId);

    /** Carrega o cliente junto (evita N+1 na listagem). */
    @Override
    @EntityGraph(attributePaths = "cliente")
    List<AgendamentoFesta> findAll(Specification<AgendamentoFesta> spec, Sort sort);

    @EntityGraph(attributePaths = "cliente")
    Optional<AgendamentoFesta> findWithClienteById(Long id);
}
