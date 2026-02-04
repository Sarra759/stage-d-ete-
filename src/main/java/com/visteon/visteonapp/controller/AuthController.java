package com.visteon.visteonapp.controller;

import com.visteon.visteonapp.dto.*;
import com.visteon.visteonapp.entities.*;
import com.visteon.visteonapp.repositories.*;
import com.visteon.visteonapp.security.JwtUtils;
import com.visteon.visteonapp.services.EmailService;
import com.visteon.visteonapp.services.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final UserService userService;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final CategoryRepository categoryRepository;
    private final LigneRepository ligneRepository;
    private final TokenRepository tokenRepository;
    private final Path fileLocation = Paths.get("uploads").toAbsolutePath().normalize();
    private final JwtUtils jwtUtils;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        try {
            // 1) Validation minimale
            if (user.getName() == null || user.getEmail() == null || user.getPassword() == null) {
                return ResponseEntity.badRequest().body("Name, email and password are required.");
            }
            // 2) Extraire les IDs (null-safe)
            List<Long> departmentIds = (user.getDepartments() == null || user.getDepartments().isEmpty())
                    ? Collections.emptyList()
                    : user.getDepartments().stream()
                    .map(Department::getId)
                    .filter(id -> id != null)
                    .collect(Collectors.toList());

            List<Long> categoryIds = (user.getCategories() == null || user.getCategories().isEmpty())
                    ? Collections.emptyList()
                    : user.getCategories().stream()
                    .map(Category::getId)
                    .filter(id -> id != null)
                    .collect(Collectors.toList());

            List<Long> lineIds = (user.getLines() == null || user.getLines().isEmpty())
                    ? Collections.emptyList()
                    : user.getLines().stream()
                    .map(Ligne::getId)
                    .filter(id -> id != null)
                    .collect(Collectors.toList());

            // 3) Appeler le service avec le bon ordre et types
            User savedUser = userService.register(
                    user.getName(),
                    user.getEmail(),
                    user.getPassword(),
                    user.getRole(),
                    departmentIds,
                    categoryIds,
                    lineIds,
                    user.getImageBase64()
            );

            // 4) Ne plus renvoyer les mots de passe au front
            savedUser.setPassword(null);

            // 5) Retour
            return ResponseEntity.status(HttpStatus.CREATED).body(savedUser);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Erreur lors de l'inscription : " + e.getMessage());
        }
    }
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            LoginResponse response = userService.login(request);
            return ResponseEntity.ok(response);
        } catch (UsernameNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User Not Found");
        } catch (BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Incorrect password");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Login error: " + e.getMessage());
        }
    }

    @PostMapping("/logout/{userId}")
    public ResponseEntity<Map<String, String>> logout(
            @PathVariable Long userId,
            @RequestHeader("Authorization") String authHeader) {
        try {
            User user = userService.getUserById(userId);
            user.setActive(false);
            user.setLastSeen(LocalDateTime.now());
            userRepository.save(user);

            if (user.getRole() == UserRole.ADMIN && authHeader != null && authHeader.startsWith("Bearer ")) {
                String jwt = authHeader.substring(7);
                tokenRepository.findByToken(jwt).ifPresent(token -> {
                    token.setRevoked(true);
                    tokenRepository.save(token);
                });
            }

            // ✅ renvoyer un objet JSON {"message":"Déconnexion réussie."}
            Map<String, String> resp = new HashMap<>();
            resp.put("message", "Déconnexion réussie.");
            return ResponseEntity.ok(resp);

        } catch (Exception e) {
            Map<String, String> resp = new HashMap<>();
            resp.put("error", "Utilisateur non trouvé.");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(resp);
        }
    }


    @GetMapping("/users/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(user);
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserInfoDTO>> getAllUsers() {
        List<User> users = userService.getAllUsers(); // ✅ appel service
        List<UserInfoDTO> dtos = users.stream().map(user -> UserInfoDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .active(user.isActive())
                .lastSeen(user.getLastSeen())
                .imageBase64(user.getImageBase64())
                .departments(user.getDepartments().stream().map(Department::getName).collect(Collectors.toSet()))
                .categories(user.getCategories().stream().map(Category::getName).collect(Collectors.toSet()))
                .lignes(user.getLines().stream().map(Ligne::getNom).collect(Collectors.toSet()))
                .build()
        ).toList();
        return ResponseEntity.ok(dtos);
    }


    @DeleteMapping("/admin/users/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        userRepository.delete(user);
        return ResponseEntity.ok("User deleted successfully.");
    }

    @GetMapping("/role/{role}")
    public List<User> getUsersByRole(@PathVariable UserRole role) {
        return userRepository.findByRole(role);
    }

    @GetMapping("/trainers-by-department/{departmentId}")
    public ResponseEntity<List<User>> getTrainersByDepartment(@PathVariable Long departmentId) {
        List<User> trainers = userService.getTrainersByDepartment(departmentId);
        return ResponseEntity.ok(trainers);
    }
    @GetMapping("/count/cadres")
    public ResponseEntity<Long> getCadreCount() {
        return ResponseEntity.ok(userService.getCadreCount());
    }


    @GetMapping("/count/formateurs")
    public long countFormateurs() {
        return userRepository.countByRole(UserRole.Formateur);
    }

    // AuthController.java

    @GetMapping("/filter")
    public ResponseEntity<?> filterOperators(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false, name = "lineId") Long singleLineId, // compat' ancien FE
            @RequestParam(required = false) List<Long> lineIds,                 // ✅ nouveau param multi
            @RequestParam(required = false) String role
    ) {
        // normalisation rôle (inchangé)
        UserRole roleEnum = null;
        if (role != null && !role.isBlank()) {
            for (UserRole r : UserRole.values()) {
                if (r.name().equalsIgnoreCase(role)) { roleEnum = r; break; }
            }
            if (roleEnum == null) {
                String allowed = java.util.Arrays.stream(UserRole.values())
                        .map(Enum::name).collect(java.util.stream.Collectors.joining(", "));
                return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                        .body("Role inconnu: '" + role + "'. Possibles: " + allowed);
            }
        }

        // ✅ fusion / fallback : si lineIds est vide ou null, on prend singleLineId
        List<Long> effectiveLineIds = (lineIds != null && !lineIds.isEmpty())
                ? lineIds
                : (singleLineId != null ? java.util.List.of(singleLineId) : null);

        log.info("[/api/auth/filter] IN deptId={} catId={} lineIds={} (singleLineId={}) role={}",
                departmentId, categoryId, effectiveLineIds, singleLineId, roleEnum);

        try {
            List<User> result = userRepository.searchUsersMulti(
                    departmentId, categoryId, effectiveLineIds, roleEnum);

            log.info("[/api/auth/filter] OUT -> {} users", result.size());
            return ResponseEntity.ok(result);
        } catch (Exception ex) {
            log.error("[/api/auth/filter] ERROR", ex);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Search failed: " + ex.getMessage());
        }
    }

    @GetMapping("/cadres/department/{departmentId}")
    public ResponseEntity<List<User>> getCadresByDepartment(@PathVariable Long departmentId) {
        List<User> cadres = userService.getCadresByDepartment(departmentId);
        return ResponseEntity.ok(cadres);
    }

    @GetMapping("/stats/active")
    public ResponseEntity<ActiveUsersStatsDTO> getActiveStats(@RequestParam(defaultValue = "24") int hours) {
        return ResponseEntity.ok(userService.getActiveUsersStats(hours));
    }
    // AuthController.java
    @PostMapping("/presence/ping/{userId}")
    public ResponseEntity<Void> ping(@PathVariable Long userId) {
        User u = userService.getUserById(userId);
        u.setLastSeen(LocalDateTime.now());
        System.out.println("PING reçu pour userId=" + userId);
        u.setActive(true); // optionnel si tu veux garder ce flag
        userRepository.save(u);
        return ResponseEntity.ok().build();
    }

