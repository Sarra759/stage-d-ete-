package com.visteon.visteonapp.services;

import com.visteon.visteonapp.dto.FormationViewDTO;
import com.visteon.visteonapp.entities.Formation;
import com.visteon.visteonapp.entities.FormationView;
import com.visteon.visteonapp.entities.User;
import com.visteon.visteonapp.repositories.FormationRepository;
import com.visteon.visteonapp.repositories.FormationViewRepository;
import com.visteon.visteonapp.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FormationViewService {

    private final FormationViewRepository viewRepo;
    private final UserRepository userRepo;
    private final FormationRepository formationRepo;

    public void markAsViewed(Long userId, Long formationId) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Formation formation = formationRepo.findById(formationId)
                .orElseThrow(() -> new RuntimeException("Formation not found"));

        // 🚨 1. Ne pas compter si c’est le créateur
        if (formation.getCreatedBy() != null && formation.getCreatedBy().getId().equals(userId)) {
            return;
        }

        // 🚨 2. Ne pas compter si c’est le formateur
        if (formation.getFormateur() != null && formation.getFormateur().getId().equals(userId)) {
            return;
        }

        // 🚨 3. Ne pas compter deux fois : vérifier existence
        boolean dejaVu = viewRepo.existsByUser_IdAndFormation_Id(userId, formationId);
        if (dejaVu) {
            return; // déjà enregistré → on ne fait rien
        }

        // 🚨 4. Première fois → enregistrer la vue
        FormationView fv = new FormationView();
        fv.setUser(user);
        fv.setFormation(formation);
        fv.setViewedAt(LocalDateTime.now());
        viewRepo.save(fv);
    }


    public List<FormationViewDTO> getViewDTOsByFormation(Long formationId) {
        Formation formation = formationRepo.findById(formationId)
                .orElseThrow(() -> new RuntimeException("Formation not found"));

        return viewRepo.findByFormation(formation).stream()
                .map(v -> new FormationViewDTO(
                        v.getUser() != null ? v.getUser().getName() : "",
                        v.getUser() != null ? v.getUser().getEmail() : "",
                        v.getViewedAt()
                ))
                .toList();
    }

    public long getViewCount(Long formationId) {
        return viewRepo.countByFormation_Id(formationId);
    }
}