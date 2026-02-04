package com.visteon.visteonapp.repositories;

import com.visteon.visteonapp.entities.Ligne;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LigneRepository extends JpaRepository<Ligne, Long> {
    List<Ligne> findByCategory_Id(Long categoryId);

}