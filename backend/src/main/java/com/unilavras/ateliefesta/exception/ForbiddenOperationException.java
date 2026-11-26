package com.unilavras.ateliefesta.exception;

/** Operação proibida por configuração (ex.: cadastro público desativado). Vira 403. */
public class ForbiddenOperationException extends RuntimeException {
    public ForbiddenOperationException(String message) {
        super(message);
    }
}