// ADD AT THE BOTTOM OF AuthController.java

    // ✅ Create an operator

    // ✅ List all operators
    @GetMapping("/operators")
    public ResponseEntity<List<UserInfoDTO>> getAllOperators() {
        List<User> ops = userRepository.findByRole(UserRole.Operateur);
        List<UserInfoDTO> dtos = ops.stream().map(this::toDto).toList();
        return ResponseEntity.ok(dtos);
    }

    // ---- helper to keep mapping in one place (reuse logic from /users)
    private UserInfoDTO toDto(User user) {
        return UserInfoDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .imageBase64(user.getImageBase64())
                .departments(user.getDepartments().stream().map(Department::getName).collect(java.util.stream.Collectors.toSet()))
                .categories(user.getCategories().stream().map(Category::getName).collect(java.util.stream.Collectors.toSet()))
                .lignes(user.getLines().stream().map(Ligne::getNom).collect(java.util.stream.Collectors.toSet()))
                .build();
    }


    @PostMapping("/upload/{userId}")
    public ResponseEntity<?> uploadFile(@PathVariable Long userId,
                                        @RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("File is empty.");
            }

            // 📂 Répertoire de stockage (si pas encore créé)
            Path fileLocation = Paths.get("uploads").toAbsolutePath().normalize();
            Files.createDirectories(fileLocation);

            // 🔹 Nom unique
            String filename = System.currentTimeMillis() + "_" + file.getOriginalFilename();
            Path targetLocation = fileLocation.resolve(filename);

            // 🔹 Sauvegarde physique du fichier
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            // 🔹 Mise à jour user (on stocke juste le nom du fichier dans la DB)
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            user.setImageBase64(filename); // ⚠️ pas base64, juste le nom du fichier
            userRepository.save(user);

            return ResponseEntity.ok(Map.of(
                    "filename", filename,
                    "url", "/files/" + filename
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Upload failed: " + e.getMessage());
        }
    }
    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(
            @PathVariable Long id,
            @RequestBody UpdateUserRequest req
    ) {
        return userRepository.findById(id).map(user -> {
            if (req.getName() != null) user.setName(req.getName());
            if (req.getEmail() != null) user.setEmail(req.getEmail());
            if (req.getImageBase64() != null && !req.getImageBase64().isBlank()) {
                user.setImageBase64(req.getImageBase64());
            }

            if (req.getPassword() != null && !req.getPassword().isBlank()) {
                user.setPassword(passwordEncoder.encode(req.getPassword()));
            }

            if (req.getDepartmentIds() != null) {
                var departments = new HashSet<>(departmentRepository.findAllById(req.getDepartmentIds()));
                user.setDepartments(departments);
            }
            if (req.getCategoryIds() != null) {
                var categories = new HashSet<>(categoryRepository.findAllById(req.getCategoryIds()));
                user.setCategories(categories);
            }
            if (req.getLineIds() != null) {
                var lignes = new HashSet<>(ligneRepository.findAllById(req.getLineIds()));
                user.setLines(lignes);
            }

            userRepository.save(user);

            // ✅ Mail avec mention de l’administrateur
            StringBuilder body = new StringBuilder();
            body.append("Bonjour ").append(user.getName()).append(",\n\n")
                    .append("Votre compte opérateur a été mis à jour avec succès par l’administrateur.\n\n")
                    .append("Email : ").append(user.getEmail()).append("\n");

            if (req.getPassword() != null && !req.getPassword().isBlank()) {
                body.append("Nouveau mot de passe : ").append(req.getPassword()).append("\n");
            }

            body.append("\nSi vous n’êtes pas à l’origine de ce changement, veuillez contacter l’administrateur.");

            emailService.sendSimpleMessage(
                    MailBoddy.builder()
                            .to(user.getEmail())
                            .subject("Mise à jour de votre compte opérateur")
                            .text(body.toString())
                            .build()
            );

            return ResponseEntity.ok(Map.of("message", "Utilisateur mis à jour et email envoyé"));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }


    @PostMapping("/admin/users/{id}/reset-password")
    public ResponseEntity<?> resetPassword(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Token manquant");
        }

        String jwt = authHeader.substring(7);
        String role = jwtUtils.extractSingleRole(jwt); // ✅ utilisation correcte

        if (!"ADMIN".equalsIgnoreCase(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Accès refusé");
        }

        User user = userService.getUserById(id);
        // 🔹 Générer un mot de passe temporaire
        String newPass = UUID.randomUUID().toString().substring(0, 8);
        // 🔹 Mettre à jour le mot de passe (hashé)
        user.setPassword(passwordEncoder.encode(newPass));
        userRepository.save(user);

        // 🔹 Envoyer mail à l’utilisateur
        String loginUrl = "http://localhost:4200/login"; // ⚡ ou ton domaine déployé

        String body = "Bonjour " + user.getName() + ",\n\n" +
                "Votre mot de passe pour accéder à la plateforme VeLearning (Visteon) a été réinitialisé avec succès.\n\n" +
                "👉 Nouveau mot de passe : " + newPass + "\n\n" +
                "Vous pouvez maintenant vous connecter en cliquant sur le lien ci-dessous :\n" +
                loginUrl + "\n\n" +
                "⚠️ Pour des raisons de sécurité, pensez à changer ce mot de passe après votre première connexion.\n\n" +
                "Cordialement,\n" +
                "L’équipe VeLearning / Visteon Platform";

        emailService.sendSimpleMessage(
                MailBoddy.builder()
                        .to(user.getEmail())
                        .subject("🔑 Réinitialisation de votre mot de passe - VeLearning")
                        .text(body)
                        .build()
        );

        // 🔹 Retourner le nouveau mot de passe seulement à l’admin
        Map<String, Object> resp = new HashMap<>();
        resp.put("userId", user.getId());
        resp.put("newPassword", newPass);

        return ResponseEntity.ok(resp);
    }

    @PostMapping("/operators")
    public ResponseEntity<?> createOperator(@RequestBody CreateOperatorRequest req) {
        if (req.getName() == null || req.getEmail() == null || req.getPassword() == null) {
            return ResponseEntity.badRequest().body("Name, email and password are required.");
        }

        var saved = userService.register(
                req.getName(),
                req.getEmail(),
                req.getPassword(),   // ⚡ l’admin fournit le mot de passe
                UserRole.Operateur,
                req.getDepartmentIds(),
                req.getCategoryIds(),
                req.getLineIds(),
                req.getImageBase64()
        );

        // 🔹 URL de connexion (à changer si tu déploies en production)
        String loginUrl = "http://localhost:4200/login";

        // ⚡ Envoi d’un email avec login + mot de passe + lien de connexion
        emailService.sendSimpleMessage(
                MailBoddy.builder()
                        .to(saved.getEmail())
                        .subject("Création de votre compte opérateur - VeLearning")
                        .text("Bonjour " + saved.getName() + ",\n\n" +
                                "Votre compte opérateur a été créé avec succès sur la plateforme VeLearning.\n\n" +
                                "👉 Identifiant (email) : " + saved.getEmail() + "\n" +
                                "👉 Mot de passe : " + req.getPassword() + "\n\n" +
                                "Vous pouvez vous connecter dès maintenant via ce lien :\n" +
                                loginUrl + "\n\n" +
                                "⚠️ Pour des raisons de sécurité, pensez à changer votre mot de passe après la première connexion.\n\n" +
                                "Cordialement,\n" +
                                "L’équipe VeLearning / Visteon Platform")
                        .build()
        );

        // Ne pas exposer le mot de passe hashé dans la réponse
        saved.setPassword(null);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "Opérateur créé. Un email a été envoyé avec ses identifiants et le lien de connexion."));
    }


    @PostMapping("/users/{id}/change-password")
    public ResponseEntity<?> changePassword(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload
    ) {
        try {
            String oldPassword = payload.get("oldPassword");
            String newPassword = payload.get("newPassword");
            String confirmPassword = payload.get("confirmPassword");

            // 🔹 Vérification des champs
            if (oldPassword == null || newPassword == null || confirmPassword == null) {
                return ResponseEntity.badRequest().body("Tous les champs sont obligatoires.");
            }

            if (!newPassword.equals(confirmPassword)) {
                return ResponseEntity.badRequest().body("La confirmation du mot de passe ne correspond pas.");
            }

            // 🔹 Récupérer l'utilisateur
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé."));

            // 🔹 Vérifier ancien mot de passe
            if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Ancien mot de passe incorrect.");
            }

            // 🔹 Mettre à jour avec le nouveau mot de passe encodé
            user.setPassword(passwordEncoder.encode(newPassword));
            userRepository.save(user);

            return ResponseEntity.ok(Map.of("message", "Mot de passe changé avec succès."));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur lors du changement de mot de passe : " + e.getMessage());
        }
    }


}
