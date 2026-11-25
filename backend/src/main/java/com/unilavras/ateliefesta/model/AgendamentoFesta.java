package com.unilavras.ateliefesta.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "agendamentos")
public class AgendamentoFesta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String tituloEvento;

    @Column(nullable = false)
    private LocalDate dataFesta;

    @Column(nullable = false)
    private LocalTime horarioFesta;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private ModalidadeFesta modalidade;

    @Column(nullable = false, length = 120)
    private String tema;

    @Column(nullable = false, length = 120)
    private String nomeAniversariante;

    private Integer idadeAniversariante;

    @Column(length = 1000)
    private String itensPersonalizados;

    @Column(length = 1000)
    private String observacoesArte;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal valorTotal;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal valorSinal = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private StatusAgendamento status = StatusAgendamento.AGENDADO;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    public Long getId() { return id; }
    public String getTituloEvento() { return tituloEvento; }
    public void setTituloEvento(String tituloEvento) { this.tituloEvento = tituloEvento; }
    public LocalDate getDataFesta() { return dataFesta; }
    public void setDataFesta(LocalDate dataFesta) { this.dataFesta = dataFesta; }
    public LocalTime getHorarioFesta() { return horarioFesta; }
    public void setHorarioFesta(LocalTime horarioFesta) { this.horarioFesta = horarioFesta; }
    public ModalidadeFesta getModalidade() { return modalidade; }
    public void setModalidade(ModalidadeFesta modalidade) { this.modalidade = modalidade; }
    public String getTema() { return tema; }
    public void setTema(String tema) { this.tema = tema; }
    public String getNomeAniversariante() { return nomeAniversariante; }
    public void setNomeAniversariante(String nomeAniversariante) { this.nomeAniversariante = nomeAniversariante; }
    public Integer getIdadeAniversariante() { return idadeAniversariante; }
    public void setIdadeAniversariante(Integer idadeAniversariante) { this.idadeAniversariante = idadeAniversariante; }
    public String getItensPersonalizados() { return itensPersonalizados; }
    public void setItensPersonalizados(String itensPersonalizados) { this.itensPersonalizados = itensPersonalizados; }
    public String getObservacoesArte() { return observacoesArte; }
    public void setObservacoesArte(String observacoesArte) { this.observacoesArte = observacoesArte; }
    public BigDecimal getValorTotal() { return valorTotal; }
    public void setValorTotal(BigDecimal valorTotal) { this.valorTotal = valorTotal; }
    public BigDecimal getValorSinal() { return valorSinal; }
    public void setValorSinal(BigDecimal valorSinal) { this.valorSinal = valorSinal; }
    public StatusAgendamento getStatus() { return status; }
    public void setStatus(StatusAgendamento status) { this.status = status; }
    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }
}
