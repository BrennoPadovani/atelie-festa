package com.unilavras.ateliefesta.exception;

import java.util.Map;

/** Regra de negócio violada (400). Pode apontar o campo para o frontend. */
public class BusinessValidationException extends RuntimeException {
    private final transient Map<String, String> fieldErrors;

    public BusinessValidationException(String message) {
        super(message);
        this.fieldErrors = Map.of();
    }

    public BusinessValidationException(String field, String message) {
        super(message);
        this.fieldErrors = Map.of(field, message);
    }

    public Map<String, String> getFieldErrors() {
        return fieldErrors;
    }
}
