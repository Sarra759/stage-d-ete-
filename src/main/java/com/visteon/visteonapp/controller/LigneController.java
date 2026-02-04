package com.visteon.visteonapp.controller;


import com.visteon.visteonapp.entities.Ligne;
import com.visteon.visteonapp.repositories.CategoryRepository;
import com.visteon.visteonapp.repositories.LigneRepository;
import com.visteon.visteonapp.services.LigneService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/lignes")
@RequiredArgsConstructor
public class LigneController {
    private final CategoryRepository categoryRepository;
    private final LigneRepository ligneRepository;

    private final LigneService ligneService;

    // CREATE
    @PostMapping
    public ResponseEntity<Ligne> createLigne(@RequestBody Ligne ligne,
                                             @RequestParam Long categoryId) {
        Ligne created = ligneService.createLigne(ligne, categoryId);
        return ResponseEntity.ok(created);
    }

    // READ all
    @GetMapping
    public ResponseEntity<List<Ligne>> getAllLignes() {
        return ResponseEntity.ok(ligneService.getAllLignes());
    }

    // READ by id
    @GetMapping("/{id}")
    public ResponseEntity<Ligne> getLigneById(@PathVariable Long id) {
        return ligneService.getLigneById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<Ligne> updateLigne(@PathVariable Long id,
                                             @RequestBody Ligne ligne,
                                             @RequestParam Long categoryId) {
        try {
            Ligne updated = ligneService.updateLigne(id, ligne, categoryId);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLigne(@PathVariable Long id) {
        try {
            ligneService.deleteLigne(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }


    // LigneController.java
    @GetMapping("/by-category/{categoryId}")
    public ResponseEntity<List<Ligne>> getByCategory(@PathVariable Long categoryId) {
        return ResponseEntity.ok(ligneService.getByCategory(categoryId));
    }

}
