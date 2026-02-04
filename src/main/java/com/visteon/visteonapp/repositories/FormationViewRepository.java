package com.visteon.visteonapp.repositories;

import com.visteon.visteonapp.entities.Formation;
import com.visteon.visteonapp.entities.FormationView;
import com.visteon.visteonapp.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;



public interface FormationViewRepository extends JpaRepository<FormationView, Long> {

    // ✅ Plus sûr : Spring comprend user.id et formation.id
    boolean existsByUser_IdAndFormation_Id(Long userId, Long formationId);

    List<FormationView> findByFormation(Formation formation);

    long countByFormation_Id(Long formationId);
}
