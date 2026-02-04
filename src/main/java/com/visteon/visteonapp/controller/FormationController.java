package com.visteon.visteonapp.controller;

import com.visteon.visteonapp.dto.*;
import com.visteon.visteonapp.entities.*;
import com.visteon.visteonapp.services.FormationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/formations")
@RequiredArgsConstructor
@CrossOrigin
public class FormationController {

    private final FormationService service;

    /* ------------------- CRUD ------------------- */

    // 1) Toutes les formations (entités)
    @GetMapping
    public List<Formation> getAll() {
        return service.getAllFormations();
    }

    // 2) Formation (entité) par ID
    @GetMapping("/{id}")
    public ResponseEntity<Formation> getById(@PathVariable Long id) {
        return service.getFormationById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    // 3) Toutes les formations (DTO)
    @GetMapping("/dto")
    public ResponseEntity<List<FormationDTO>> getAllFormationsWithFormateur() {
        return ResponseEntity.ok(service.getAllFormationDTOs());
    }

    // 4) Formations créées/animées par un user (DTO)
    @GetMapping("/my-courses/{userId}")
    public List<FormationDTO> getFormationsByUser(@PathVariable Long userId) {
        return service.getFormationsByUser(userId);
    }

    /* ------------------- Filtres par IDs ------------------- */

    // 5) Filtrer par département (ID)
    @GetMapping("/department/{departmentId}")
    public ResponseEntity<List<FormationDTO>> getFormationsByDepartment(@PathVariable Long departmentId) {
        return ResponseEntity.ok(service.getFormationsByDepartment(departmentId));
    }

    // 6) Filtrer par département + catégorie (IDs)
    @GetMapping("/department/{departmentId}/category/{categoryId}")
    public ResponseEntity<List<FormationDTO>> getFormationsByDepartmentAndCategory(
            @PathVariable Long departmentId,
            @PathVariable Long categoryId) {
        return ResponseEntity.ok(service.getFormationsByDepartmentAndCategory(departmentId, categoryId));
    }

    // 7) Filtrer par département + catégorie + ligne (IDs)
    @GetMapping("/department/{departmentId}/category/{categoryId}/line/{lineId}")
    public ResponseEntity<List<FormationDTO>> getFormationsByDeptCatLine(
            @PathVariable Long departmentId,
            @PathVariable Long categoryId,
            @PathVariable Long lineId,
            @RequestParam String role,
            @RequestParam(required = false) Long userId   // 👈 ajouté aussi ici
    ) {
        UserRole roleEnum = parseRole(role);
        return ResponseEntity.ok(
                service.getFormationsByDeptCatLine(departmentId, categoryId, lineId, roleEnum, userId) // 👈 5 args
        );
    }


    // 8) Recherche générique par query params (IDs, tous optionnels sauf departmentId)
    // FormationController.java
    @GetMapping("/search")
    public ResponseEntity<List<FormationDTO>> searchFormations(
            @RequestParam Long departmentId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long lineId,
            @RequestParam String role,
            @RequestParam(required = false) Long userId   // 👈 ajouté
    ) {
        UserRole roleEnum = parseRole(role);

        return ResponseEntity.ok(
                service.getFormationsByDeptCatLine(departmentId, categoryId, lineId, roleEnum, userId) // 👈 passe userId
        );
    }

    /* ------------------- Visibilité par rôle ------------------- */

    // 9) Formations visibles par rôle (UserRole)
    @GetMapping("/visible-to/{role}")
    public ResponseEntity<List<FormationDTO>> getFormationsByRole(@PathVariable String role) {
        try {
            UserRole roleEnum = parseRole(role);
            return ResponseEntity.ok(service.getFormationsByVisibleTo(roleEnum));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /* ------------------- Divers ------------------- */

    // 10) DTO par ID
    @GetMapping("/dto/{id}")
    public ResponseEntity<FormationDTO> getFormationDtoById(@PathVariable Long id) {
        return service.getFormationDTOById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 11) Compter les formations
    @GetMapping("/count")
    public ResponseEntity<Long> getFormationCount() {
        return ResponseEntity.ok(service.countFormations());
    }

    // 12) Supprimer
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<Void> deleteFormation(@PathVariable Long id) {
        service.deleteFormation(id);
        return ResponseEntity.noContent().build();
    }

    // 13) Mettre à jour
    @PutMapping("/update/{id}")
    public ResponseEntity<Void> updateFormation(@PathVariable Long id,
                                                @RequestBody FormationUpdateDTO dto) {
        service.updateFormationFromDto(id, dto);
        return ResponseEntity.noContent().build(); //  aucune sérialisation donc pas de proxy à gérer
    }
    // 14) Créer
    @PostMapping("/create")
    public ResponseEntity<Formation> create(@RequestBody CreateFormationRequest body,
                                            @RequestParam Long currentUserId) {
        return ResponseEntity.ok(service.createFormation(body, currentUserId));
    }


    // 15) Membres cibles pour une formation
    //
    @GetMapping("/{id}/members")
    public ResponseEntity<List<UserLightDTO>> getMembers(@PathVariable Long id) {
        return ResponseEntity.ok(service.getUsersByFormationCriteriaDTO(id));
    }



    // 16) Stats par rôle
    @GetMapping("/stats/role/{role}")
    public ResponseEntity<Map<String, Object>> getStatsByRole(@PathVariable String role) {
        try {
            UserRole userRole = parseRole(role);
            return ResponseEntity.ok(service.getStatsByRole(userRole));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // 17) Mes cours (light)
    @GetMapping("/my-courses-light/{userId}")
    public ResponseEntity<List<FormationLightDTO>> getLightMyCourses(@PathVariable Long userId) {
        return ResponseEntity.ok(service.getLightFormationsByUser(userId));
    }

    /* ------------------- Helpers ------------------- */

    // Parse robuste: "cadre" ou "CADRE" → CADRE, "Admin" → ADMIN, etc.
    private static UserRole parseRole(String raw) {
        if (raw == null || raw.isBlank()) throw new IllegalArgumentException("role vide");
        try {
            return UserRole.valueOf(raw.toUpperCase());
        } catch (IllegalArgumentException e) {
            // essai "Capitalize" si tes enums sont CamelCase (ex: Cadre, Operateur, Formateur)
            String c = raw.substring(0, 1).toUpperCase() + raw.substring(1).toLowerCase();
            return UserRole.valueOf(c);
        }
    }
    @GetMapping("/created-by-role/{role}")
    public ResponseEntity<Long> countCreatedByRole(@PathVariable String role) {
        try {
            var r = parseRole(role);
            return ResponseEntity.ok(service.countCreatedByRole(r));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    //  Approuver (publier) une formation
    // FormationController
    @PutMapping("/{id}/approve")
    public ResponseEntity<Void> approve(@PathVariable Long id,
                                        @RequestParam(required = false) Long notifId,
                                        @RequestParam(required = false) Long actorId) {
        service.approveFormation(id, notifId, actorId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<Void> reject(@PathVariable Long id,
                                       @RequestParam(required = false) String reason,
                                       @RequestParam(required = false) Long notifId,
                                       @RequestParam(required = false) Long actorId) {
        service.rejectFormation(id, reason, notifId, actorId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/preview/{id}")
    public ResponseEntity<FormationPreviewDTO> getFormationPreview(@PathVariable Long id) {
        return service.getFormationPreviewById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/published")
    public ResponseEntity<List<FormationDTO>> getPublishedFormations() {
        List<FormationDTO> published = service.getPublishedFormations();
        return ResponseEntity.ok(published);
    }
    @GetMapping("/visible-to/{role}/user/{userId}")
    public ResponseEntity<List<FormationDTO>> getFormationsByRoleAndUser(
            @PathVariable String role,
            @PathVariable Long userId) {
        try {
            UserRole roleEnum = parseRole(role);
            return ResponseEntity.ok(service.getFormationsByVisibleTo(roleEnum, userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

}
