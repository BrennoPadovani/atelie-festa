package com.unilavras.ateliefesta.dto;

import com.unilavras.ateliefesta.model.Cliente;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class ClienteDtos {

    private ClienteDtos() {
    }

    public record ClienteRequest(
            @NotBlank(message = Msg.OBRIGATORIO) @Size(max = 120, message = "Máximo de 120 caracteres") String nome,
            @NotBlank(message = Msg.OBRIGATORIO) @Size(max = 30, message = "Máximo de 30 caracteres") String telefone,
            @Email(message = Msg.EMAIL) @Size(max = 160, message = "Máximo de 160 caracteres") String email,
            @Size(max = 1000, message = "Máximo de 1000 caracteres") String observacoes) {
    }

    public record ClienteResponse(Long id, String nome, String telefone, String email, String observacoes) {
        public static ClienteResponse de(Cliente c) {
            return new ClienteResponse(c.getId(), c.getNome(), c.getTelefone(), c.getEmail(), c.getObservacoes());
        }
    }
}
