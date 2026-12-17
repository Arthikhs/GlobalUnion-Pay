package com.globalunionpay.notification.service;

import lombok.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.sns.SnsClient;
import software.amazon.awssdk.services.sns.model.PublishRequest;

import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final SimpMessagingTemplate messagingTemplate;
    private final SnsClient snsClient;

    @Value("${aws.sns.sender-id:GlobalUnionPay}")
    private String senderId;

    // ── Payment Success ──────────────────────────────────────────────────────
    @KafkaListener(topics = "payment-success", groupId = "notification-service-group")
    public void onPaymentSuccess(Map<String, Object> event) {
        Long senderUserId   = Long.valueOf(event.get("senderUserId").toString());
        Long receiverUserId = Long.valueOf(event.get("receiverUserId").toString());
        String amount  = event.get("amount").toString();
        String txnRef  = event.get("transactionRef").toString();

        messagingTemplate.convertAndSendToUser(senderUserId.toString(), "/queue/notifications",
                NotificationPayload.builder()
                        .type("PAYMENT_SENT").title("Money Sent Successfully! ✅")
                        .message("₹" + amount + " sent | Ref: " + txnRef)
                        .amount(amount).transactionRef(txnRef)
                        .timestamp(LocalDateTime.now().toString()).build());

        messagingTemplate.convertAndSendToUser(receiverUserId.toString(), "/queue/notifications",
                NotificationPayload.builder()
                        .type("PAYMENT_RECEIVED").title("Money Received! 💰")
                        .message("₹" + amount + " received | Ref: " + txnRef)
                        .amount(amount).transactionRef(txnRef)
                        .timestamp(LocalDateTime.now().toString()).build());

        log.info("WebSocket notifications sent for txn: {}", txnRef);
    }

    // ── Payment Failed ───────────────────────────────────────────────────────
    @KafkaListener(topics = "payment-failed", groupId = "notification-service-group")
    public void onPaymentFailed(Map<String, Object> event) {
        String txnRef = event.get("transactionRef").toString();
        String reason = event.get("reason").toString();

        messagingTemplate.convertAndSend("/topic/payment-failed", Map.of(
                "transactionRef", txnRef, "reason", reason, "type", "PAYMENT_FAILED"));

        log.info("Payment failed notification sent: {}", txnRef);
    }

    // ── OTP ──────────────────────────────────────────────────────────────────
    @KafkaListener(topics = "otp-requested", groupId = "notification-service-group")
    public void onOtpRequested(Map<String, Object> event) {
        String phone = event.get("phone").toString();
        String otp   = event.get("otp").toString();
        sendSms(phone, "Your GlobalUnionPay OTP is: " + otp + ". Valid for 5 minutes. Do not share.");
    }

    // ── Fraud Alert → SMS via AWS SNS ────────────────────────────────────────
    @KafkaListener(topics = "fraud-alert", groupId = "notification-service-group")
    public void onFraudAlert(Map<String, Object> event) {
        String phone  = event.get("senderPhone").toString();
        String upiId  = event.get("senderUpiId").toString();
        String reason = event.get("reason").toString();
        String txnRef = event.get("transactionRef").toString();

        String smsText = String.format(
            "🚨 ALERT: Suspicious activity detected on your UPI ID %s. " +
            "Transaction %s has been BLOCKED and your account is FROZEN. " +
            "Reason: %s. If this was you, contact support: 1800-XXX-XXXX. " +
            "- GlobalUnionPay", upiId, txnRef, reason);

        sendSms(phone, smsText);

        log.warn("🚨 Fraud SMS sent to {} for UPI: {}", phone, upiId);
    }

    // ── AWS SNS SMS sender ───────────────────────────────────────────────────
    private void sendSms(String phoneNumber, String message) {
        try {
            snsClient.publish(PublishRequest.builder()
                    .phoneNumber(phoneNumber)   // E.164 format: +919876543210
                    .message(message)
                    .build());
            log.info("SMS sent to {}", phoneNumber);
        } catch (Exception e) {
            log.error("SMS failed to {}: {}", phoneNumber, e.getMessage());
        }
    }

    @Getter @Setter @Builder
    public static class NotificationPayload {
        private String type, title, message, amount, transactionRef, timestamp;
    }
}
