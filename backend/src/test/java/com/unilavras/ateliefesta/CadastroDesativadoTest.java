package com.unilavras.ateliefesta;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Modo "uso real": cadastro público desligado e conta da responsável criada por variáveis de ambiente.
 * Usa um H2 próprio para não interferir no contexto do ApiIntegrationTest. O seed fica ligado de propósito
 * para provar que a conta de demonstração NÃO é criada quando o OWNER_EMAIL está definido.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:cadastrofechado;DB_CLOSE_DELAY=-1",
        "app.registration.enabled=false",
        "app.owner.email=Dona@Exemplo.com",
        "app.owner.nome=Dona do Ateliê",
        "app.owner.senha=segredo123"
})
@AutoConfigureMockMvc
class CadastroDesativadoTest {

    @Autowired
    MockMvc mvc;

    @Test
    void configInformaCadastroFechado() throws Exception {
        mvc.perform(get("/auth/config"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cadastroAberto").value(false));
    }

    @Test
    void registroRetorna403() throws Exception {
        mvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Intruso\",\"email\":\"intruso@exemplo.com\",\"senha\":\"123456\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    void contaDaResponsavelFazLoginComEmailNormalizado() throws Exception {
        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"dona@exemplo.com\",\"senha\":\"segredo123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Dona do Ateliê"))
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void contaDeDemonstracaoNaoExiste() throws Exception {
        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"brenno@ateliefesta.com\",\"senha\":\"123456\"}"))
                .andExpect(status().isUnauthorized());
    }
}
