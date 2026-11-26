package com.unilavras.ateliefesta.config;

import com.unilavras.ateliefesta.model.Usuario;
import com.unilavras.ateliefesta.repository.UsuarioRepository;
import com.unilavras.ateliefesta.service.AuthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Cria a conta da dona do ateliê a partir de variáveis de ambiente (OWNER_EMAIL, OWNER_NOME, OWNER_SENHA),
 * para uso real com o cadastro público desligado (REGISTRATION_ENABLED=false) e sem dados de demonstração.
 * Idempotente: não altera a conta se o e-mail já existir. Roda antes do DataSeeder.
 */
@Component
@Order(0)
@ConditionalOnExpression("!'${app.owner.email:}'.isEmpty()")
public class OwnerBootstrap implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(OwnerBootstrap.class);

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final String email;
    private final String nome;
    private final String senha;

    public OwnerBootstrap(UsuarioRepository usuarios, PasswordEncoder encoder,
                          @Value("${app.owner.email}") String email,
                          @Value("${app.owner.nome:Administradora}") String nome,
                          @Value("${app.owner.senha:}") String senha) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.email = AuthService.normalizar(email);
        this.nome = nome;
        this.senha = senha;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (senha.length() < 6) {
            throw new IllegalStateException("OWNER_SENHA é obrigatória e deve ter ao menos 6 caracteres.");
        }
        if (usuarios.existsByEmail(email)) {
            log.info("Conta da responsável já existe ({}); nada a fazer.", email);
            return;
        }
        usuarios.save(new Usuario(nome.trim(), email, encoder.encode(senha)));
        log.info("Conta da responsável criada: {}", email);
    }
}
