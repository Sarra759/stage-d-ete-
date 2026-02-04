package com.visteon.visteonapp.controller;

import com.visteon.visteonapp.dto.MailBoddy;
import com.visteon.visteonapp.entities.ForgotPassword;
import com.visteon.visteonapp.entities.User;
import com.visteon.visteonapp.repositories.ForgotPasswordRepository;
import com.visteon.visteonapp.repositories.UserRepository;
import com.visteon.visteonapp.services.EmailService;
import com.visteon.visteonapp.utils.ChangePassword;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Objects;
import java.util.Optional;
import java.util.Random;

@RestController
@RequestMapping("/forgot-password")
public class ForgotPasswordController {

    private final UserRepository userRepository;
    private final EmailService emailService;
    private final ForgotPasswordRepository forgotPasswordRepository;
    private final PasswordEncoder passwordEncoder;

    public ForgotPasswordController(UserRepository userRepository,
                                    EmailService emailService,
                                    ForgotPasswordRepository forgotPasswordRepository,
                                    PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.forgotPasswordRepository = forgotPasswordRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/verifMail/{email}")
    @Transactional
    public ResponseEntity<String> verifyEmail(@PathVariable String email) {
        try {
            User user = userRepository.findByEmailIgnoreCase(email)
                    .orElseThrow(() -> new UsernameNotFoundException("Email introuvable. Veuillez vous inscrire."));

            Optional<ForgotPassword> existing = forgotPasswordRepository.findByUser(user);
            if (existing.isPresent()) {
                ForgotPassword existingOtp = existing.get();
                if (existingOtp.getExpirationTime().after(new Date())) {
                    return new ResponseEntity<>("Un OTP actif existe déjà. Veuillez patienter.", HttpStatus.TOO_MANY_REQUESTS);
                } else {
                    // ✅ Corriger : détacher l’utilisateur avant de supprimer
                    existingOtp.setUser(null);
                    forgotPasswordRepository.delete(existingOtp);
                }
            }

            int otp = otpGenerator();

            MailBoddy mailBoddy = MailBoddy.builder()
                    .to(email)
                    .subject("OTP Forgot Password Request")
                    .text("This is the OTP for your forgot password request: " + otp)
                    .build();

            emailService.sendSimpleMessage(mailBoddy);

            ForgotPassword fp = ForgotPassword.builder()
                    .otp(otp)
                    .expirationTime(new Date(System.currentTimeMillis() + 5 * 60 * 1000))
                    .user(user)
                    .build();

            forgotPasswordRepository.save(fp);

            return ResponseEntity.ok("Email sent for verification.");
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>("Erreur lors de l'envoi du mail: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping("/verifyOtp/{otp}/{email}")
    public ResponseEntity<String> verifyOtp(@PathVariable Integer otp, @PathVariable String email) {
        try {
            email = URLDecoder.decode(email, StandardCharsets.UTF_8);

            Optional<User> userOptional = userRepository.findByEmail(email);
            if (userOptional.isEmpty()) {
                return new ResponseEntity<>("Email introuvable", HttpStatus.NOT_FOUND);
            }

            Optional<ForgotPassword> fpOptional = forgotPasswordRepository.findByOtpAndEmail(otp, email);
            if (fpOptional.isEmpty()) {
                return new ResponseEntity<>("OTP invalide", HttpStatus.BAD_REQUEST);
            }

            ForgotPassword fp = fpOptional.get();

            if (fp.getExpirationTime().before(new Date())) {
                fp.setUser(null); // ✅ Ajouter ceci avant suppression
                forgotPasswordRepository.delete(fp);
                return new ResponseEntity<>("OTP expiré", HttpStatus.BAD_REQUEST);
            }

            return ResponseEntity.ok("OTP vérifié !");
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>("Erreur serveur : " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    @Transactional
    @PostMapping("/changePassword/{email}/")
    public ResponseEntity<String> changePasswordHandler(@RequestBody ChangePassword changePassword, @PathVariable String email) {
        if (!Objects.equals(changePassword.password(), changePassword.repeatPassword())) {
            return new ResponseEntity<>("Please enter the password again!", HttpStatus.EXPECTATION_FAILED);
        }
        Optional<User> userOptional = userRepository.findByEmailIgnoreCase(email);
        if (userOptional .isEmpty()) {
            return new ResponseEntity<>("Utilisateur introuvable", HttpStatus.NOT_FOUND);
        }

        User user = userOptional .get();
        String encodedPassword = passwordEncoder.encode(changePassword.password());

        user.setPassword(encodedPassword);
        userRepository.save(user);

        // ✅ Détacher puis supprimer le ForgotPassword pour éviter TransientObjectException
        Optional<ForgotPassword> optionalFp = forgotPasswordRepository.findByUser(user);
        if (optionalFp.isPresent()) {
            ForgotPassword fp = optionalFp.get();
            fp.setUser(null);
            forgotPasswordRepository.delete(fp);
        }
        return ResponseEntity.ok("Password has been changed successfully!");
    }

    private Integer otpGenerator() {
        Random random = new Random();
        return random.nextInt(100_000, 999_999);
    }
}