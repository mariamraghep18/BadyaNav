package com.badynav.api;

import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.mail.MailException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MissingServletRequestParameterException;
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

    @ExceptionHandler({HttpMessageNotReadableException.class, MissingServletRequestParameterException.class})
    public ResponseEntity<Map<String, Object>> handleMalformedPayload(Exception error) {
        return ResponseEntity.badRequest().body(
            NavigationService.map(
                "code", "VALIDATION_ERROR",
                "message", "Malformed or missing request payload",
                "status", 400
            )
        );
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleDataIntegrity(DataIntegrityViolationException error) {
        return ResponseEntity.status(409).body(
            NavigationService.map(
                "code", "CONFLICT",
                "message", "Database constraint violation or duplicate record",
                "status", 409
            )
        );
    }

    @ExceptionHandler(MailException.class)
    public ResponseEntity<Map<String, Object>> handleMailFailure(MailException error) {
        return ResponseEntity.status(502).body(
            NavigationService.map(
                "code", "MAIL_DELIVERY_FAILED",
                "message", "Unable to deliver verification email",
                "status", 502
            )
        );
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleStatus(ResponseStatusException error) {
        int status = error.getStatusCode().value();
        String code = switch (status) {
            case 400 -> "VALIDATION_ERROR";
            case 401 -> "UNAUTHORIZED";
            case 403 -> "FORBIDDEN";
            case 404 -> "NOT_FOUND";
            case 409 -> "CONFLICT";
            case 410 -> "EXPIRED_OR_REVOKED";
            case 429 -> "RATE_LIMITED";
            case 502 -> "BAD_GATEWAY";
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
