package com.globalunionpay.fraud.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "fraud_accounts")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FraudAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String upiId;

    private LocalDateTime frozenAt;
    private LocalDate frozenUntil;       // 3–6 months block

    private String reason;
    private String status;               // FROZEN, ACTIVE
}
