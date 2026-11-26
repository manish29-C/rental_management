package com.escaperentals.backend.service;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;

class EmailServiceTest {

    @Test
    void otpTemplateIncludesCodeWithoutParsingCssPercentSigns() {
        EmailService emailService = new EmailService(null);

        String html = ReflectionTestUtils.invokeMethod(emailService, "buildOtpEmailTemplate", "123456");

        assertThat(html).contains("123456");
        assertThat(html).contains("0%, #764ba2 100%");
    }
}
