package com.unilavras.ateliefesta.dto;

import com.unilavras.ateliefesta.dto.ClienteDtos.ClienteResponse;
import com.unilavras.ateliefesta.model.AgendamentoFesta;
import com.unilavras.ateliefesta.model.ModalidadeFesta;
import com.unilavras.ateliefesta.model.StatusAgendamento;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public final class AgendamentoDtos {

    private AgendamentoDtos() {
    }

    public record AgendamentoRequest(
            @NotNull(message = Msg.OBRIGATORIO) Long clienteId,
            @NotBlank(message = Msg.OBRIGATORIO) @Size(max = 150, message = "Máximo de 150 caracteres") String tituloEvento,
            @NotNull(message = Msg.OBRIGATORIO) LocalDate dataFesta,
            @NotNull(message = Msg.OBRIGATORIO) LocalTime horarioFesta,
            @NotNull(message = Msg.OBRIGATORIO) ModalidadeFesta modalidade,
            @NotBlank(message = Msg.OBRIGATORIO) @Size(max = 120, message = "Máximo de 120 caracteres") String tema,
            @NotBlank(message = Msg.OBRIGATORIO) @Size(max = 120, message = "Máximo de 120 caracteres") String nomeAniversariante,
            @Min(value = 0, message = "Idade inválida") @Max(value = 120, message = "Idade inválida") Integer idadeAniversariante,
            @Size(max = 1000, message = "Máximo de 1000 caracteres") String itensPersonalizados,
            @Size(max = 1000, message = "Máximo de 1000 caracteres") String observacoesArte,
            @NotNull(message = Msg.OBRIGATORIO) @DecimalMin(value = "0.00", message = "Valor não pode ser negativo")
            @Digits(integer = 8, fraction = 2, message = "Valor inválido") BigDecimal valorTotal,
            @DecimalMin(value = "0.00", message = "Valor não pode ser negativo")
            @Digits(integer = 8, fraction = 2, message = "Valor inválido") BigDecimal valorSinal,
            StatusAgendamento status) {
    }

    public record StatusRequest(@NotNull(message = Msg.OBRIGATORIO) StatusAgendamento status) {
    }

    public record AgendamentoResponse(
            Long id, String tituloEvento, LocalDate dataFesta, LocalTime horarioFesta, ModalidadeFesta modalidade,
            String tema, String nomeAniversariante, Integer idadeAniversariante, String itensPersonalizados,
            String observacoesArte, BigDecimal valorTotal, BigDecimal valorSinal, BigDecimal saldo,
            StatusAgendamento status, ClienteResponse cliente) {

        public static AgendamentoResponse de(AgendamentoFesta a) {
            return new AgendamentoResponse(a.getId(), a.getTituloEvento(), a.getDataFesta(), a.getHorarioFesta(),
                    a.getModalidade(), a.getTema(), a.getNomeAniversariante(), a.getIdadeAniversariante(),
                    a.getItensPersonalizados(), a.getObservacoesArte(), a.getValorTotal(), a.getValorSinal(),
                    a.getValorTotal().subtract(a.getValorSinal()), a.getStatus(), ClienteResponse.de(a.getCliente()));
        }
    }
}
