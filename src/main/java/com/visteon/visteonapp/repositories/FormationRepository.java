package com.visteon.visteonapp.repositories;

import com.visteon.visteonapp.dto.FormationLightDTO;
import com.visteon.visteonapp.entities.Formation;
import com.visteon.visteonapp.entities.FormationStatus;
import com.visteon.visteonapp.entities.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FormationRepository extends JpaRepository<Formation, Long> {

    /* Créateur / Formateur */
    List<Formation> findByCreatedById(Long userId);
    List<Formation> findByFormateurId(Long id);

    /* >>> Nouveau modèle : on filtre par IDs des entités liées <<< */
    List<Formation> findByDepartment_Id(Long departmentId);

    List<Formation> findByDepartment_IdAndCategory_Id(Long departmentId, Long categoryId);


    /* visibleTo (Set<UserRole>) */
    @Query("""
           select f from Formation f
           join f.visibleTo v
           where v = :role
           """)
    List<Formation> findByVisibleTo(@Param("role") UserRole role);

    @Query("""
       SELECT new com.visteon.visteonapp.dto.FormationLightDTO(
           f.id, f.title, f.imageBase64, f.createdAt, f.createdBy.id, f.published
       )
       FROM Formation f
       WHERE f.createdBy.id = :userId
          OR (f.formateur.id = :userId AND f.published = true)
       """)
    List<FormationLightDTO> findLightByUserId(@Param("userId") Long userId);

    /* Stats */
    @Query("SELECT COUNT(f) FROM Formation f WHERE f.createdBy.role = :role")
    long countByCreatedByRole(@Param("role") UserRole role);
    List<Formation> findByDepartment_IdAndCategory_IdAndLines_Id(Long deptId, Long catId, Long lineId);
    @Query("""
    SELECT COUNT(f) FROM Formation f
    WHERE f.createdBy IS NOT NULL AND f.createdBy.role = :role
""")
    long countByCreatorRole(@Param("role") UserRole role);
    List<Formation> findByStatus(FormationStatus status);
    @Query("""
    SELECT f FROM Formation f
    WHERE :role IN elements(f.visibleTo)
""")
    List<Formation> findVisibleToRole(@Param("role") UserRole role);

    @Query("""
    SELECT f FROM Formation f
    WHERE :role IN elements(f.visibleTo)
       OR f.createdBy.id = :userId
""")
    List<Formation> findVisibleToUser(@Param("role") UserRole role,
                                      @Param("userId") Long userId);


}
