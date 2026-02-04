package com.visteon.visteonapp.repositories;


import com.visteon.visteonapp.entities.ForgotPassword;
import com.visteon.visteonapp.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface ForgotPasswordRepository extends JpaRepository<ForgotPassword, Integer> {
    @Query("SELECT f FROM ForgotPassword f WHERE f.otp = :otp AND f.user.email = :email")
    Optional<ForgotPassword> findByOtpAndEmail(@org.springframework.data.repository.query.Param("otp") Integer otp,
                                               @org.springframework.data.repository.query.Param("email") String email);
    Optional<ForgotPassword> findByUser(User user);
    void deleteByUser(User user);
}
