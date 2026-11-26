package com.unilavras.ateliefesta.controller;

import com.unilavras.ateliefesta.dto.AuthDtos.AuthConfigResponse;
import com.unilavras.ateliefesta.dto.AuthDtos.AuthResponse;
import com.unilavras.ateliefesta.dto.AuthDtos.LoginRequest;
import com.unilavras.ateliefesta.dto.AuthDtos.RegisterRequest;
import com.unilavras.ateliefesta.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@Tag(name = "Autenticação", description = "Cadastro e login (endpoints públicos que geram o token JWT)")
public class AuthController {

    private final AuthService service;

    public AuthController(AuthService service) {
        this.service = service;
    }

    @GetMapping("/config")
    @Operation(summary = "Informa se o cadastro público de usuários está aberto")
    public AuthConfigResponse config() {
        return new AuthConfigResponse(service.isCadastroAberto());
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastra um usuário e retorna o token JWT")
    @ApiResponse(responseCode = "400", description = "Dados inválidos")
    @ApiResponse(responseCode = "403", description = "Cadastro público desativado")
    @ApiResponse(responseCode = "409", description = "E-mail já cadastrado")
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return service.registrar(req);
    }

    @PostMapping("/login")
    @Operation(summary = "Autentica e retorna o token JWT")
    @ApiResponse(responseCode = "401", description = "Credenciais inválidas")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return service.login(req);
    }
}
