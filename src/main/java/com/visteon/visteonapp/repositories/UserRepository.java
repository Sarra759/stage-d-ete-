package com.visteon.visteonapp.repositories;

import com.visteon.visteonapp.entities.User;
import com.visteon.visteonapp.entities.UserRole;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);
    Optional<User> findByEmailIgnoreCase(String email);
    List<User> findByRole(UserRole role);

    boolean existsByEmail(String email);

    @Transactional
    @Modifying
    @Query("update User u set u.password = :password where lower(u.email) = lower(:email)")
    void updatePassword(@Param("email") String email, @Param("password") String password);

    // ▼ Many-to-Many: users par rôle et département (via l'id du département)
    List<User> findByRoleAndDepartments_Id(UserRole role, Long departmentId);

    // ▼ “Trainers” = rôles multiples dans un département
    @Query("""
           select distinct u from User u
           join u.departments d
           where d.id = :departmentId
             and u.role in :roles
           """)
    List<User> findTrainersByDepartment(@Param("departmentId") Long departmentId,
                                        @Param("roles") List<UserRole> roles);

    // ▼ Compter par rôle (évite la requête 'CADRE' en dur)
    long countByRole(@Param("role") UserRole role);

    List<User> findByRoleIn(Set<UserRole> roles);

    // ▼ Recherche combinée (facultatif) par filtres optionnels
    @Query("""
           select distinct u from User u
           left join u.departments d
           left join u.categories c
           left join u.lines l
           where (:departmentId is null or d.id = :departmentId)
             and (:categoryId  is null or c.id = :categoryId)
             and (:lineIds     is null or l.id in :lineIds)
             and (:role        is null or u.role = :role)
           """)
    List<User> searchUsersMulti(@Param("departmentId") Long departmentId,
                                @Param("categoryId")  Long categoryId,
                                @Param("lineIds")     List<Long> lineIds,
                                @Param("role")        UserRole role);

    long countByActiveTrueAndLastSeenAfter(LocalDateTime since);

    long countByActiveTrueAndLastSeenBetween(LocalDateTime start, LocalDateTime end);
}
