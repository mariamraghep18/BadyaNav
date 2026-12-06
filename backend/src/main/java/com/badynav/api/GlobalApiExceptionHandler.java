package com.badynav.api;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class GlobalApiExceptionHandler {
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleBadRequest(IllegalArgumentException error) {
        return ResponseEntity.badRequest().body(
            NavigationService.map(
                "code", "VALIDATION_ERROR",
                "message", error.getMessage(),
                "status", 400
            )
        );
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleStatus(ResponseStatusException error) {
        int status = error.getStatusCode().value();
        String code = switch (status) {
            case 401 -> "UNAUTHORIZED";
            case 403 -> "FORBIDDEN";
            case 404 -> "NOT_FOUND";
            case 409 -> "CONFLICT";
            case 410 -> "EXPIRED_OR_REVOKED";
            case 429 -> "RATE_LIMITED";
            case 503 -> "SERVICE_UNAVAILABLE";
            default -> "API_ERROR";
        };
        return ResponseEntity.status(error.getStatusCode()).body(
            NavigationService.map(
                "code", code,
                "message", error.getReason() == null ? code : error.getReason(),
                "status", status
            )
        );
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> handleDenied(AccessDeniedException ex) {
        return ResponseEntity.status(403).body(
            NavigationService.map("code", "FORBIDDEN", "message", "Administrative access required", "status", 403)
        );
    }
}
