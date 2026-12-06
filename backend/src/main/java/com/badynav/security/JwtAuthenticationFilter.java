package com.badynav.security;

import com.badynav.domain.AppUserEntity;
import com.badynav.repository.AppUserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import java.util.Optional;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    private final AppUserRepository userRepository;

    public JwtAuthenticationFilter(JwtService jwtService, AppUserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7).trim();
            try {
                Claims claims = jwtService.parseAndVerify(token);
                String subjectId = claims.getSubject();
                Optional<AppUserEntity> userOpt = subjectId == null
                        ? Optional.empty()
                        : userRepository.findById(java.util.Objects.requireNonNull(subjectId));
                if (userOpt.isPresent() && userOpt.get().isActive()) {
                    AppUserEntity user = userOpt.get();
                    String liveRole = user.getRole();
                    AuthenticatedPrincipal principal = new AuthenticatedPrincipal(
                            user.getId(),
                            user.getUniversityEmail(),
                            user.getFullName(),
                            liveRole,
                            user.getUniversityMemberId() == null ? "" : user.getUniversityMemberId(),
                            user.isEmailVerified(),
                            user.isAffiliationVerified());
                    UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                            principal,
                            null,
                            List.of(new SimpleGrantedAuthority("ROLE_" + liveRole)));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                } else {
                    SecurityContextHolder.clearContext();
                }
            } catch (JwtException | IllegalArgumentException ex) {
                SecurityContextHolder.clearContext();
            }
        }
        filterChain.doFilter(request, response);
    }

    public record AuthenticatedPrincipal(
            String userId,
            String email,
            String fullName,
            String role,
            String memberId,
            boolean emailVerified,
            boolean affiliationVerified) {
    }
}
