package com.badynav.api;

import com.badynav.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import com.badynav.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/guest")
    public Map<String, Object> continueAsGuest() {
        return authService.issueGuestSession();
    }

    public record OtpRequest(String email, String purpose) {}

    @PostMapping("/otp/request")
    public Map<String, Object> requestOtp(@RequestBody OtpRequest request, HttpServletRequest servletReq) {
        if (request == null) throw new IllegalArgumentException("Request body required");
        String ip = servletReq.getRemoteAddr();
        return authService.requestOtp(request.email(), request.purpose(), ip);
    }

    public record RegisterRequest(
        String email,
        String universityMemberId,
        String fullName,
        String password,
        String otpCode
    ) {}

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody RegisterRequest req) {
        if (req == null) throw new IllegalArgumentException("Registration payload required");
        return authService.registerUniversityUser(
            req.email(),
            req.universityMemberId(),
            req.fullName(),
            req.password(),
            req.otpCode()
        );
    }

    public record LoginRequest(String email, String password, String otpCode, Boolean adminPortal) {}

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody LoginRequest req) {
        if (req == null) throw new IllegalArgumentException("Login payload required");
        return authService.loginUser(
            req.email(),
            req.password(),
            req.otpCode(),
            Boolean.TRUE.equals(req.adminPortal())
        );
    }

    @GetMapping("/me")
    public Map<String, Object> me(@AuthenticationPrincipal AuthenticatedPrincipal principal) {
        if (principal == null) {
            throw new IllegalArgumentException("Missing authenticated principal");
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", principal.userId());
        out.put("email", principal.email());
        out.put("fullName", principal.fullName());
        out.put("role", principal.role());
        out.put("universityMemberId", principal.memberId());
        out.put("emailVerified", principal.emailVerified());
        out.put("affiliationVerified", principal.affiliationVerified());
        return out;
    }
}
