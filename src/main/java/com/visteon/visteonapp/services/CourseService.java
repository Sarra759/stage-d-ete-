package com.visteon.visteonapp.services;

import com.visteon.visteonapp.dto.AccessEventDTO;
import com.visteon.visteonapp.dto.CourseDTO;
import com.visteon.visteonapp.dto.PlannedAccessDTO;
import com.visteon.visteonapp.entities.*;
import com.visteon.visteonapp.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class CourseService {
    private final CourseRepository courseRepository;
    private final FormationRepository formationRepository;
    private final UserRepository userRepository;
    private final SectionRepository sectionRepository;

    private final CourseAccessRepository courseAccessRepository;
    public Course addCourse(Long formationId, Course course) {
        if (course.getSection() == null || course.getSection().getId() == null) {
            throw new RuntimeException("Section manquante pour le cours.");
        }
        Section section = sectionRepository.findById(course.getSection().getId())
                .orElseThrow(() -> new RuntimeException("Section introuvable"));

        if (!section.getFormation().getId().equals(formationId)) {
            throw new RuntimeException("⚠️ Cette section n'appartient pas à la formation donnée.");
        }

        course.setSection(section);
        return courseRepository.save(course);
    }
    public List<CourseDTO> getCoursesByFormation(Long formationId) {
        List<Section> sections = sectionRepository.findByFormationId(formationId);
        return sections.stream()
                .flatMap(section -> section.getCourses().stream())
                .map(CourseDTO::new)
                .toList();
    }


    // CourseService.java (garde le reste inchangé)
    public List<CourseDTO> getVisibleCoursesForUser(Long formationId, Long userId, String role) {
        var formation = formationRepository.findById(formationId)
                .orElseThrow(() -> new RuntimeException("Formation not found"));

        String r = role == null ? "" : role.trim().toUpperCase();

        boolean isCreator = formation.getCreatedBy() != null
                && Objects.equals(formation.getCreatedBy().getId(), userId);
        boolean isFormateur = Objects.equals(formation.getFormateurId(), userId);
        boolean isAdmin = "ADMIN".equals(r);
        boolean isCadre = "CADRE".equals(r);
        boolean isOperateur = "OPERATEUR".equals(r);

        boolean isPrivileged = isCreator || isFormateur || isAdmin;

        return courseRepository.findVisibleCoursesOptimized(
                formationId,
                userId,
                isPrivileged,
                isCadre,
                isOperateur
        );
    }



    public void grantAccess(Long courseId, Long userId, LocalDateTime plannedDate) {
        System.out.println(">>> Tentative d’accès : courseId = " + courseId + ", userId = " + userId);

        boolean alreadyExists = courseAccessRepository.existsByCourseIdAndUserId(courseId, userId);
        if (alreadyExists) {
            System.out.println(">>> Déjà existant");
            return;
        }

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found: " + courseId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));

        CourseAccess access = new CourseAccess();
        access.setCourse(course);
        access.setUser(user);
        access.setPlannedAccessDate(plannedDate); // ✅ on enregistre la date ici


        courseAccessRepository.save(access);
        System.out.println(">>> Accès sauvegardé !");
    }



    public void toggleVisibility(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        course.setVisibleByFormateurOnly(!course.isVisibleByFormateurOnly());
        courseRepository.save(course);
    }

    public int calculateUserProgress(Long formationId, Long userId) {
        // Cours attribués (IDs)
        List<Long> assignedIds = courseAccessRepository.findAssignedCourseIds(formationId, userId);

        if (assignedIds.isEmpty()) return 0;

        // Exclure ceux visibles formateur-only
        List<Long> assignedVisibleIds = courseRepository.findAllById(assignedIds).stream()
                .filter(c -> !c.isVisibleByFormateurOnly())
                .map(Course::getId)
                .toList();

        if (assignedVisibleIds.isEmpty()) return 0;

        // Cours réellement consultés (IDs)
        List<Long> viewedIds = courseAccessRepository.findViewedCourseIds(formationId, userId);

        long viewedCount = assignedVisibleIds.stream().filter(viewedIds::contains).count();

        return (int) Math.round((viewedCount * 100.0) / assignedVisibleIds.size());
    }




    public int calculateGlobalProgress(Long formationId) {
        Formation formation = formationRepository.findById(formationId)
                .orElseThrow(() -> new RuntimeException("Formation not found"));

        // 🔹 Tous les utilisateurs qui devraient suivre la formation (cadres + opérateurs)
        List<User> expectedUsers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == UserRole.Cadre || u.getRole() == UserRole.Operateur)
                .toList();

        int total = 0;
        int countedUsers = 0;

        for (User u : expectedUsers) {
            // ignorer formateur/créateur
            if ((formation.getCreatedBy() != null && Objects.equals(u.getId(), formation.getCreatedBy().getId()))
                    || Objects.equals(formation.getFormateurId(), u.getId())
                    || u.getRole() == UserRole.ADMIN) {
                continue;
            }

            int userProgress = calculateUserProgress(formationId, u.getId());
            total += userProgress;
            countedUsers++;
        }

        if (countedUsers == 0) return 0;

        return (int) Math.round(total * 1.0 / countedUsers);
    }



    public List<Long> getUserIdsWithAccess(Long courseId) {
        return courseAccessRepository.findByCourseId(courseId)
                .stream()
                .map(access -> access.getUser().getId())
                .toList();
    }


    public List<PlannedAccessDTO> getRealAccessesByUser(Long userId) {
        return courseAccessRepository.findByUserIdWithRealAccessDate(userId).stream()
                .map(ca -> new PlannedAccessDTO(
                        ca.getUser().getName(),
                        ca.getRealAccessDate(), // ✅ ici la vraie date de consultation
                        ca.getUser().getImageBase64(),
                        ca.getCourse().getSection().getFormation().getTitle()
                ))
                .toList();
    }

    public List<PlannedAccessDTO> getPlannedAccessesByFormation(Long formationId) {
        return courseAccessRepository.findByFormationIdWithPlannedDate(formationId).stream()
                .filter(access -> access.getPlannedAccessDate() != null)
                .map(access -> new PlannedAccessDTO(
                        access.getUser().getName(),
                        access.getPlannedAccessDate(),
                        access.getUser().getImageBase64(),
                        access.getCourse().getSection().getFormation().getTitle() // ✅ via Section
                ))
                .toList();
    }
    public void recordRealAccess(Long courseId, Long userId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found: " + courseId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));

        // 🚨 NE PAS enregistrer si l'utilisateur est créateur, formateur ou admin
        if ((course.getSection().getFormation().getCreatedBy() != null &&
                Objects.equals(course.getSection().getFormation().getCreatedBy().getId(), userId))
                || Objects.equals(course.getSection().getFormation().getFormateurId(), userId)
                || user.getRole() == UserRole.ADMIN) {
            return; // on sort → pas de trace en DB
        }

        // 🔹 Récupérer ou créer l’accès
        var opt = courseAccessRepository.findByCourseIdAndUserId(courseId, userId);
        CourseAccess access = opt.orElseGet(() -> {
            CourseAccess ca = new CourseAccess();
            ca.setCourse(course);
            ca.setUser(user);
            return ca;
        });

        // 🔹 Mettre à jour la date de consultation
        access.setRealAccessDate(LocalDateTime.now());

        courseAccessRepository.save(access);
    }


    public List<Long> getViewedCourseIdsForUser(Long formationId, Long userId) {
        return courseAccessRepository.findViewedCourseIds(formationId, userId); // ← utilise realAccessDate
    }
}
