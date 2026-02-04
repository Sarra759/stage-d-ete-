package com.visteon.visteonapp.controller;

import com.visteon.visteonapp.dto.FormationViewDTO;
import com.visteon.visteonapp.entities.FormationView;
import com.visteon.visteonapp.services.FormationViewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/formations1")
@RequiredArgsConstructor
public class FormationViewController {

    private final FormationViewService viewService;

    // ✅ Marquer une formation comme vue
    @PostMapping("/{formationId}/view/{userId}")
    public ResponseEntity<String> markViewed(@PathVariable Long formationId, @PathVariable Long userId) {
        System.out.println("📌 Controller appelé: formation=" + formationId + ", user=" + userId);
        viewService.markAsViewed(userId, formationId);
        return ResponseEntity.ok("Formation marked as viewed");
    }

    // ✅ Récupérer qui a vu une formation


    @GetMapping("/{formationId}/views")
    public ResponseEntity<List<FormationViewDTO>> getViews(@PathVariable Long formationId) {
        return ResponseEntity.ok(viewService.getViewDTOsByFormation(formationId));
    }

    // ✅ Récupérer juste le compteur de vues
    @GetMapping("/{formationId}/view-count")
    public ResponseEntity<Long> getViewCount(@PathVariable Long formationId) {
        return ResponseEntity.ok(viewService.getViewCount(formationId));
    }

}