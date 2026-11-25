package com.unilavras.ateliefesta.controller;

import com.unilavras.ateliefesta.config.OpenApiConfig;
import com.unilavras.ateliefesta.dto.ClienteDtos.ClienteRequest;
import com.unilavras.ateliefesta.dto.ClienteDtos.ClienteResponse;
import com.unilavras.ateliefesta.service.ClienteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clientes")
@Tag(name = "Clientes", description = "CRUD de clientes (requer JWT)")
@SecurityRequirement(name = OpenApiConfig.BEARER)
public class ClienteController {

    private final ClienteService service;

    public ClienteController(ClienteService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lista todas as clientes (ordem alfabética)")
    public List<ClienteResponse> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Busca cliente por ID")
    @ApiResponse(responseCode = "404", description = "Cliente não encontrada")
    public ClienteResponse buscar(@PathVariable Long id) {
        return service.buscar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastra uma nova cliente")
    @ApiResponse(responseCode = "400", description = "Dados inválidos")
    public ClienteResponse criar(@Valid @RequestBody ClienteRequest req) {
        return service.criar(req);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualiza uma cliente")
    @ApiResponse(responseCode = "400", description = "Dados inválidos")
    @ApiResponse(responseCode = "404", description = "Cliente não encontrada")
    public ClienteResponse atualizar(@PathVariable Long id, @Valid @RequestBody ClienteRequest req) {
        return service.atualizar(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Remove uma cliente sem agendamentos")
    @ApiResponse(responseCode = "404", description = "Cliente não encontrada")
    @ApiResponse(responseCode = "409", description = "Cliente possui agendamentos")
    public void excluir(@PathVariable Long id) {
        service.excluir(id);
    }
}
