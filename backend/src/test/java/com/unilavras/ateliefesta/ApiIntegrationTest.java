package com.unilavras.ateliefesta;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Testes de integração (perfil dev: H2 + seed). Cada teste cria seus próprios dados com sufixos únicos. */
@SpringBootTest
@AutoConfigureMockMvc
class ApiIntegrationTest {

    @Autowired
    MockMvc mvc;

    String token;

    @BeforeEach
    void login() throws Exception {
        token = loginComo("brenno@ateliefesta.com", "123456");
    }

    // (a) rota protegida sem token = 401 em JSON
    @Test
    void rotaProtegidaSemTokenRetorna401Json() throws Exception {
        mvc.perform(get("/api/agendamentos"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void tokenInvalidoRetorna401() throws Exception {
        mvc.perform(get("/api/clientes").header("Authorization", "Bearer lixo.lixo.lixo"))
                .andExpect(status().isUnauthorized());
    }

    // (b) login válido retorna token; inválido retorna 401
    @Test
    void loginValidoRetornaTokenEAcessaRotaProtegida() throws Exception {
        assertThat(token).isNotBlank();
        mvc.perform(get("/api/agendamentos").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void loginComSenhaErradaRetorna401() throws Exception {
        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"brenno@ateliefesta.com\",\"senha\":\"errada\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Credenciais inválidas."));
    }

    @Test
    void registroCriaUsuarioIgnoraRoleEBloqueiaEmailDuplicado() throws Exception {
        String email = "teste-" + UUID.randomUUID() + "@exemplo.com";
        String body = "{\"nome\":\"Teste\",\"email\":\"" + email.toUpperCase() + "\",\"senha\":\"abc123\",\"role\":\"ROLE_ADMIN\"}";
        mvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.email").value(email));
        mvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isConflict());
    }

    @Test
    void registroComSenhaCurtaRetorna400ComFieldErrors() throws Exception {
        mvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"A\",\"email\":\"a@b.com\",\"senha\":\"123\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.senha").isNotEmpty());
    }

