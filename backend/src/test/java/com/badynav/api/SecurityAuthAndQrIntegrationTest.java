package com.badynav.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Objects;
import java.util.concurrent.atomic.AtomicReference;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.mail.host=smtp.test.invalid"
})
class SecurityAuthAndQrIntegrationTest {
    private static final @NonNull MediaType JSON = Objects.requireNonNull(MediaType.APPLICATION_JSON);

    private static @NonNull String nonNull(String value) {
        return Objects.requireNonNull(value);
    }

    @SuppressWarnings("null")
    private static @NonNull SimpleMailMessage anySimpleMailMessage() {
        return any(SimpleMailMessage.class);
    }
    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper mapper;

    @MockitoBean
    JavaMailSender mailSender;

    private final AtomicReference<String> lastCapturedOtp = new AtomicReference<>();

    @BeforeEach
    void captureSentEmails() {
        doAnswer(inv -> {
            SimpleMailMessage msg = inv.getArgument(0);
            String body = msg.getText() == null ? "" : msg.getText();
            Matcher m = Pattern.compile("\\b(\\d{6})\\b").matcher(body);
            if (m.find()) {
                lastCapturedOtp.set(m.group(1));
            }
            return null;
        }).when(mailSender).send(anySimpleMailMessage());
    }

    @Test
    void guestCannotAccessPrivateOrAdminEndpoints() throws Exception {
        mvc.perform(post("/api/v1/auth/guest"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("GUEST"));

        mvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isUnauthorized());

        mvc.perform(get("/api/v1/admin/users"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void userOtpRegistrationSeparatesAffiliationAndBlocksAdminApi() throws Exception {
        // 1. Disallowed domain fails with 403
        mvc.perform(post("/api/v1/auth/otp/request")
                .contentType(JSON)
                .content("{\"email\":\"outsider@gmail.com\",\"purpose\":\"USER_SIGNUP\"}"))
                .andExpect(status().isForbidden());

        // 2. Request real OTP for allowed domain; ensure response never exposes code
        String otpResp = mvc.perform(post("/api/v1/auth/otp/request")
                .contentType(JSON)
                .content("{\"email\":\"marwan.qa@badya.edu.eg\",\"purpose\":\"USER_SIGNUP\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sent").value(true))
                .andReturn().getResponse().getContentAsString();
        assertThat(otpResp).doesNotContain(lastCapturedOtp.get());

        String otp = lastCapturedOtp.get();
        assertThat(otp).matches("\\d{6}");

        // 3. Register with OTP -> affiliationVerified stays false!
        String regJson = mvc.perform(post("/api/v1/auth/register")
                .contentType(JSON)
                .content(nonNull("""
                        {
                          "email": "marwan.qa@badya.edu.eg",
                          "universityMemberId": "STU-2026-041",
                          "fullName": "Marwan QA",
                          "password": "StrongPassword1",
                          "otpCode": "%s"
                        }
                        """.formatted(otp))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("USER"))
                .andExpect(jsonPath("$.user.emailVerified").value(true))
                .andExpect(jsonPath("$.user.affiliationVerified").value(false))
                .andReturn().getResponse().getContentAsString();

        String userToken = mapper.readTree(regJson).get("token").asText();

        // 4. Verified user accesses /auth/me, but is blocked from /admin/**
        mvc.perform(get("/api/v1/auth/me").header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.affiliationVerified").value(false));

        mvc.perform(get("/api/v1/admin/users").header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void superAdminOtpLoginQrManagementAndPersistentShare() throws Exception {
        // Request ADMIN_LOGIN OTP for bootstrapped Super Admin
        mvc.perform(post("/api/v1/auth/otp/request")
                .contentType(JSON)
                .content("{\"email\":\"superadmin@badya.edu.eg\",\"purpose\":\"ADMIN_LOGIN\"}"))
                .andExpect(status().isOk());
        String adminOtp = lastCapturedOtp.get();

        String loginJson = mvc.perform(post("/api/v1/auth/login")
                .contentType(JSON)
                .content(nonNull("""
                        {
                          "email": "superadmin@badya.edu.eg",
                          "password": "TestSuperAdmin!2026",
                          "otpCode": "%s",
                          "adminPortal": true
                        }
                        """.formatted(adminOtp))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("SUPER_ADMIN"))
                .andReturn().getResponse().getContentAsString();

        String adminToken = mapper.readTree(loginJson).get("token").asText();

        // Admin cannot bypass 2FA OTP by calling login with adminPortal=false
        mvc.perform(post("/api/v1/auth/login")
                .contentType(JSON)
                .content("""
                        {
                          "email": "superadmin@badya.edu.eg",
                          "password": "TestSuperAdmin!2026",
                          "adminPortal": false
                        }
                        """))
                .andExpect(status().isForbidden());

        // Single-use OTP replay must fail
        mvc.perform(post("/api/v1/auth/login")
                .contentType(JSON)
                .content(nonNull("""
                        {
                          "email": "superadmin@badya.edu.eg",
                          "password": "TestSuperAdmin!2026",
                          "otpCode": "%s",
                          "adminPortal": true
                        }
                        """.formatted(adminOtp))))
                .andExpect(status().isUnauthorized());

        // Reject arbitrary unmapped QR node
        mvc.perform(post("/api/v1/admin/qr")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(JSON)
                .content("""
                        {
                          "buildingId": "computing-data-science",
                          "floorId": "computing-data-science-ground",
                          "entranceLabelEn": "Bad Node",
                          "checkpointCategory": "main-entrance",
                          "mapPointId": "NONEXISTENT-NODE-999"
                        }
                        """))
                .andExpect(status().isBadRequest());

        // Resolve seeded CDS QR checkpoint, disable it, verify 403, then re-enable
        mvc.perform(post("/api/v1/qr/resolve")
                .contentType(JSON)
                .content("{\"qrToken\":\"BNV-CDS-F0-LOBBY-8F4C2A\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mapPointId").value("CDS-F0-LOBBY"))
                .andExpect(jsonPath("$.routingSupported").value(true));

        mvc.perform(patch("/api/v1/admin/qr/qr-cds-f0-lobby/status")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(JSON)
                .content("{\"active\":false}"))
                .andExpect(status().isOk());

        mvc.perform(post("/api/v1/qr/resolve")
                .contentType(JSON)
                .content("{\"qrToken\":\"BNV-CDS-F0-LOBBY-8F4C2A\"}"))
                .andExpect(status().isForbidden());

        mvc.perform(patch("/api/v1/admin/qr/qr-cds-f0-lobby/status")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(JSON)
                .content("{\"active\":true}"))
                .andExpect(status().isOk());

        // Create -> read -> unauthorized revoke fails (403) -> authorized revoke
        // succeeds (200) -> 410 GONE
        String shareJson = mvc.perform(post("/api/v1/share")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(JSON)
                .content("""
                        {
                          "originPointId": "CDS-F0-LOBBY",
                          "destinationId": "CDS-F1-CS127",
                          "destinationNameEn": "CS127",
                          "destinationNameAr": "CS127",
                          "buildingId": "computing-data-science",
                          "checkpointLabel": "CDS Ground Lobby",
                          "verticalPreference": "any",
                          "totalDistanceMeters": 27.7
                        }
                        """))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        JsonNode shareNode = mapper.readTree(shareJson);
        String shareId = shareNode.get("shareId").asText();
        String revokeToken = shareNode.get("revokeToken").asText();
        assertThat(revokeToken).isNotBlank();

        mvc.perform(get("/api/v1/share/" + shareId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.destinationNameEn").value("CS127"));

        // Anonymous caller without revokeToken cannot delete someone else's share
        mvc.perform(delete("/api/v1/share/" + shareId))
                .andExpect(status().isForbidden());

        // Revoking with valid X-Share-Revoke-Token succeeds
        mvc.perform(delete("/api/v1/share/" + shareId)
                .header("X-Share-Revoke-Token", revokeToken))
                .andExpect(status().isOk());

        mvc.perform(get("/api/v1/share/" + shareId))
                .andExpect(status().isGone());

        // Provisional CDS graph publication must stay blocked while segment distances
        // are unverified
        mvc.perform(post("/api/v1/admin/graph/computing-data-science/publish")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(JSON)
                .content("{\"published\":true}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void enforcesOtpAttemptLockoutRollbackResistanceAdminAntiEnumerationAndImmediateJwtSuspension() throws Exception {
        // 1. Neutral response on ADMIN_LOGIN OTP request for non-admin without emitting
        // email
        lastCapturedOtp.set(null);
        mvc.perform(post("/api/v1/auth/otp/request")
                .contentType(JSON)
                .content("{\"email\":\"not.an.admin@badya.edu.eg\",\"purpose\":\"ADMIN_LOGIN\"}"))
                .andExpect(status().isOk());
        assertThat(lastCapturedOtp.get()).isNull();

        // 2. OTP brute-force lockout: 5 wrong OTP guesses must persist attempts and
        // block guess #6 with 429
        mvc.perform(post("/api/v1/auth/otp/request")
                .contentType(JSON)
                .content("{\"email\":\"brute.force@badya.edu.eg\",\"purpose\":\"USER_SIGNUP\"}"))
                .andExpect(status().isOk());
        String realOtp = lastCapturedOtp.get();
        String wrongOtp = "000000".equals(realOtp) ? "111111" : "000000";

        for (int attempt = 0; attempt < 5; attempt++) {
            mvc.perform(post("/api/v1/auth/register")
                    .contentType(JSON)
                    .content(nonNull("""
                            {
                              "email": "brute.force@badya.edu.eg",
                              "universityMemberId": "STU-LOCK-1",
                              "fullName": "Lockout Test",
                              "password": "Password123",
                              "otpCode": "%s"
                            }
                            """.formatted(wrongOtp))))
                    .andExpect(status().isUnauthorized());
        }

        // 6th attempt even with real OTP is locked out (429) because failed attempts
        // persisted across throws
        mvc.perform(post("/api/v1/auth/register")
                .contentType(JSON)
                .content(nonNull("""
                        {
                          "email": "brute.force@badya.edu.eg",
                          "universityMemberId": "STU-LOCK-1",
                          "fullName": "Lockout Test",
                          "password": "Password123",
                          "otpCode": "%s"
                        }
                        """.formatted(realOtp))))
                .andExpect(status().isTooManyRequests());

        // 3. Register valid user, promote -> use admin JWT -> suspend -> existing JWT
        // immediately fails
        mvc.perform(post("/api/v1/auth/otp/request")
                .contentType(JSON)
                .content("{\"email\":\"promote.target@badya.edu.eg\",\"purpose\":\"USER_SIGNUP\"}"))
                .andExpect(status().isOk());
        String targetOtp = lastCapturedOtp.get();

        String targetJson = mvc.perform(post("/api/v1/auth/register")
                .contentType(JSON)
                .content(nonNull("""
                        {
                          "email": "promote.target@badya.edu.eg",
                          "universityMemberId": "STU-900",
                          "fullName": "Promote Target",
                          "password": "StrongPassword9",
                          "otpCode": "%s"
                        }
                        """.formatted(targetOtp))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String targetUserId = mapper.readTree(targetJson).get("user").get("id").asText();
        String targetToken = mapper.readTree(targetJson).get("token").asText();

        // Duplicate registration on existing email must fail cleanly with 409 CONFLICT
        mvc.perform(post("/api/v1/auth/register")
                .contentType(JSON)
                .content(nonNull("""
                        {
                          "email": "promote.target@badya.edu.eg",
                          "universityMemberId": "STU-900",
                          "fullName": "Duplicate Target",
                          "password": "StrongPassword9",
                          "otpCode": "%s"
                        }
                        """.formatted(targetOtp))))
                .andExpect(status().isConflict());

        // Super Admin suspends target user -> existing JWT immediately returns 401
        mvc.perform(post("/api/v1/auth/otp/request")
                .contentType(JSON)
                .content("{\"email\":\"superadmin@badya.edu.eg\",\"purpose\":\"ADMIN_LOGIN\"}"))
                .andExpect(status().isOk());
        String saOtp = lastCapturedOtp.get();
        String saToken = mapper.readTree(
                mvc.perform(post("/api/v1/auth/login")
                        .contentType(JSON)
                        .content(nonNull(
                                """
                                        {"email":"superadmin@badya.edu.eg","password":"TestSuperAdmin!2026","otpCode":"%s","adminPortal":true}
                                        """
                                        .formatted(saOtp))))
                        .andExpect(status().isOk())
                        .andReturn().getResponse().getContentAsString())
                .get("token").asText();

        mvc.perform(patch("/api/v1/admin/users/" + targetUserId + "/status")
                .header("Authorization", "Bearer " + saToken)
                .contentType(JSON)
                .content("{\"active\":false}"))
                .andExpect(status().isOk());

        mvc.perform(get("/api/v1/auth/me").header("Authorization", "Bearer " + targetToken))
                .andExpect(status().isUnauthorized());
    }
}
