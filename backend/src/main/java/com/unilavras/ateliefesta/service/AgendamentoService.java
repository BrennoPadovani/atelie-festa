package com.unilavras.ateliefesta.service;

import com.unilavras.ateliefesta.dto.AgendamentoDtos.AgendamentoRequest;
import com.unilavras.ateliefesta.dto.AgendamentoDtos.AgendamentoResponse;
import com.unilavras.ateliefesta.exception.BusinessValidationException;
import com.unilavras.ateliefesta.exception.ResourceNotFoundException;
import com.unilavras.ateliefesta.model.AgendamentoFesta;
import com.unilavras.ateliefesta.model.StatusAgendamento;
import com.unilavras.ateliefesta.repository.AgendamentoRepository;
import com.unilavras.ateliefesta.repository.AgendamentoSpecs;
import com.unilavras.ateliefesta.repository.ClienteRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class AgendamentoService {

    /** Ordenação padrão da agenda: data e horário crescentes, feita no banco. */
    private static final Sort ORDEM_AGENDA = Sort.by("dataFesta").ascending().and(Sort.by("horarioFesta").ascending());

    private final AgendamentoRepository agendamentos;
    private final ClienteRepository clientes;

    public AgendamentoService(AgendamentoRepository agendamentos, ClienteRepository clientes) {
        this.agendamentos = agendamentos;
        this.clientes = clientes;
    }

    @Transactional(readOnly = true)
    public List<AgendamentoResponse> listar(StatusAgendamento status, LocalDate inicio, LocalDate fim, String busca) {
        if (inicio != null && fim != null && inicio.isAfter(fim)) {
            throw new BusinessValidationException("dataInicio", "A data inicial não pode ser posterior à data final.");
        }
        return agendamentos.findAll(AgendamentoSpecs.comFiltros(status, inicio, fim, busca), ORDEM_AGENDA)
                .stream().map(AgendamentoResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public AgendamentoResponse buscar(Long id) {
        return AgendamentoResponse.de(obter(id));
    }

    @Transactional
    public AgendamentoResponse criar(AgendamentoRequest req) {
        AgendamentoFesta a = new AgendamentoFesta();
        aplicar(a, req);
        return AgendamentoResponse.de(agendamentos.save(a));
    }

    @Transactional
    public AgendamentoResponse atualizar(Long id, AgendamentoRequest req) {
        AgendamentoFesta a = obter(id);
        aplicar(a, req);
        return AgendamentoResponse.de(a);
    }

    @Transactional
    public AgendamentoResponse atualizarStatus(Long id, StatusAgendamento status) {
        AgendamentoFesta a = obter(id);
        a.setStatus(status);
        return AgendamentoResponse.de(a);
    }

    @Transactional
    public void excluir(Long id) {
        agendamentos.delete(obter(id));
    }

    private AgendamentoFesta obter(Long id) {
        return agendamentos.findWithClienteById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Agendamento não encontrado: " + id));
    }

    private void aplicar(AgendamentoFesta a, AgendamentoRequest req) {
        BigDecimal sinal = req.valorSinal() == null ? BigDecimal.ZERO : req.valorSinal();
        if (sinal.compareTo(req.valorTotal()) > 0) {
            throw new BusinessValidationException("valorSinal", "O sinal não pode ser maior que o valor total.");
        }
        a.setCliente(clientes.findById(req.clienteId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrada: " + req.clienteId())));
        a.setTituloEvento(req.tituloEvento().trim());
        a.setDataFesta(req.dataFesta());
        a.setHorarioFesta(req.horarioFesta());
        a.setModalidade(req.modalidade());
        a.setTema(req.tema().trim());
        a.setNomeAniversariante(req.nomeAniversariante().trim());
        a.setIdadeAniversariante(req.idadeAniversariante());
        a.setItensPersonalizados(vazioParaNulo(req.itensPersonalizados()));
        a.setObservacoesArte(vazioParaNulo(req.observacoesArte()));
        a.setValorTotal(req.valorTotal());
        a.setValorSinal(sinal);
        // Status ausente: mantém o atual (ou AGENDADO em novos registros).
        if (req.status() != null) {
            a.setStatus(req.status());
        }
    }

    private static String vazioParaNulo(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
