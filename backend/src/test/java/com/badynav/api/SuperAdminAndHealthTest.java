package com.badynav.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.badynav.domain.AppUserEntity;
import com.badynav.domain.AuditLogEntity;
import com.badynav.repository.AppUserRepository;
import com.badynav.repository.AuditLogRepository;
import com.badynav.security.SuperAdminBootstrapRunner;
import java.sql.SQLException;
import java.util.Optional;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.lang.NonNull;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class SuperAdminAndHealthTest {
    @Autowired
    MockMvc mvc;

    @Autowired
    NavigationService navigationService;

    private static final PasswordEncoder ENCODER = new BCryptPasswordEncoder();

    // Mockito any(Class) returns null at stub/verify time; isolate @NonNull bridge for CrudRepository.save(@NonNull).
    @SuppressWarnings("null")
    private static @NonNull AppUserEntity anyAppUser() {
        return any(AppUserEntity.class);
    }

    @SuppressWarnings("null")
    private static @NonNull AuditLogEntity anyAuditLog() {
        return any(AuditLogEntity.class);
    }

    @Test
    void healthLiveAndReadyRespondCleanly() throws Exception {
        mvc.perform(get("/api/v1/health/live"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.check").value("liveness"));

        mvc.perform(get("/api/v1/health/ready"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.database").value("UP"))
                .andExpect(jsonPath("$.check").value("readiness"));
    }

    @Test
    void healthReadyReturns503WhenDatabaseIsUnavailable() throws Exception {
        DataSource failingDs = mock(DataSource.class);
        when(failingDs.getConnection()).thenThrow(new SQLException("Simulated DB outage"));

        NavigationService isolated = new NavigationService(
                mock(com.badynav.repository.CampusBuildingRepository.class),
                mock(com.badynav.repository.CampusFloorRepository.class),
                mock(com.badynav.repository.GraphReleaseRepository.class),
                mock(com.badynav.repository.MapPointRepository.class),
                mock(com.badynav.repository.PathSegmentRepository.class),
                mock(com.badynav.repository.PoiRepository.class),
                mock(com.badynav.repository.PoiEntranceRepository.class),
                failingDs);
        assertThat(isolated.isDatabaseReady()).isFalse();
        assertThat(isolated.livenessSummary()).containsEntry("status", "UP");
    }

    @Test
    void bootstrapSkipsWhenSuperAdminAlreadyExistsOrCredentialsMissingOrInvalid() {
        AppUserRepository userRepo = mock(AppUserRepository.class);
        AuditLogRepository auditRepo = mock(AuditLogRepository.class);

        when(userRepo.existsByRole("SUPER_ADMIN")).thenReturn(true);
        new SuperAdminBootstrapRunner(userRepo, auditRepo, ENCODER, "sa@badya.edu.eg", "StrongPass1!")
                .run(new DefaultApplicationArguments());
        verify(userRepo, never()).save(anyAppUser());

        when(userRepo.existsByRole("SUPER_ADMIN")).thenReturn(false);
        new SuperAdminBootstrapRunner(userRepo, auditRepo, ENCODER, "", "")
                .run(new DefaultApplicationArguments());
        new SuperAdminBootstrapRunner(userRepo, auditRepo, ENCODER, "invalid-email", "StrongPass1!")
                .run(new DefaultApplicationArguments());
        new SuperAdminBootstrapRunner(userRepo, auditRepo, ENCODER, "sa@badya.edu.eg", "short")
                .run(new DefaultApplicationArguments());
        verify(userRepo, never()).save(anyAppUser());
        verify(auditRepo, never()).save(anyAuditLog());
    }

    @Test
    void bootstrapProvisionsOncePersistsAuditAndPropagatesDbErrors() {
        AppUserRepository userRepo = mock(AppUserRepository.class);
        AuditLogRepository auditRepo = mock(AuditLogRepository.class);

        when(userRepo.existsByRole("SUPER_ADMIN")).thenReturn(false).thenReturn(true);
        when(userRepo.findByUniversityEmailIgnoreCase("sa@badya.edu.eg")).thenReturn(Optional.empty());
        when(userRepo.save(anyAppUser()))
                .thenAnswer(inv -> inv.getArgument(0));
        when(auditRepo.save(anyAuditLog()))
                .thenAnswer(inv -> inv.getArgument(0));

        SuperAdminBootstrapRunner runner = new SuperAdminBootstrapRunner(
                userRepo, auditRepo, ENCODER, "SA@badya.edu.eg", "StrongPass2026!");
        runner.run(new DefaultApplicationArguments());
        runner.run(new DefaultApplicationArguments());

        verify(userRepo, times(1)).save(anyAppUser());
        verify(auditRepo, times(1)).save(anyAuditLog());

        when(userRepo.existsByRole("SUPER_ADMIN")).thenThrow(new RuntimeException("DB unavailable"));
        assertThatThrownBy(() -> runner.run(new DefaultApplicationArguments()))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("DB unavailable");
    }
}
