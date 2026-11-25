package com.unilavras.ateliefesta.repository;

import com.unilavras.ateliefesta.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {
}
