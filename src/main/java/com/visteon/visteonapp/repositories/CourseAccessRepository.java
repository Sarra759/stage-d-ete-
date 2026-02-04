package com.visteon.visteonapp.repositories;

import com.visteon.visteonapp.entities.Course;
import com.visteon.visteonapp.entities.CourseAccess;
import com.visteon.visteonapp.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CourseAccessRepository extends JpaRepository<CourseAccess, Long> {

    // ✅ Tous les accès d’un user pour une formation
    @Query("""
        SELECT ca FROM CourseAccess ca
        JOIN ca.course c
        JOIN c.section s
        JOIN s.formation f
        WHERE f.id = :formationId AND ca.user.id = :userId
    """)
    List<CourseAccess> findByFormationIdAndUserId(@Param("formationId") Long formationId,
                                                  @Param("userId") Long userId);

    // ✅ Nombre total d’accès pour un user dans une formation
    @Query("""
        SELECT COUNT(ca) FROM CourseAccess ca
        JOIN ca.course c
        JOIN c.section s
        JOIN s.formation f
        WHERE f.id = :formationId AND ca.user.id = :userId
    """)
    int countByFormationIdAndUserId(@Param("formationId") Long formationId,
                                    @Param("userId") Long userId);

    // ✅ Utilisateurs distincts ayant accès à une formation
    @Query("""
        SELECT DISTINCT ca.user.id FROM CourseAccess ca
        JOIN ca.course c
        JOIN c.section s
        JOIN s.formation f
        WHERE f.id = :formationId
    """)
    List<Long> findDistinctUserIdsByFormationId(@Param("formationId") Long formationId);

    // ✅ Cours distincts vus par un user pour une formation
    // ✅ IDs des cours ATTRIBUÉS à l'utilisateur dans la formation
    @Query("""
        SELECT DISTINCT ca.course.id FROM CourseAccess ca
        JOIN ca.course c
        JOIN c.section s
        JOIN s.formation f
        WHERE f.id = :formationId AND ca.user.id = :userId
""")
    List<Long> findAssignedCourseIds(@Param("formationId") Long formationId,
                                     @Param("userId") Long userId);

    // ✅ IDs des cours VUS (accès réel enregistré) par l'utilisateur dans la formation
    @Query("""
    SELECT DISTINCT ca.course.id FROM CourseAccess ca
    JOIN ca.course c
    JOIN c.section s
    JOIN s.formation f
    WHERE f.id = :formationId
      AND ca.user.id = :userId
      AND ca.realAccessDate IS NOT NULL
""")
    List<Long> findViewedCourseIds(@Param("formationId") Long formationId,
                                   @Param("userId") Long userId);


    boolean existsByCourseIdAndUserId(Long courseId, Long userId);

    @Query("SELECT ca.user.id FROM CourseAccess ca WHERE ca.course.id = :courseId")
    List<Long> findUserIdsByCourseId(@Param("courseId") Long courseId);

    List<CourseAccess> findByCourseId(Long courseId);

    void deleteByCourse(Course course);

    // ✅ Utilisateurs avec au moins un accès dans une formation
    @Query("""
        SELECT DISTINCT ca.user FROM CourseAccess ca
        JOIN ca.course c
        JOIN c.section s
        JOIN s.formation f
        WHERE f.id = :formationId
    """)
    List<User> findUsersWithAccessByFormationId(@Param("formationId") Long formationId);

    // ✅ Accès avec date prévue
    @Query("""
        SELECT ca FROM CourseAccess ca
        JOIN ca.course c
        JOIN c.section s
        JOIN s.formation f
        WHERE f.id = :formationId AND ca.plannedAccessDate IS NOT NULL
    """)
    List<CourseAccess> findByFormationIdWithPlannedDate(@Param("formationId") Long formationId);

    Optional<CourseAccess> findByCourseIdAndUserId(Long courseId, Long userId);

    // ✅ Accès réel (basé sur plannedAccessDate)
    // ✅ Accès RÉELS (pas prévus) : on filtre sur realAccessDate
    @Query("""
    SELECT ca FROM CourseAccess ca
    WHERE ca.user.id = :userId AND ca.realAccessDate IS NOT NULL
""")
    List<CourseAccess> findByUserIdWithRealAccessDate(@Param("userId") Long userId);



}
