package com.visteon.visteonapp.services;

import com.visteon.visteonapp.dto.*;
import com.visteon.visteonapp.entities.*;
import com.visteon.visteonapp.repositories.*;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FormationService {

    private final FormationRepository formationRepository;
    private final UserRepository      userRepository;
    private  final LigneRepository ligneRepository;
    private final NotificationService notificationService;
    private final ActionHistoryService historyService; // ✅ ajouté

    /* ----------------------------------------------------- */
    /* 1) Création                                            */
    /* ----------------------------------------------------- */

    private final DepartmentRepository departmentRepository; // 👈
    private final CategoryRepository categoryRepository;     // 👈

    @Transactional
    public Formation createFormation(CreateFormationRequest req, Long currentUserId) {
        User current = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur courant introuvable"));

        User animateur;

        if (current.getRole().equals(UserRole.ADMIN)) {
            // Admin doit choisir un formateur
            if (req.formateurId() == null) {
                throw new RuntimeException("Admin doit sélectionner un formateur");
            }

            animateur = userRepository.findById(req.formateurId())
                    .orElseThrow(() -> new RuntimeException("Formateur introuvable"));

            // Vérifie que le formateur choisi est bien CADRE ou FORMATEUR
            if (!(animateur.getRole().equals(UserRole.Cadre) || animateur.getRole().equals(UserRole.Formateur))) {
                throw new RuntimeException("Le formateur choisi doit avoir le rôle CADRE ou FORMATEUR");
            }

        } else {
            // Si c’est un Cadre/Formateur qui crée → il devient le formateur automatiquement
            animateur = current;
        }



        if (req.visibleTo() == null || req.visibleTo().isEmpty()) {
            throw new IllegalArgumentException("visibleTo obligatoire");
        }

        Formation f = new Formation();
        f.setTitle(req.title());
        f.setDescription(req.description());
        f.setCreatedBy(current);
        f.setFormateur(animateur);
        f.setVisibleTo(req.visibleTo());
        f.setImageBase64(req.imageBase64());

        // Department & Category
        if (req.departmentId() != null) {
            var dept = departmentRepository.findById(req.departmentId())
                    .orElseThrow(() -> new RuntimeException("Department introuvable"));
            f.setDepartment(dept);
        }
        if (req.categoryId() != null) {
            var cat = categoryRepository.findById(req.categoryId())
                    .orElseThrow(() -> new RuntimeException("Category introuvable"));
            f.setCategory(cat);
        }

        //  CHARGER ET ASSOCIER LES LIGNES AVANT LE SAVE
        if (req.lineIds() != null && !req.lineIds().isEmpty()) {
            var lignes = new HashSet<>(ligneRepository.findAllById(req.lineIds()));
            if (lignes.size() != req.lineIds().size()) {
                throw new IllegalArgumentException("Certaines lignes n'existent pas");
            }
            f.setLines(lignes);
        }

        if (req.publishNow()) {
            if (current.getRole() == UserRole.ADMIN) {
                // 👉 Admin publie directement
                f.setPublished(true);
                f.setStatus(FormationStatus.PUBLISHED);
            } else {
                // 👉 Cadre / Formateur → en attente d'approbation
                f.setPublished(false);
                f.setStatus(FormationStatus.PENDING);
            }
        } else {
            // 👉 Dans tous les cas : brouillon
            f.setPublished(false);
            f.setStatus(FormationStatus.DRAFT);
        }

        // 👉 maintenant on sauvegarde
        Formation saved = formationRepository.save(f);

        historyService.logAction(
                current,
                "CREATE",
                "Création de la formation : " + saved.getTitle(),
                saved.getId(),
                "Formation",
                saved.getTitle()
        );

        if (current.getRole() == UserRole.Cadre || current.getRole() == UserRole.Formateur) {
            historyService.logAction(
                    current,
                    "PENDING",
                    "Formation en attente d’approbation par un administrateur : " + saved.getTitle(),
                    saved.getId(),
                    "Formation",
                    saved.getTitle()
            );
        }

        // Notification aux admins si créateur non-admin
        if ((current.getRole() == UserRole.Cadre || current.getRole() == UserRole.Formateur)
                && req.publishNow()) {

            int count = notificationService.notifyAdmins(
                    current.getName()
                            + " a proposé une nouvelle formation : "
                            + (saved.getTitle() != null ? saved.getTitle() : "—")
                            + ". Veuillez l'accepter ou la refuser.",
                    current, saved.getId(), saved.getTitle()
            );
            org.slf4j.LoggerFactory.getLogger(getClass())
                    .info("[createFormation] notifications_created={}", count);
        }

        return saved;
    }


    private void sendNotificationToAdmins(User current, Formation saved) {
        String title = saved.getTitle();
        String msg = current.getName()
                + " a proposé une nouvelle formation : " + (title != null ? title : "—")
                + ". Veuillez l'accepter ou la refuser.";
        // 👇 on passe l'id ET le titre
        notificationService.notifyAdmins(msg, current, saved.getId(), title);
    }
    /* ----------------------------------------------------- */
    /* 2) Mapping → DTO                                       */
    /* ----------------------------------------------------- */
    private FormationDTO mapToDTO(Formation f) {
        var dept = f.getDepartment();
        var cat  = f.getCategory();

        var lines = (f.getLines() == null) ? List.<Ligne>of() : new java.util.ArrayList<>(f.getLines());

        List<Long> lineIds = lines.stream().map(Ligne::getId).toList();
        List<String> lineNames = lines.stream().map(Ligne::getNom).toList();
        return FormationDTO.builder()
                .id(f.getId())
                .title(f.getTitle())
                .description(f.getDescription())
                .imageBase64(f.getImageBase64())

                .departmentId(dept != null ? dept.getId() : null)
                .departmentName(dept != null ? dept.getName() : null)

                .categoryId(cat != null ? cat.getId() : null)
                .categoryName(cat != null ? cat.getName() : null)

                .lineIds(lineIds)
                .lineNames(lineNames)

                .createdAt(f.getCreatedAt())
                .formateurId(f.getFormateurId())
                .status(f.getStatus() != null ? f.getStatus().name() : null)
                .published(f.isPublished() || f.getStatus() == FormationStatus.PENDING) // 👈
                .visibleTo(f.getVisibleTo() != null ? f.getVisibleTo().stream().map(Enum::name).toList() : List.of())
                .formateurName(f.getFormateur() != null ? f.getFormateur().getName() : "—")
                .createdByName(f.getCreatedBy() != null ? f.getCreatedBy().getName() : "—")
                .formateurImage(f.getFormateur() != null ? f.getFormateur().getImageBase64() : null)
                .createdById(f.getCreatedBy() != null ? f.getCreatedBy().getId() : null)
                .build();
    }

    // dans la même classe
    private String lineGetLabelHere(Ligne l) {
        return l != null ? l.getNom() : null; // si Ligne a bien un champ name
    }



    /* ----------------------------------------------------- */
    /* 3) Lecture                                            */
    /* ----------------------------------------------------- */

    public List<FormationDTO> getAllFormationDTOs() {
        return formationRepository.findAll().stream()
                .map(this::mapToDTO)
                .toList();
    }

    // ⚠️ on passe maintenant des IDs (le repo a été migré vers Department/Category/Ligne entités)
    public List<FormationDTO> getFormationsByDepartment(Long departmentId) {
        return formationRepository.findByDepartment_Id(departmentId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    public List<FormationDTO> getFormationsByDepartmentAndCategory(Long departmentId,
                                                                   Long categoryId) {
        return formationRepository.findByDepartment_IdAndCategory_Id(departmentId, categoryId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    public List<FormationDTO> getFormationsByVisibleTo(UserRole role) {
        if (role == UserRole.ADMIN) {
            return formationRepository.findAll()
                    .stream()
                    .map(this::mapToDTO)
                    .toList();
        }
        // ✅ Non-admin → ne voir que les publiées
        return formationRepository.findByVisibleTo(role)
                .stream()
                .filter(Formation::isPublished)
                .map(this::mapToDTO)
                .toList();
    }

    public void approveFormation(Long formationId, Long notifId, Long actorId) {
        Formation f = formationRepository.findById(formationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "La formation n’est plus disponible ou a été supprimée."));

        if (f.isPublished()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette formation est déjà publiée.");
        }

        f.setPublished(true);
        f.setStatus(FormationStatus.PUBLISHED);
        formationRepository.save(f);

// LOG HISTORIQUE
        User actor = userRepository.findById(actorId).orElseThrow();
        historyService.logAction(
                actor,
                "APPROVE",
                "Formation approuvée : " + f.getTitle(),
                f.getId(),
                "Formation",
                f.getTitle()
        );
        // notifications "audience" (inchangé)
        List<User> targets = getUsersByFormationCriteria(formationId);
        notificationService.notifyUsers(
                targets,
                "Nouvelle formation publiée : " + f.getTitle(),
                f.getCreatedBy() != null ? f.getCreatedBy().getName() : null,
                f.getCreatedBy() != null ? f.getCreatedBy().getImageBase64() : null
        );
        if (f.getCreatedBy() != null) {
            notificationService.notifyUser(
                    f.getCreatedBy(),
                    "Votre formation \"" + f.getTitle() + "\" a été approuvée et publiée."
            );
        }

        // 🔹 2. Historique côté créateur
        if (f.getCreatedBy() != null) {
            historyService.logAction(
                    f.getCreatedBy(),
                    "APPROVED_BY_ADMIN",
                    "Votre formation a été approuvée et publiée : " + f.getTitle(),
                    f.getId(),
                    "Formation",
                    f.getTitle()
            );
        }
        // 👇 marquer la notif admin comme "APPROVED"
        String actorName = (actorId != null)
                ? userRepository.findById(actorId).map(User::getName).orElse("Admin")
                : "Admin";
        if (notifId != null) {
            notificationService.resolveOne(notifId, ReviewStatus.APPROVED, actorName, null, f.getTitle());
        } else {
            notificationService.resolveAllForFormation(formationId, ReviewStatus.APPROVED, actorName, null, f.getTitle());
        }
    }

    public void rejectFormation(Long formationId, String reason, Long notifId, Long actorId) {
        Formation f = formationRepository.findById(formationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "La formation n’existe plus (déjà supprimée ou introuvable)."));

        if (f.isPublished()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cette formation est déjà publiée et ne peut pas être refusée.");
        }


        String title = f.getTitle();
        Long fId = f.getId();
        User creator = f.getCreatedBy();
        User actor = userRepository.findById(actorId).orElseThrow();
        f.setPublished(false);
        f.setStatus(FormationStatus.REJECTED);

        formationRepository.delete(f);

        historyService.logAction(
                actor,
                "REJECT",
                "Formation rejetée : " + title,
                fId,
                "Formation",
                title

        );
        if (creator != null) {
            String msg = "Votre formation \"" + title + "\" a été refusée"
                    + ((reason != null && !reason.isBlank()) ? " : " + reason : ".");
            notificationService.notifyUser(creator, msg);
        }
        // 👇 marquer la notif admin comme "REJECTED"
        String actorName = (actorId != null)
                ? userRepository.findById(actorId).map(User::getName).orElse("Admin")
                : "Admin";
        if (notifId != null) {
            notificationService.resolveOne(notifId, ReviewStatus.REJECTED, actorName, reason, title);
        } else {
            notificationService.resolveAllForFormation(formationId, ReviewStatus.REJECTED, actorName, reason, title);
        }
    }



    public List<FormationDTO> getFormationsByUser(Long userId) {
        List<Formation> createdByUser = formationRepository.findByCreatedById(userId);
        List<Formation> asFormateur   = formationRepository.findByFormateurId(userId);

        Set<Formation> all = new HashSet<>(createdByUser);
        all.addAll(asFormateur);

        return all.stream().map(this::mapToDTO).toList();
    }

    public List<Formation> getAllFormations()            { return formationRepository.findAll(); }
    public Optional<Formation> getFormationById(Long id) { return formationRepository.findById(id); }
    public long countFormations()                        { return formationRepository.count(); }

    public void deleteFormation(Long id) {
        Formation f = formationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Formation non trouvée : " + id));

        formationRepository.deleteById(id);

        historyService.logAction(
                f.getCreatedBy(),
                "DELETE",
                "Suppression de la formation : " + f.getTitle(),
                f.getId(),
                "Formation",
                f.getTitle()
        );
    }

    @Transactional
    public Formation updateFormationFromDto(Long id, FormationUpdateDTO dto) {
        Formation f = formationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Formation non trouvée"));

        User createdBy = f.getCreatedBy(); // créateur de la formation

        // ✅ Màj simples
        f.setTitle(dto.getTitle());
        f.setDescription(dto.getDescription());
        f.setImageBase64(dto.getImageBase64());

        // ✅ Département
        if (dto.getDepartmentId() != null) {
            var dept = departmentRepository.findById(dto.getDepartmentId())
                    .orElseThrow(() -> new RuntimeException("Département non trouvé"));
            f.setDepartment(dept);
        } else {
            f.setDepartment(null);
        }

        // ✅ Catégorie
        if (dto.getCategoryId() != null) {
            var cat = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new RuntimeException("Catégorie non trouvée"));
            f.setCategory(cat);
        } else {
            f.setCategory(null);
        }

        // ✅ Formateur : Admin peut changer, sinon créateur reste formateur
        if (dto.getFormateurId() != null && createdBy.getRole() == UserRole.ADMIN) {
            var formateur = userRepository.findById(dto.getFormateurId())
                    .orElseThrow(() -> new RuntimeException("Formateur non trouvé"));

            if (!(formateur.getRole() == UserRole.Cadre || formateur.getRole() == UserRole.Formateur)) {
                throw new RuntimeException("Le formateur doit avoir le rôle CADRE ou FORMATEUR");
            }

            f.setFormateur(formateur);
        } else {
            // 👉 si cadre/formateur : on garde le créateur comme formateur
            f.setFormateur(createdBy);
        }

        // ✅ Lignes
        if (dto.getLineIds() != null) {
            List<Long> ids = dto.getLineIds().stream().filter(Objects::nonNull).toList();
            f.setLines(new HashSet<>(ligneRepository.findAllById(ids)));
        } else {
            f.getLines().clear();
        }

        // ✅ Rôles visibles
        if (dto.getVisibleTo() != null) {
            Set<UserRole> roles = dto.getVisibleTo().stream()
                    .filter(Objects::nonNull)
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .map(FormationService::parseRoleFlexible)
                    .collect(Collectors.toCollection(() -> EnumSet.noneOf(UserRole.class)));
            f.setVisibleTo(roles);
        }

        // ✅ Gestion Publication
        if (dto.getPublished() != null && dto.getPublished()) {
            if (createdBy != null && createdBy.getRole() == UserRole.ADMIN) {
                // 👉 Admin publie directement
                f.setPublished(true);
                f.setStatus(FormationStatus.PUBLISHED);
            } else {
                // 👉 Cadre / Formateur → demande d’approbation
                f.setPublished(false);
                f.setStatus(FormationStatus.PENDING);

                // 🔔 Notifier les admins
                notificationService.notifyAdmins(
                        createdBy.getName() + " a demandé la publication de la formation : " + f.getTitle(),
                        createdBy,
                        f.getId(),
                        f.getTitle()
                );
            }
        } else {
            // 👉 Dans tous les cas : Brouillon
            f.setPublished(false);
            f.setStatus(FormationStatus.DRAFT);
        }

        // ✅ Sauvegarde
        Formation updated = formationRepository.save(f);

        // ✅ Historique
        historyService.logAction(
                createdBy,
                "UPDATE",
                "Mise à jour de la formation : " + updated.getTitle(),
                updated.getId(),
                "Formation",
                updated.getTitle()
        );

        return updated;
    }


    private static UserRole parseRoleFlexible(String raw) {
        if (raw == null) throw new IllegalArgumentException("role null");
        String s = raw.trim();
        // match case-insensitive
        return Arrays.stream(UserRole.values())
                .filter(r -> r.name().equalsIgnoreCase(s))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("role inconnu: " + raw));
    }

    public Optional<FormationDTO> getFormationDTOById(Long id) {
        return formationRepository.findById(id).map(this::mapToDTO);
    }

    // version filtrage par IDs (plus simple pour l’API)
    // version filtrage par IDs (plus simple pour l’API)
    public List<FormationDTO> getFormationsByDeptCatLine(Long departmentId,
                                                         Long categoryId,
                                                         Long lineId,
                                                         UserRole role,
                                                         Long userId) {

        List<Formation> source = (departmentId != null && categoryId != null && lineId != null)
                ? formationRepository.findByDepartment_IdAndCategory_IdAndLines_Id(departmentId, categoryId, lineId)
                : formationRepository.findAll();

        return source.stream()
                .filter(f -> departmentId == null ||
                        (f.getDepartment() != null && Objects.equals(f.getDepartment().getId(), departmentId)))
                .filter(f -> categoryId == null ||
                        (f.getCategory() != null && Objects.equals(f.getCategory().getId(), categoryId)))
                .filter(f -> {
                    if (lineId == null) return true;
                    return f.getLines() != null &&
                            f.getLines().stream().anyMatch(l -> Objects.equals(l.getId(), lineId));
                })
                .filter(f -> {
                    if (role == UserRole.ADMIN) return true;
                    if (!f.isPublished() || f.getVisibleTo() == null || !f.getVisibleTo().contains(role)) {
                        return false;
                    }
                    // 👇 filtrage spécifique opérateur
                    if (role == UserRole.Operateur && userId != null) {
                        User user = userRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

                        boolean okDept = (f.getDepartment() == null) ||
                                user.getDepartments().stream()
                                        .anyMatch(d -> Objects.equals(d.getId(), f.getDepartment().getId()));

                        boolean okCat = (f.getCategory() == null) ||
                                user.getCategories().stream()
                                        .anyMatch(c -> Objects.equals(c.getId(), f.getCategory().getId()));

                        boolean okLine = (f.getLines() == null || f.getLines().isEmpty()) ||
                                f.getLines().stream().anyMatch(fl ->
                                        user.getLines().stream().anyMatch(ul -> Objects.equals(ul.getId(), fl.getId()))
                                );

                        return okDept && okCat && okLine;
                    }
                    return true;
                })
                .map(this::mapToDTO)
                .toList();
    }

    /* ----------------------------------------------------- */
    /* 4) Stats / listes                                     */
    /* ----------------------------------------------------- */

    public Map<String, Object> getStatsByRole(UserRole role) {
        Map<String, Object> stats = new HashMap<>();

        List<Formation> formations = (role == UserRole.ADMIN)
                ? formationRepository.findAll()
                : formationRepository.findByVisibleTo(role);

        stats.put("formationCount", formations.size());

        long uniqueAuthors = formations.stream()
                .map(f -> f.getCreatedBy() != null ? f.getCreatedBy().getId() : null)
                .filter(Objects::nonNull)
                .distinct()
                .count();
        stats.put("authorCount", uniqueAuthors);

        long uniqueFormateurs = formations.stream()
                .map(f -> f.getFormateur() != null ? f.getFormateur().getId() : null)
                .filter(Objects::nonNull)
                .distinct()
                .count();
        stats.put("trainerCount", uniqueFormateurs);

        long userCount = userRepository.findAll().stream()
                .filter(u -> u.getRole() == role)
                .count();
        stats.put("userCount", userCount);

        return stats;
    }

    public List<FormationLightDTO> getLightFormationsByUser(Long userId) {
        return formationRepository.findLightByUserId(userId);
    }

    public long countFormationsCreatedByRole(UserRole role) {
        return formationRepository.countByCreatedByRole(role);
    }

    /* ----------------------------------------------------- */
    /* 5) Sélection des utilisateurs (nouveau modèle User)    */
    /*    User ←→ Departments / Categories / Lines (ManyToMany)
    /* ----------------------------------------------------- */
    public List<User> getUsersByFormationCriteria(Long formationId) {
        Formation formation = formationRepository.findById(formationId)
                .orElseThrow(() -> new RuntimeException("Formation introuvable"));

        Department dept = formation.getDepartment();
        Category   cat  = formation.getCategory();

        // ✅ plusieurs lignes
        Set<Long> lineIds = formation.getLines() == null
                ? Set.of()
                : formation.getLines().stream().map(Ligne::getId).collect(Collectors.toSet());

        Set<UserRole> roles = formation.getVisibleTo();

        Long creatorId   = formation.getCreatedBy()  != null ? formation.getCreatedBy().getId()  : null;
        Long formateurId = formation.getFormateur()  != null ? formation.getFormateur().getId()  : null;

        return userRepository.findAll().stream()
                .filter(user -> !Objects.equals(user.getId(), creatorId))
                .filter(user -> !Objects.equals(user.getId(), formateurId))
                .filter(user -> user.getRole() != null && roles != null && roles.contains(user.getRole()))
                .filter(user -> {
                    boolean okDept = (dept == null) || user.getDepartments().stream()
                            .anyMatch(d -> Objects.equals(d.getId(), dept.getId()));

                    boolean okCat = (cat == null) || user.getCategories().stream()
                            .anyMatch(c -> Objects.equals(c.getId(), cat.getId()));

                    // ✅ au moins une ligne en commun, ou pas de ligne sur la formation
                    boolean okLine = lineIds.isEmpty() || user.getLines().stream()
                            .anyMatch(l -> lineIds.contains(l.getId()));

                    return okDept && okCat && okLine;
                })
                .toList();
    }

    public List<UserLightDTO> getUsersByFormationCriteriaDTO(Long formationId) {
        return getUsersByFormationCriteria(formationId).stream()
                .map(u -> new UserLightDTO(
                        u.getId(),
                        u.getName(),
                        u.getEmail(),
                        u.getRole() != null ? u.getRole().name() : null
                ))
                .toList();
    }
    public long countCreatedByRole(UserRole role) {
        return formationRepository.countByCreatorRole(role);
    }

    public Optional<FormationPreviewDTO> getFormationPreviewById(Long id) {
        return formationRepository.findById(id).map(f -> {
            String deptName = f.getDepartment() != null ? f.getDepartment().getName() : null;
            String catName = f.getCategory() != null ? f.getCategory().getName() : null;
            List<String> lines = f.getLines() != null
                    ? f.getLines().stream().map(Ligne::getNom).toList()
                    : List.of();
            String formateurName = f.getFormateur() != null ? f.getFormateur().getName() : null;
            Set<UserRole> visibleRoles = f.getVisibleTo(); // 👈 récupère les rôles

            return new FormationPreviewDTO(
                    f.getId(),
                    f.getTitle(),
                    f.getDescription(),
                    deptName,
                    catName,
                    lines,
                    formateurName,
                    visibleRoles // 👈 passe les rôles au DTO
            );
        });
    }


    public List<FormationDTO> getPublishedFormations() {
        return formationRepository.findAll().stream()
                .filter(Formation::isPublished)   // ✅ on garde seulement les publiées
                .map(this::mapToDTO)
                .toList();
    }


    public List<FormationDTO> getFormationsByVisibleTo(UserRole role, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        if (role == UserRole.ADMIN) {
            return formationRepository.findAll()
                    .stream()
                    .map(this::mapToDTO)
                    .toList();
        }

        if (role == UserRole.Cadre) {
            // 👉 Cadre voit toutes les formations publiées pour ce rôle
            return formationRepository.findByVisibleTo(role)
                    .stream()
                    .filter(Formation::isPublished)
                    .map(this::mapToDTO)
                    .toList();
        }

        if (role == UserRole.Operateur) {
            // 👉 Opérateur → filtrage strict (Dept / Catégorie / Ligne)
            return formationRepository.findByVisibleTo(role)
                    .stream()
                    .filter(Formation::isPublished)
                    .filter(f -> {
                        boolean okDept = (f.getDepartment() == null) ||
                                user.getDepartments().stream()
                                        .anyMatch(d -> Objects.equals(d.getId(), f.getDepartment().getId()));

                        boolean okCat = (f.getCategory() == null) ||
                                user.getCategories().stream()
                                        .anyMatch(c -> Objects.equals(c.getId(), f.getCategory().getId()));

                        boolean okLine = (f.getLines() == null || f.getLines().isEmpty()) ||
                                user.getLines().stream()
                                        .anyMatch(l -> f.getLines().stream()
                                                .anyMatch(fl -> Objects.equals(fl.getId(), l.getId())));

                        return okDept && okCat && okLine;
                    })
                    .map(this::mapToDTO)
                    .toList();
        }

        return List.of(); // autres rôles
    }

}
