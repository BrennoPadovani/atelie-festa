package com.unilavras.ateliefesta.repository;

import com.unilavras.ateliefesta.model.AgendamentoFesta;
import com.unilavras.ateliefesta.model.StatusAgendamento;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;
import java.util.Locale;

/** Filtros opcionais da agenda; parâmetros nulos são ignorados. */
public final class AgendamentoSpecs {

    private AgendamentoSpecs() {
    }

    public static Specification<AgendamentoFesta> comFiltros(StatusAgendamento status, LocalDate inicio,
                                                              LocalDate fim, String busca) {
        return (root, query, cb) -> {
            var predicado = cb.conjunction();
            if (status != null) {
                predicado = cb.and(predicado, cb.equal(root.get("status"), status));
            }
            if (inicio != null) {
                predicado = cb.and(predicado, cb.greaterThanOrEqualTo(root.<LocalDate>get("dataFesta"), inicio));
            }
            if (fim != null) {
                predicado = cb.and(predicado, cb.lessThanOrEqualTo(root.<LocalDate>get("dataFesta"), fim));
            }
            if (busca != null && !busca.isBlank()) {
                String like = "%" + busca.trim().toLowerCase(Locale.ROOT) + "%";
                predicado = cb.and(predicado, cb.or(
                        cb.like(cb.lower(root.<String>get("tema")), like),
                        cb.like(cb.lower(root.<String>get("nomeAniversariante")), like),
                        cb.like(cb.lower(root.<String>get("tituloEvento")), like)));
            }
            return predicado;
        };
    }
}
