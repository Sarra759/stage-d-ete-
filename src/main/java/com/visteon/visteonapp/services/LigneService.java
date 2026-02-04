package com.visteon.visteonapp.services;
import com.visteon.visteonapp.entities.Category;
import com.visteon.visteonapp.entities.Ligne;
import com.visteon.visteonapp.repositories.CategoryRepository;
import com.visteon.visteonapp.repositories.LigneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class LigneService {

    private final LigneRepository ligneRepository;
    private final CategoryRepository categoryRepository;

    // CREATE
    public Ligne createLigne(Ligne ligne, Long categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found with id " + categoryId));
        ligne.setCategory(category);
        return ligneRepository.save(ligne);
    }

    // READ all
    public List<Ligne> getAllLignes() {
        return ligneRepository.findAll();
    }

    // READ by id
    public Optional<Ligne> getLigneById(Long id) {
        return ligneRepository.findById(id);
    }

    // UPDATE
    public Ligne updateLigne(Long id, Ligne updatedLigne, Long categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found with id " + categoryId));

        return ligneRepository.findById(id)
                .map(ligne -> {
                    ligne.setNom(updatedLigne.getNom());
                    ligne.setCategory(category);
                    return ligneRepository.save(ligne);
                })
                .orElseThrow(() -> new RuntimeException("Ligne not found with id " + id));
    }

    // DELETE
    public void deleteLigne(Long id) {
        if (!ligneRepository.existsById(id)) {
            throw new RuntimeException("Ligne not found with id " + id);
        }
        ligneRepository.deleteById(id);
    }

    public List<Ligne> getByCategory(Long categoryId) {
        return ligneRepository.findByCategory_Id(categoryId);
    }
}
