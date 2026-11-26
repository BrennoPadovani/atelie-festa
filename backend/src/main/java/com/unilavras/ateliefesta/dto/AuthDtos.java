package com.unilavras.ateliefesta.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {

    private AuthDtos() {
    }

    /** Sem campo "role": todo cadastro público é ROLE_USER (evita escalonamento de privilégio). */
    public record RegisterRequest(
            @NotBlank(message = Msg.OBRIGATORIO) @Size(max = 120, message = "Máximo de 120 caracteres") String nome,
            @NotBlank(message = Msg.OBRIGATORIO) @Email(message = Msg.EMAIL) @Size(max = 160, message = "Máximo de 160 caracteres") String email,
            @NotBlank(message = Msg.OBRIGATORIO) @Size(min = 6, max = 72, message = "A senha deve ter entre 6 e 72 caracteres") String senha) {
    }

    public record LoginRequest(
            @NotBlank(message = Msg.OBRIGATORIO) String email,
            @NotBlank(message = Msg.OBRIGATORIO) String senha) {
    }

    /** Configuração pública: o frontend esconde "Cadastre-se" quando o cadastro está desativado. */
    public record AuthConfigResponse(boolean cadastroAberto) {
    }

    public record AuthResponse(String token, String nome, String email) {
    }
}
