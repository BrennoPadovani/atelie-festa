package com.unilavras.ateliefesta.model;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "clientes")
public class Cliente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String nome;

    /** WhatsApp para contato. */
    @Column(nullable = false, length = 30)
    private String telefone;

    @Column(length = 160)
    private String email;

    @Column(length = 1000)
    private String observacoes;

    /**
     * Sem cascade de remoção de propósito: excluir uma cliente que possui festas
     * é bloqueado pelo serviço (409), evitando perda acidental de agendamentos.
     */
    @OneToMany(mappedBy = "cliente")
    private List<AgendamentoFesta> agendamentos = new ArrayList<>();

    protected Cliente() {
    }

    public Cliente(String nome, String telefone, String email, String observacoes) {
        this.nome = nome;
        this.telefone = telefone;
        this.email = email;
        this.observacoes = observacoes;
    }

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getObservacoes() { return observacoes; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }
    public List<AgendamentoFesta> getAgendamentos() { return agendamentos; }
}
