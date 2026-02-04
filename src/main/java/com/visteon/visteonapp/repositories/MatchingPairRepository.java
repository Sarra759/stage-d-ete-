package com.visteon.visteonapp.repositories;

import com.visteon.visteonapp.entities.MatchingPair;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MatchingPairRepository extends JpaRepository<MatchingPair, Long> {
}