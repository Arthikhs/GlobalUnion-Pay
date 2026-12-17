package com.globalunionpay.fraud.repository;

import com.globalunionpay.fraud.model.FraudAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface FraudAccountRepository extends JpaRepository<FraudAccount, Long> {

    Optional<FraudAccount> findByUpiId(String upiId);

    // total amount sent in last 30 days
    @Query(value = """
        SELECT COALESCE(SUM(amount), 0)
        FROM transactions
        WHERE sender_upi_id = :upiId
          AND created_at >= NOW() - INTERVAL 30 DAY
    """, nativeQuery = true)
    Double getLast30DaysTotal(@Param("upiId") String upiId);

    // number of active days in last 30 days
    @Query(value = """
        SELECT COUNT(DISTINCT DATE(created_at))
        FROM transactions
        WHERE sender_upi_id = :upiId
          AND created_at >= NOW() - INTERVAL 30 DAY
    """, nativeQuery = true)
    Integer getActiveDaysLast30Days(@Param("upiId") String upiId);
}
