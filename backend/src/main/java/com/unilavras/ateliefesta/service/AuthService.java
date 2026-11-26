package com.unilavras.ateliefesta.service;

import com.unilavras.ateliefesta.dto.AuthDtos.AuthResponse;
import com.unilavras.ateliefesta.dto.AuthDtos.LoginRequest;
import com.unilavras.ateliefesta.dto.AuthDtos.RegisterRequest;
import com.unilavras.ateliefesta.exception.ConflictException;
import com.unilavras.ateliefesta.exception.ForbiddenOperationException;
import org.springframework.beans.factory.annotation.Value;
import com.unilavras.ateliefesta.model.Usuario;
import com.unilavras.ateliefesta.repository.UsuarioRepository;
import com.unilavras.ateliefesta.security.JwtService;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    private final boolean cadastroAberto;

    public AuthService(UsuarioRepository usuarios, PasswordEncoder encoder, JwtService jwt,
                       @Value("${app.registration.enabled:true}") boolean cadastroAberto) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.jwt = jwt;
        this.cadastroAberto = cadastroAberto;
    }

    public boolean isCadastroAberto() {
        return cadastroAberto;
    }

    @Transactional
    public AuthResponse registrar(RegisterRequest req) {
        if (!cadastroAberto) {
            throw new ForbiddenOperationException("O cadastro de novos usuários está desativado.");
        }
        String email = normalizar(req.email());
        if (usuarios.existsByEmail(email)) {
            throw new ConflictException("Já existe uma conta com este e-mail.");
        }
        // Papel sempre ROLE_USER no cadastro público.
        Usuario u = usuarios.save(new Usuario(req.nome().trim(), email, encoder.encode(req.senha())));
        return new AuthResponse(jwt.gerarToken(u), u.getNome(), u.getEmail());
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        Usuario u = usuarios.findByEmail(normalizar(req.email()))
                .filter(x -> encoder.matches(req.senha(), x.getSenha()))
                // mensagem genérica: não revela se o e-mail existe
                .orElseThrow(() -> new BadCredentialsException("Credenciais inválidas"));
        return new AuthResponse(jwt.gerarToken(u), u.getNome(), u.getEmail());
    }

    public static String normalizar(String email) {
        return email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }
}
