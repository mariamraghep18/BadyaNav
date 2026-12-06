package com.badynav.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OtpMailService {
    private static final URI BREVO_API_URI = URI.create("https://api.brevo.com/v3/smtp/email");

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final String mailHost;
    private final String mailFrom;
    private final String senderName;
    private final String brevoApiKey;

    public OtpMailService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            ObjectMapper objectMapper,
            @Value("${spring.mail.host:}") String mailHost,
            @Value("${badynav.mail.from:no-reply@badynav.invalid}") String mailFrom,
            @Value("${badynav.mail.sender-name:BADYNAV Campus Navigation}") String senderName,
            @Value("${badynav.mail.brevo-api-key:}") String brevoApiKey) {
        this.mailSenderProvider = mailSenderProvider;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
        this.mailHost = mailHost == null ? "" : mailHost.trim();
        this.mailFrom = mailFrom;
        this.senderName = senderName == null || senderName.isBlank() ? "BADYNAV" : senderName.trim();
        this.brevoApiKey = brevoApiKey == null ? "" : brevoApiKey.trim();
    }

    public boolean isSmtpConfigured() {
        return !brevoApiKey.isBlank() || (!mailHost.isBlank() && mailSenderProvider.getIfAvailable() != null);
    }

    public void sendOtpEmail(String toEmail, String purpose, String plainOtpCode, int ttlMinutes) {
        String subject = "BADYNAV Verification Code (" + purpose + ")";
        String textBody = "Your BADYNAV single-use verification code is: " + plainOtpCode + "\n\n" +
                "This code expires in " + ttlMinutes + " minutes.\n" +
                "Notice: Email OTP confirms access to your email address; university affiliation verification remains managed separately.";

        if (!brevoApiKey.isBlank()) {
            sendViaBrevoHttps(toEmail, subject, textBody);
            return;
        }

        JavaMailSender sender = mailSenderProvider.getIfAvailable();
        if (mailHost.isBlank() || sender == null) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Email OTP delivery requires BREVO_API_KEY (recommended on Render Free) or SMTP configuration.");
        }

        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setFrom(mailFrom);
        msg.setTo(toEmail);
        msg.setSubject(subject);
        msg.setText(textBody);
        sender.send(msg);
    }

    private void sendViaBrevoHttps(String toEmail, String subject, String textBody) {
        try {
            Map<String, Object> payload = Map.of(
                    "sender", Map.of("name", senderName, "email", mailFrom),
                    "to", List.of(Map.of("email", toEmail)),
                    "subject", subject,
                    "textContent", textBody);
            String json = objectMapper.writeValueAsString(payload);
            HttpRequest request = HttpRequest.newBuilder(BREVO_API_URI)
                    .timeout(Duration.ofSeconds(15))
                    .header("accept", "application/json")
                    .header("content-type", "application/json")
                    .header("api-key", brevoApiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Brevo transactional email API returned HTTP " + response.statusCode());
            }
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Unable to reach Brevo HTTPS API for OTP email delivery.");
        }
    }
}
