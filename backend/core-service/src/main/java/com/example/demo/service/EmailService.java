package com.example.demo.service;

import com.example.demo.entity.User;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;

import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final SpringTemplateEngine templateEngine;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    @Value("${app.mail.from}")
    private String mailFrom;

    @Value("${app.mail.from-name}")
    private String mailFromName;

    @Async
    public void sendRegistrationConfirmation(User user) {
        try {
            Context ctx = new Context();
            ctx.setVariable("displayName", user.getDisplayName());
            ctx.setVariable("username", user.getUsername());
            ctx.setVariable("frontendUrl", frontendUrl);
            ctx.setVariable("appName", mailFromName);

            String html = templateEngine.process("email/registration-confirmation", ctx);

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
            helper.setFrom(mailFrom, mailFromName);
            helper.setTo(user.getEmail());
            helper.setSubject("Welcome to " + mailFromName + " — confirm your account");
            helper.setText(html, true);

            mailSender.send(message);
            log.info("Confirmation email sent to {}", user.getEmail());
        } catch (MessagingException | UnsupportedEncodingException | MailException ex) {
            log.error("Failed to send confirmation email to {}: {}", user.getEmail(), ex.getMessage(), ex);
        }
    }
}
