package com.unilavras.ateliefesta.controller;

import com.unilavras.ateliefesta.config.OpenApiConfig;
import com.unilavras.ateliefesta.dto.AgendamentoDtos.AgendamentoRequest;
import com.unilavras.ateliefesta.dto.AgendamentoDtos.AgendamentoResponse;
import com.unilavras.ateliefesta.dto.AgendamentoDtos.StatusRequest;
import com.unilavras.ateliefesta.model.StatusAgendamento;
import com.unilavras.ateliefesta.service.AgendamentoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/agendamentos")
@Tag(name = "Agendamentos", description = "Agenda de festas e encomendas personalizadas (requer JWT)")
@SecurityRequirement(name = OpenApiConfig.BEARER)
public class AgendamentoController {

    private final AgendamentoService service;

    public AgendamentoController(AgendamentoService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lista agendamentos ordenados por data e horário, com filtros opcionais")
    @ApiResponse(responseCode = "400", description = "Filtro inválido (status, data ou período)")
    public List<AgendamentoResponse> listar(
            @Parameter(description = "Filtra por status") @RequestParam(required = false) StatusAgendamento status,
            @Parameter(description = "Data inicial (yyyy-MM-dd)") @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @Parameter(description = "Data final (yyyy-MM-dd)") @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim,
            @Parameter(description = "Busca em tema, aniversariante e título") @RequestParam(required = false) String busca) {
        return service.listar(status, dataInicio, dataFim, busca);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Detalhes do agendamento com dados da cliente")
    @ApiResponse(responseCode = "404", description = "Agendamento não encontrado")
    public AgendamentoResponse buscar(@PathVariable Long id) {
        return service.buscar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cria agendamento vinculado a uma cliente (clienteId)")
    @ApiResponse(responseCode = "400", description = "Dados inválidos (ex.: sinal maior que o total)")
    @ApiResponse(responseCode = "404", description = "Cliente não encontrada")
    public AgendamentoResponse criar(@Valid @RequestBody AgendamentoRequest req) {
        return service.criar(req);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualiza todos os dados do agendamento")
    @ApiResponse(responseCode = "400", description = "Dados inválidos")
    @ApiResponse(responseCode = "404", description = "Agendamento ou cliente não encontrado")
    public AgendamentoResponse atualizar(@PathVariable Long id, @Valid @RequestBody AgendamentoRequest req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Altera somente o status (avançar etapa no painel)")
    @ApiResponse(responseCode = "400", description = "Status inválido")
    @ApiResponse(responseCode = "404", description = "Agendamento não encontrado")
    public AgendamentoResponse atualizarStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest req) {
        return service.atualizarStatus(id, req.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Exclui o agendamento")
    @ApiResponse(responseCode = "404", description = "Agendamento não encontrado")
    public void excluir(@PathVariable Long id) {
        service.excluir(id);
    }
}
