package com.globalunionpay.fraud.service;

import com.globalunionpay.fraud.model.FraudAccount;
import com.globalunionpay.fraud.repository.FraudAccountRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Random;

@Service
@RequiredArgsConstructor
@Slf4j
public class FraudDetectionService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final FraudAccountRepository fraudAccountRepository;

    // Rule 1: max 3 transactions per minute
    private static final int MAX_TXN_PER_MINUTE = 3;

    // Rule 3: if single txn > 10x daily average → fraud
    private static final int ANOMALY_MULTIPLIER = 10;

    @KafkaListener(topics = "upi-payment-initiated", groupId = "fraud-service-group")
    public void analyzeTransaction(Map<String, Object> event) {
        String txnRef   = event.get("transactionRef").toString();
        String upiId    = event.get("senderUpiId").toString();
        String phone    = event.get("senderPhone").toString();
        BigDecimal amount = new BigDecimal(event.get("amount").toString());

        // Check if account is already frozen in DB
        fraudAccountRepository.findByUpiId(upiId).ifPresent(fa -> {
            if ("FROZEN".equals(fa.getStatus()) && LocalDate.now().isBefore(fa.getFrozenUntil())) {
                throw new RuntimeException("Account frozen until " + fa.getFrozenUntil());
            }
        });

        String fraudReason = detectFraud(upiId, amount);

        if (fraudReason != null) {
            freezeAccount(upiId, fraudReason);
            notifyFraud(txnRef, upiId, phone, fraudReason);
            log.warn("🚨 FRAUD DETECTED | UPI: {} | Reason: {} | TxnRef: {}", upiId, fraudReason, txnRef);
        }
    }

    private String detectFraud(String upiId, BigDecimal amount) {

        // Rule 1 — Velocity: more than 3 txns in 1 minute
        String velocityKey = "VELOCITY:1MIN:" + upiId;
        Long txnCount = redisTemplate.opsForValue().increment(velocityKey);
        redisTemplate.expire(velocityKey, Duration.ofMinutes(1));

        if (txnCount != null && txnCount > MAX_TXN_PER_MINUTE) {
            return "More than 3 transactions in 1 minute (" + txnCount + " txns)";
        }

        // Rule 3 — Daily average anomaly
        Double last30DaysTotal = fraudAccountRepository.getLast30DaysTotal(upiId);
        Integer activeDays     = fraudAccountRepository.getActiveDaysLast30Days(upiId);

        if (activeDays != null && activeDays > 0 && last30DaysTotal != null) {
            double dailyAverage = last30DaysTotal / activeDays;
            double threshold    = dailyAverage * ANOMALY_MULTIPLIER;

            if (amount.doubleValue() > threshold && threshold > 0) {
                return String.format("Amount ₹%.0f is %.0fx above daily average ₹%.0f",
                        amount.doubleValue(), amount.doubleValue() / dailyAverage, dailyAverage);
            }
        }

        return null; // no fraud
    }

    private void freezeAccount(String upiId, String reason) {
        // Instant freeze in Redis
        redisTemplate.opsForValue().set("FROZEN:" + upiId, "true", Duration.ofDays(180));

        // Long-term block in MySQL (3–6 months randomly assigned)
        int freezeMonths = 3 + new Random().nextInt(4); // 3, 4, 5, or 6 months
        FraudAccount fa = fraudAccountRepository.findByUpiId(upiId)
                .orElse(FraudAccount.builder().upiId(upiId).build());

        fa.setFrozenAt(LocalDateTime.now());
        fa.setFrozenUntil(LocalDate.now().plusMonths(freezeMonths));
        fa.setReason(reason);
        fa.setStatus("FROZEN");
        fraudAccountRepository.save(fa);

        log.info("Account {} frozen for {} months. Reason: {}", upiId, freezeMonths, reason);
    }

    private void notifyFraud(String txnRef, String upiId, String phone, String reason) {
        // Kafka → Notification Service → AWS SNS SMS
        kafkaTemplate.send("fraud-alert", Map.of(
                "transactionRef", txnRef,
                "senderUpiId",    upiId,
                "senderPhone",    phone,
                "action",         "BLOCKED_AND_FROZEN",
                "reason",         reason
        ));
    }
}