    // (c) criar agendamento válido (201) e inválido (sinal > total = 400)
    @Test
    void criaAgendamentoValidoEComSinalMaiorQueTotalRetorna400() throws Exception {
        long clienteId = criarCliente("Cliente " + UUID.randomUUID());

        mvc.perform(post("/api/agendamentos").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(agendamentoJson(clienteId, "300.00", "100.00")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.saldo").value(200.0))
                .andExpect(jsonPath("$.status").value("AGENDADO"))
                .andExpect(jsonPath("$.cliente.id").value(clienteId));

        mvc.perform(post("/api/agendamentos").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(agendamentoJson(clienteId, "100.00", "300.00")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.valorSinal").isNotEmpty());
    }

    @Test
    void agendamentoComCamposObrigatoriosVaziosRetorna400PorCampo() throws Exception {
        mvc.perform(post("/api/agendamentos").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.tema").isNotEmpty())
                .andExpect(jsonPath("$.fieldErrors.clienteId").isNotEmpty());
    }

    @Test
    void agendamentoComClienteInexistenteRetorna404() throws Exception {
        mvc.perform(post("/api/agendamentos").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(agendamentoJson(999999, "100.00", "0.00")))
                .andExpect(status().isNotFound());
    }

    // (d) excluir cliente com festa = 409 (e nada é apagado)
    @Test
    void excluirClienteComAgendamentoRetorna409() throws Exception {
        long clienteId = criarCliente("Cliente " + UUID.randomUUID());
        long agId = criarAgendamento(clienteId);

        mvc.perform(delete("/api/clientes/" + clienteId).header("Authorization", "Bearer " + token))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("agendamento")));
        mvc.perform(get("/api/agendamentos/" + agId).header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mvc.perform(delete("/api/agendamentos/" + agId).header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        mvc.perform(delete("/api/clientes/" + clienteId).header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    // (e) ordenação por data e horário
    @Test
    void listagemVemOrdenadaPorDataEHorario() throws Exception {
        long clienteId = criarCliente("Cliente " + UUID.randomUUID());
        criarAgendamentoEm(clienteId, LocalDate.now().plusDays(60), "18:00");
        criarAgendamentoEm(clienteId, LocalDate.now().plusDays(60), "08:00");
        criarAgendamentoEm(clienteId, LocalDate.now().plusDays(2), "12:00");

        String json = mvc.perform(get("/api/agendamentos").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        List<String> datas = JsonPath.read(json, "$[*].dataFesta");
        List<String> horas = JsonPath.read(json, "$[*].horarioFesta");
        for (int i = 1; i < datas.size(); i++) {
            String anterior = datas.get(i - 1) + "T" + horas.get(i - 1);
            String atual = datas.get(i) + "T" + horas.get(i);
            assertThat(anterior.compareTo(atual)).as("ordem em %d", i).isLessThanOrEqualTo(0);
        }
    }

    @Test
    void filtroPorStatusEPeriodoEValidacoes() throws Exception {
        mvc.perform(get("/api/agendamentos?status=PRONTO").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].status", org.hamcrest.Matchers.everyItem(org.hamcrest.Matchers.is("PRONTO"))));
        mvc.perform(get("/api/agendamentos?status=INEXISTENTE").header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/agendamentos?dataInicio=2030-02-01&dataFim=2030-01-01")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/agendamentos?dataInicio=ontem").header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
    }

    @Test
    void patchStatusAlteraEValidaEnum() throws Exception {
        long agId = criarAgendamento(criarCliente("Cliente " + UUID.randomUUID()));
        mvc.perform(patch("/api/agendamentos/" + agId + "/status").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"EM_PRODUCAO\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EM_PRODUCAO"));
        mvc.perform(patch("/api/agendamentos/" + agId + "/status").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"VOANDO\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void healthEhPublicoESwaggerDocumentaOsEndpoints() throws Exception {
        mvc.perform(get("/actuator/health")).andExpect(status().isOk());
        mvc.perform(get("/v3/api-docs")).andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/agendamentos']").exists())
                .andExpect(jsonPath("$.paths['/auth/login']").exists())
                .andExpect(jsonPath("$.components.securitySchemes.bearerAuth").exists());
    }

    // ---------- helpers ----------

    private String loginComo(String email, String senha) throws Exception {
        MvcResult r = mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"senha\":\"" + senha + "\"}"))
                .andExpect(status().isOk()).andReturn();
        return JsonPath.read(r.getResponse().getContentAsString(), "$.token");
    }

    private long criarCliente(String nome) throws Exception {
        MvcResult r = mvc.perform(post("/api/clientes").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"" + nome + "\",\"telefone\":\"(35) 99999-0000\"}"))
                .andExpect(status().isCreated()).andReturn();
        return ((Number) JsonPath.read(r.getResponse().getContentAsString(), "$.id")).longValue();
    }

    private long criarAgendamento(long clienteId) throws Exception {
        return criarAgendamentoEm(clienteId, LocalDate.now().plusDays(30), "14:00");
    }

    private long criarAgendamentoEm(long clienteId, LocalDate data, String hora) throws Exception {
        String json = agendamentoJson(clienteId, "200.00", "50.00").replace("2030-01-15", data.toString())
                .replace("15:00", hora);
        MvcResult r = mvc.perform(post("/api/agendamentos").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isCreated()).andReturn();
        return ((Number) JsonPath.read(r.getResponse().getContentAsString(), "$.id")).longValue();
    }

    private static String agendamentoJson(long clienteId, String total, String sinal) {
        return """
                {"clienteId":%d,"tituloEvento":"Festa teste","dataFesta":"2030-01-15","horarioFesta":"15:00",
                 "modalidade":"KIT_FESTA_MONTADA","tema":"Safari","nomeAniversariante":"Sofia","idadeAniversariante":5,
                 "itensPersonalizados":"1 topo","observacoesArte":"verde","valorTotal":%s,"valorSinal":%s}
                """.formatted(clienteId, total, sinal);
    }
}
