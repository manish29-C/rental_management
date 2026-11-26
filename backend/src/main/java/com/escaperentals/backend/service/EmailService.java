package com.escaperentals.backend.service;

import com.escaperentals.backend.entity.User;
import com.escaperentals.backend.exception.EmailDeliveryException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendOtpEmail(String toEmail, String otp) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Escape Rentals - Email Verification OTP");
            helper.setText(buildOtpEmailTemplate(otp), true);
            mailSender.send(message);
            log.info("OTP email sent to: {}", toEmail);
        } catch (MessagingException | MailException e) {
            throw new EmailDeliveryException(
                "Could not send the OTP email. Check the backend MAIL_USERNAME and MAIL_PASSWORD settings.",
                e
            );
        }
    }

    @Async
    public void sendPasswordResetEmail(User user, String token) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setFrom(fromEmail);
            helper.setTo(user.getEmail());
            helper.setSubject("Escape Rentals - Password Reset");
            helper.setText(buildPasswordResetTemplate(user, token), true);
            mailSender.send(message);
            log.info("Password reset email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send password reset email to: {}", user.getEmail(), e);
        }
    }

    @Async
    public void sendBookingConfirmationEmail(User user, Object booking) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setFrom(fromEmail);
            helper.setTo(user.getEmail());
            helper.setSubject("Escape Rentals - Booking Confirmed!");
            helper.setText(buildBookingConfirmationTemplate(user), true);
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send booking confirmation email", e);
        }
    }

    @Async
    public void sendBookingRequestEmail(User hostUser, String guestName, String propertyTitle) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setFrom(fromEmail);
            helper.setTo(hostUser.getEmail());
            helper.setSubject("Escape Rentals - New Booking Request");
            helper.setText(buildBookingRequestTemplate(hostUser, guestName, propertyTitle), true);
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send booking request email", e);
        }
    }

    @Async
    public void sendBookingRejectionEmail(User user, String propertyTitle, String reason) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setFrom(fromEmail);
            helper.setTo(user.getEmail());
            helper.setSubject("Escape Rentals - Booking Update");
            helper.setText(buildBookingRejectionTemplate(user, propertyTitle, reason), true);
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send booking rejection email", e);
        }
    }

    @Async
    public void sendPaymentConfirmationEmail(User user, String amount) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setFrom(fromEmail);
            helper.setTo(user.getEmail());
            helper.setSubject("Escape Rentals - Payment Successful");
            helper.setText(buildPaymentConfirmationTemplate(user, amount), true);
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send payment confirmation email", e);
        }
    }

    @Async
    public void sendGenericEmail(String toEmail, String subject, String htmlBody) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send email to: {}", toEmail, e);
        }
    }

    private String buildOtpEmailTemplate(String otp) {
        return """
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0;">🏠 Escape Rentals</h1>
                </div>
                <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0;">
                    <h2 style="color: #333;">Email Verification</h2>
                    <p style="color: #666;">Your OTP code for email verification is:</p>
                    <div style="background: #f4f4f4; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
                        <span style="font-size: 36px; font-weight: bold; color: #667eea; letter-spacing: 8px;">{{otp}}</span>
                    </div>
                    <p style="color: #666;">This OTP is valid for <strong>10 minutes</strong>.</p>
                    <p style="color: #999; font-size: 12px;">If you didn't request this, please ignore this email.</p>
                </div>
                <div style="background: #f8f8f8; padding: 15px; border-radius: 0 0 10px 10px; text-align: center;">
                    <p style="color: #999; margin: 0;">© 2024 Escape Rentals. All rights reserved.</p>
                </div>
            </div>
            """.replace("{{otp}}", otp);
    }

    private String buildPasswordResetTemplate(User user, String token) {
        return """
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0;">🏠 Escape Rentals</h1>
                </div>
                <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0;">
                    <h2 style="color: #333;">Password Reset Request</h2>
                    <p style="color: #666;">Hello %s,</p>
                    <p style="color: #666;">We received a request to reset your password. Click the button below to set a new password:</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="http://localhost:5173/reset-password?token=%s" style="background: #667eea; color: white; padding: 14px 28px; border-radius: 6px; text-decoration: none; font-weight: bold;">Reset Password</a>
                    </div>
                    <p style="color: #666;">This link expires in <strong>30 minutes</strong>.</p>
                    <p style="color: #999; font-size: 12px;">If you didn't request this, please ignore this email.</p>
                </div>
            </div>
            """.formatted(user.getFirstName(), token);
    }

    private String buildBookingConfirmationTemplate(User user) {
        return """
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0;">🏠 Escape Rentals</h1>
                </div>
                <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0;">
                    <h2 style="color: #22c55e;">✅ Booking Confirmed!</h2>
                    <p style="color: #666;">Hello %s,</p>
                    <p style="color: #666;">Your booking has been confirmed. We're looking forward to hosting you!</p>
                    <p style="color: #666;">Log in to your account to view full booking details.</p>
                </div>
            </div>
            """.formatted(user.getFirstName());
    }

    private String buildBookingRequestTemplate(User host, String guestName, String propertyTitle) {
        return """
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0;">🏠 Escape Rentals</h1>
                </div>
                <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0;">
                    <h2 style="color: #333;">New Booking Request</h2>
                    <p style="color: #666;">Hello %s,</p>
                    <p style="color: #666;"><strong>%s</strong> has requested to book your property <strong>%s</strong>.</p>
                    <p style="color: #666;">Please log in to your host dashboard to review and respond to this request.</p>
                </div>
            </div>
            """.formatted(host.getFirstName(), guestName, propertyTitle);
    }

    private String buildBookingRejectionTemplate(User user, String propertyTitle, String reason) {
        return """
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0;">🏠 Escape Rentals</h1>
                </div>
                <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0;">
                    <h2 style="color: #ef4444;">Booking Update</h2>
                    <p style="color: #666;">Hello %s,</p>
                    <p style="color: #666;">Unfortunately, your booking request for <strong>%s</strong> has been declined.</p>
                    <p style="color: #666;"><strong>Reason:</strong> %s</p>
                    <p style="color: #666;">Please explore other available properties on Escape Rentals.</p>
                </div>
            </div>
            """.formatted(user.getFirstName(), propertyTitle, reason != null ? reason : "No reason provided");
    }

    private String buildPaymentConfirmationTemplate(User user, String amount) {
        return """
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0;">🏠 Escape Rentals</h1>
                </div>
                <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0;">
                    <h2 style="color: #22c55e;">💳 Payment Successful!</h2>
                    <p style="color: #666;">Hello %s,</p>
                    <p style="color: #666;">Your payment of <strong>₹%s</strong> has been processed successfully.</p>
                    <p style="color: #666;">Your booking is now confirmed. Have a wonderful stay!</p>
                </div>
            </div>
            """.formatted(user.getFirstName(), amount);
    }
}
