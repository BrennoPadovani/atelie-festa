package com.unilavras.ateliefesta.config;

import com.unilavras.ateliefesta.model.*;
import com.unilavras.ateliefesta.repository.AgendamentoRepository;
import com.unilavras.ateliefesta.repository.ClienteRepository;
import com.unilavras.ateliefesta.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Dados de demonstração. Idempotente: só roda se não houver nenhum usuário.
 * Ativado por {@code app.seed.enabled=true} (dev por padrão; no deploy via SEED_ENABLED).
 * As datas são relativas a hoje para a agenda nunca ficar toda no passado.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UsuarioRepository usuarios;
    private final ClienteRepository clientes;
    private final AgendamentoRepository agendamentos;
    private final PasswordEncoder encoder;

    public DataSeeder(UsuarioRepository usuarios, ClienteRepository clientes, AgendamentoRepository agendamentos,
                      PasswordEncoder encoder) {
        this.usuarios = usuarios;
        this.clientes = clientes;
        this.agendamentos = agendamentos;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (usuarios.count() > 0) {
            log.info("Seed ignorado: já existem usuários.");
            return;
        }
        usuarios.save(new Usuario("Brenno Lucas", "brenno@ateliefesta.com", encoder.encode("123456")));

        Cliente maria = clientes.save(new Cliente("Maria Clara Souza", "(35) 99999-0001", "maria@exemplo.com",
                "Prefere contato por WhatsApp à tarde."));
        Cliente joana = clientes.save(new Cliente("Joana Ribeiro", "(35) 99999-0002", null, null));
        Cliente paulo = clientes.save(new Cliente("Paulo Henrique Lima", "(35) 99999-0003", "paulo@exemplo.com",
                "Cliente recorrente."));

        LocalDate hoje = LocalDate.now();
        agendar(maria, "Aniversário 5 anos Sofia", hoje.plusDays(3), LocalTime.of(15, 0), ModalidadeFesta.KIT_FESTA_MONTADA,
                "Safari Baby", "Sofia", 5, "1 Topo de Bolo, 20 Caixas Milk, 15 Adesivos", "Tons de verde e bege",
                "450.00", "150.00", StatusAgendamento.EM_PRODUCAO);
        agendar(joana, "Chá de bebê do Miguel", hoje.plusDays(7), LocalTime.of(10, 30), ModalidadeFesta.PERSONALIZADOS_ENCOMENDA,
                "Jardim Encantado", "Miguel", null, "30 Tubetes, 30 Lembrancinhas", "Aguardando aprovação da arte final",
                "320.00", "100.00", StatusAgendamento.AGUARDANDO_APROVACAO_ARTE);
        agendar(paulo, "Aniversário 8 anos Lucas", hoje.plusDays(1), LocalTime.of(9, 0), ModalidadeFesta.RETIRADA_LOJA,
                "Super-heróis", "Lucas", 8, "Kit festa completo", null,
                "280.00", "280.00", StatusAgendamento.PRONTO);
        agendar(maria, "Aniversário 2 anos Helena", hoje.plusDays(14), LocalTime.of(16, 0), ModalidadeFesta.ENTREGA,
                "Fundo do Mar", "Helena", 2, "1 Painel, 1 Topo de Bolo", "Azul turquesa e coral",
                "380.00", "0.00", StatusAgendamento.AGENDADO);
        log.info("Seed criado: usuário brenno@ateliefesta.com / 123456, 3 clientes, 4 agendamentos.");
    }

    private void agendar(Cliente c, String titulo, LocalDate data, LocalTime hora, ModalidadeFesta mod, String tema,
                         String nome, Integer idade, String itens, String arte, String total, String sinal,
                         StatusAgendamento status) {
        AgendamentoFesta a = new AgendamentoFesta();
        a.setCliente(c);
        a.setTituloEvento(titulo);
        a.setDataFesta(data);
        a.setHorarioFesta(hora);
        a.setModalidade(mod);
        a.setTema(tema);
        a.setNomeAniversariante(nome);
        a.setIdadeAniversariante(idade);
        a.setItensPersonalizados(itens);
        a.setObservacoesArte(arte);
        a.setValorTotal(new BigDecimal(total));
        a.setValorSinal(new BigDecimal(sinal));
        a.setStatus(status);
        agendamentos.save(a);
    }
}
