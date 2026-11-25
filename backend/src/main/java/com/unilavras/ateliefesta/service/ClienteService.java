package com.unilavras.ateliefesta.service;

import com.unilavras.ateliefesta.dto.ClienteDtos.ClienteRequest;
import com.unilavras.ateliefesta.dto.ClienteDtos.ClienteResponse;
import com.unilavras.ateliefesta.exception.ConflictException;
import com.unilavras.ateliefesta.exception.ResourceNotFoundException;
import com.unilavras.ateliefesta.model.Cliente;
import com.unilavras.ateliefesta.repository.AgendamentoRepository;
import com.unilavras.ateliefesta.repository.ClienteRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ClienteService {

    private final ClienteRepository clientes;
    private final AgendamentoRepository agendamentos;

    public ClienteService(ClienteRepository clientes, AgendamentoRepository agendamentos) {
        this.clientes = clientes;
        this.agendamentos = agendamentos;
    }

    @Transactional(readOnly = true)
    public List<ClienteResponse> listar() {
        return clientes.findAll(Sort.by("nome").ascending()).stream().map(ClienteResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public ClienteResponse buscar(Long id) {
        return ClienteResponse.de(obter(id));
    }

    @Transactional
    public ClienteResponse criar(ClienteRequest req) {
        Cliente c = new Cliente(req.nome().trim(), req.telefone().trim(), vazioParaNulo(req.email()),
                vazioParaNulo(req.observacoes()));
        return ClienteResponse.de(clientes.save(c));
    }

    @Transactional
    public ClienteResponse atualizar(Long id, ClienteRequest req) {
        Cliente c = obter(id);
        c.setNome(req.nome().trim());
        c.setTelefone(req.telefone().trim());
        c.setEmail(vazioParaNulo(req.email()));
        c.setObservacoes(vazioParaNulo(req.observacoes()));
        return ClienteResponse.de(c);
    }

    @Transactional
    public void excluir(Long id) {
        Cliente c = obter(id);
        long total = agendamentos.countByClienteId(id);
        if (total > 0) {
            throw new ConflictException("Cliente possui " + total + " agendamento(s). Exclua-os antes de remover a cliente.");
        }
        clientes.delete(c);
    }

    Cliente obter(Long id) {
        return clientes.findById(id).orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrada: " + id));
    }

    private static String vazioParaNulo(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
