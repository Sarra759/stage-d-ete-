package com.visteon.visteonapp.services;

import com.visteon.visteonapp.dto.ActiveUsersStatsDTO;
import com.visteon.visteonapp.dto.LoginRequest;
import com.visteon.visteonapp.dto.LoginResponse;
import com.visteon.visteonapp.entities.Token;
import com.visteon.visteonapp.entities.User;
import com.visteon.visteonapp.entities.UserRole;
import com.visteon.visteonapp.repositories.*;
import com.visteon.visteonapp.security.JwtUtils;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.authentication.BadCredentialsException;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.UUID;

@Service
@AllArgsConstructor
public class UserService implements IUserService {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final CategoryRepository categoryRepository;
    private final LigneRepository ligneRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils; // 👈 injecté
    private final TokenRepository tokenRepository; // ✅ injecté

    /** Enregistre un user avec plusieurs departments/categories/lines (IDs). */
    public User register(String name,
                         String email,
                         String password,
                         UserRole role,
                         List<Long> departmentIds,
                         List<Long> categoryIds,
                         List<Long> lineIds,
                         String imageBase64) {

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email déjà utilisé !");
        }

        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(role);
        user.setImageBase64(imageBase64);

        if (departmentIds != null && !departmentIds.isEmpty()) {
            user.setDepartments(new HashSet<>(departmentRepository.findAllById(departmentIds)));
        }
        if (categoryIds != null && !categoryIds.isEmpty()) {
            user.setCategories(new HashSet<>(categoryRepository.findAllById(categoryIds)));
        }
        if (lineIds != null && !lineIds.isEmpty()) {
            user.setLines(new HashSet<>(ligneRepository.findAllById(lineIds)));
        }

        user.setActive(false);
        user.setLastSeen(null);

        return userRepository.save(user);
    }

    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UsernameNotFoundException("Utilisateur non trouvé"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("Mot de passe incorrect");
        }

        UserDetails springUser = org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword())
                .authorities(user.getRole().name())
                .build();

        // ✅ Générer JWT
        String tokenStr = jwtUtils.generateTokenWithRole(springUser, user.getRole().name());

        // ✅ Sauvegarde en base uniquement pour Admin
        if (user.getRole() == UserRole.ADMIN) {
            Token token = Token.builder()
                    .token(tokenStr)
                    .user(user)
                    .createdAt(LocalDateTime.now())
                    .expiresAt(LocalDateTime.now().plusHours(8)) // configurable
                    .revoked(false)
                    .build();
            tokenRepository.save(token);
        }

        // ✅ Utiliser le builder Lombok
        return LoginResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .token(tokenStr)
                .imageBase64(user.getImageBase64())
                .message("Connexion réussie")
                .build();
    }


    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public void deleteUser(Long id) {
        User user = getUserById(id);
        userRepository.delete(user);
    }

    /** Tous les CADRE d’un département. */
    public List<User> getCadresByDepartment(Long departmentId) {
        return userRepository.findByRoleAndDepartments_Id(UserRole.Cadre, departmentId);
    }

    /** "Trainers" par département : ici Cadre + Formateur (adapte selon tes rôles). */
    public List<User> getTrainersByDepartment(Long departmentId) {
        return userRepository.findTrainersByDepartment(
                departmentId,
                List.of(UserRole.Cadre, UserRole.Formateur) // remplace si besoin
        );
    }

    public Long getCadreCount() {
        return userRepository.countByRole(UserRole.Cadre);
    }

    @Override
    public ActiveUsersStatsDTO getActiveUsersStats(int hours) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime since = now.minusHours(hours);

        // période précédente (pour la variation)
        LocalDateTime prevEnd = since;
        LocalDateTime prevStart = prevEnd.minusHours(hours);

        long current = userRepository.countByActiveTrueAndLastSeenAfter(since);
        long previous = userRepository.countByActiveTrueAndLastSeenBetween(prevStart, prevEnd);

        double change;
        if (previous == 0) {
            change = (current > 0) ? 100.0 : 0.0; // évite division par zéro
        } else {
            change = ((double)(current - previous) / (double) previous) * 100.0;
        }

        return new ActiveUsersStatsDTO(current, Math.round(change * 10.0) / 10.0); // arrondi 0.1%
    }


    public User save(User user) {
        return userRepository.save(user);
    }

    public String resetPassword(Long userId) {
        User user = getUserById(userId);

        // Générer un mot de passe aléatoire clair
        String newPassword = UUID.randomUUID().toString().substring(0, 8);

        // Encoder et sauvegarder
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        return newPassword; // ⚠️ retour clair UNIQUEMENT pour admin
    }

}
