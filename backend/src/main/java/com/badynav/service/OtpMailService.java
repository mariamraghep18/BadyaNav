package com.badynav.service;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OtpMailService {
    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final String mailHost;
    private final String mailFrom;

    public OtpMailService(
        ObjectProvider<JavaMailSender> mailSenderProvider,
        @Value("${spring.mail.host:}") String mailHost,
        @Value("${badynav.mail.from:no-reply@badynav.invalid}") String mailFrom
    ) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailHost = mailHost == null ? "" : mailHost.trim();
        this.mailFrom = mailFrom;
    }

    public boolean isSmtpConfigured() {
        return !mailHost.isBlank() && mailSenderProvider.getIfAvailable() != null;
    }

    public void sendOtpEmail(String toEmail, String purpose, String plainOtpCode, int ttlMinutes) {
        JavaMailSender sender = mailSenderProvider.getIfAvailable();
        if (mailHost.isBlank() || sender == null) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Email OTP delivery requires SMTP configuration (SMTP_HOST, SMTP_USERNAME, SMTP_PASSWORD)."
            );
        }

        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setFrom(mailFrom);
        msg.setTo(toEmail);
        msg.setSubject("BADYNAV Verification Code (" + purpose + ")");
        msg.setText(
            "Your BADYNAV single-use verification code is: " + plainOtpCode + "\n\n" +
            "This code expires in " + ttlMinutes + " minutes.\n" +
            "Notice: Email OTP confirms access to your email address; university affiliation verification remains managed separately."
        );
        sender.send(msg);
    }
}
