package com.globalunion.pay.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "otp_store")
public class OtpStore {
    @Id
    private String phone;
    private String otp;
}
