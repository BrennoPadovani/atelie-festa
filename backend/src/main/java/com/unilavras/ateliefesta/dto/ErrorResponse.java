package com.unilavras.ateliefesta.dto;

import java.time.OffsetDateTime;
import java.util.Map;

/** Corpo padrão de erro da API. */
public record ErrorResponse(OffsetDateTime timestamp, int status, String error, String message,
                            Map<String, String> fieldErrors) {
}
