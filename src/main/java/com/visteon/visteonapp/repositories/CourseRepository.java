package com.visteon.visteonapp.repositories;

import com.visteon.visteonapp.dto.CourseDTO;
import com.visteon.visteonapp.entities.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {
        List<Course> findBySectionFormationId(Long formationId);
        int countBySectionFormationId(Long formationId);

        @Query("""
    select new com.visteon.visteonapp.dto.CourseDTO(c)
    from Course c
      join c.section s
      join s.formation f
    where f.id = :formationId
      and (
           :isPrivileged = true
        or (:isCadre = true and c.visibleByFormateurOnly = false)
        or (
             :isOperateur = true
             and c.visibleByFormateurOnly = false
             and c.id in (
                 select ca.course.id
                 from CourseAccess ca
                 where ca.user.id = :userId
             )
           )
      )
    order by s.id, c.id
  """)
        List<CourseDTO> findVisibleCoursesOptimized(
                @Param("formationId") Long formationId,
                @Param("userId") Long userId,
                @Param("isPrivileged") boolean isPrivileged,
                @Param("isCadre") boolean isCadre,
                @Param("isOperateur") boolean isOperateur
        );

}
