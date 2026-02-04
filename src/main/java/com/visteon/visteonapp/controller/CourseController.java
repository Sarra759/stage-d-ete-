package com.visteon.visteonapp.controller;

import com.visteon.visteonapp.dto.CourseCreateDTO;
import com.visteon.visteonapp.dto.CourseDTO;
import com.visteon.visteonapp.dto.GrantAccessRequest;
import com.visteon.visteonapp.dto.PlannedAccessDTO;
import com.visteon.visteonapp.entities.Course;
import com.visteon.visteonapp.entities.CourseAccess;
import com.visteon.visteonapp.entities.Section;
import com.visteon.visteonapp.repositories.CourseAccessRepository;
import com.visteon.visteonapp.repositories.CourseRepository;
import com.visteon.visteonapp.repositories.SectionRepository;
import com.visteon.visteonapp.services.CourseService;
import com.visteon.visteonapp.services.SectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
public class CourseController {
    private final CourseService service;
    private final CourseRepository courseRepository;
private final CourseAccessRepository courseAccessRepository;
private final SectionRepository sectionRepository;
    @PostMapping("/formation/{formationId}")
    public Course addCourse(
            @PathVariable Long formationId,
            @RequestBody CourseCreateDTO dto
    ) {
        Course course = new Course();
        course.setType(dto.getType());
        if (dto.getSectionId() != null) {
            Section section = sectionRepository.findById(dto.getSectionId())
                    .orElseThrow(() -> new RuntimeException("Section non trouvée"));
            course.setSection(section);
        }

        return service.addCourse(formationId, course);
    }

    @GetMapping("/formation/{formationId}")
    public List<CourseDTO> getByFormation(@PathVariable Long formationId) {
        return service.getCoursesByFormation(formationId);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Course> updateCourseTextOnly(
            @PathVariable Long id,
            @RequestBody Course courseUpdate
    ) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        course.setType(courseUpdate.getType());

        return ResponseEntity.ok(courseRepository.save(course));
    }

    @PostMapping(value = "/formation/{formationId}/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Course uploadCourseFile(
            @PathVariable Long formationId,
            @RequestPart("file") MultipartFile file,
            @RequestPart("type") String type,
            @RequestPart(value = "sectionId", required = false) String sectionIdStr
    ) throws IOException {
        Path uploadDir = Paths.get("uploads").toAbsolutePath().normalize();
        Files.createDirectories(uploadDir);

        Path targetPath = uploadDir.resolve(file.getOriginalFilename());
        file.transferTo(targetPath.toFile());

        String fileUrl = "http://localhost:8088/files/" + file.getOriginalFilename();

        Course course = new Course();
        course.setType(type);
        course.setContent(fileUrl);

        if (sectionIdStr != null && !sectionIdStr.isEmpty()) {
            Long sectionId = Long.parseLong(sectionIdStr);
            Section section = sectionRepository.findById(sectionId)
                    .orElseThrow(() -> new RuntimeException("Section non trouvée"));
            course.setSection(section);
        }


        return service.addCourse(formationId, course);
    }
    private final Path uploadDir = Paths.get("uploads").toAbsolutePath().normalize();


    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long id) {
        courseRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping(
            value = "/{id}/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Course> updateCourseWithFile(
            @PathVariable Long id,
            @RequestPart("file")   MultipartFile file,
            @RequestPart("title")  String        title,
            @RequestPart("type")   String        type
    ) throws IOException {

        /* 1) Sauvegarder le nouveau fichier sur le disque */
        Path uploadDir = Paths.get("uploads").toAbsolutePath().normalize();
        Files.createDirectories(uploadDir);

        Path target = uploadDir.resolve(file.getOriginalFilename());
        file.transferTo(target.toFile());

        String fileUrl = "http://localhost:8088/files/" + file.getOriginalFilename();

        /* 2) Mettre à jour l’entité cours */
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        course.setType(type);
        course.setContent(fileUrl);

        return ResponseEntity.ok(courseRepository.save(course));
    }


    @GetMapping("/formation/{formationId}/visible")
    public ResponseEntity<List<CourseDTO>> getVisibleCourses(
            @PathVariable Long formationId,
            @RequestParam Long userId,
            @RequestParam String role
    ) {
        List<CourseDTO> courses = service.getVisibleCoursesForUser(formationId, userId, role);
        return ResponseEntity.ok(courses);
    }
    @PostMapping("/{courseId}/grant")
    public ResponseEntity<Void> grantAccess(
            @PathVariable Long courseId,
            @RequestParam Long userId
    ) {
        service.grantAccess(courseId, userId,null);
        return ResponseEntity.ok().build();
    }

    // ✅ Nouveau endpoint : progrès d’un utilisateur pour une formation
    @GetMapping("/progress")
    public ResponseEntity<Integer> getUserProgress(
            @RequestParam Long formationId,
            @RequestParam Long userId
    )
    {
        int progress = service.calculateUserProgress(formationId, userId);
        return ResponseEntity.ok(progress);
    }

    @GetMapping("/formation/{formationId}/global-progress")
    public ResponseEntity<Integer> getGlobalProgress(@PathVariable Long formationId) {
        int progress = service.calculateGlobalProgress(formationId);
        return ResponseEntity.ok(progress);
    }

    @PostMapping("/{courseId}/grant-multiple")
    public ResponseEntity<Void> grantAccessToMultipleUsers(
            @PathVariable Long courseId,
            @RequestBody List<Long> userIds
    ) {
        System.out.println(">>> [grant-multiple] courseId = " + courseId + ", userIds = " + userIds);

        for (Long userId : userIds) {
            service.grantAccess(courseId, userId,null); // ✅ Appelle la méthode existante
        }

        return ResponseEntity.ok().build();
    }


    @GetMapping("/{courseId}/access-users")
    public ResponseEntity<List<Long>> getAccessUserIds(@PathVariable Long courseId) {
        List<Long> userIds = service.getUserIdsWithAccess(courseId);
        return ResponseEntity.ok(userIds);
    }


    @PutMapping("/{id}/toggle-visibility")
    public ResponseEntity<Void> toggleVisibility(@PathVariable Long id) {
        service.toggleVisibility(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/formateur/grant-access")
    public ResponseEntity<?> grantAccess(@RequestBody GrantAccessRequest request) {
        service.grantAccess(
                request.getCourseId(),
                request.getUserId(),
                request.getPlannedDate()
        );
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{courseId}/record-access")
    public ResponseEntity<Void> recordRealAccess(
            @PathVariable Long courseId,
            @RequestParam Long userId
    ) {
        service.recordRealAccess(courseId, userId);
        return ResponseEntity.ok().build();
    }

    // ✅ ✅ ✅ Ajouter ceci à la fin du contrôleur :
    @GetMapping("/user/{userId}/real-accesses")
    public ResponseEntity<List<PlannedAccessDTO>> getRealAccessesByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(service.getRealAccessesByUser(userId));
    }
    @GetMapping("/formation/{formationId}/planned-accesses")
    public List<PlannedAccessDTO> getPlannedAccesses(@PathVariable Long formationId) {
        return service.getPlannedAccessesByFormation(formationId);
    }
    private final Path fileLocation = Paths.get("uploads").toAbsolutePath().normalize();

    @PostMapping("/uploads")
    public ResponseEntity<Map<String, Object>> uploadForCKEditor(@RequestParam("upload") MultipartFile file) throws IOException {
        // ✅ Utilise le même répertoire d'upload que dans FileController
        Files.createDirectories(fileLocation);

        // ✅ Nettoyage du nom de fichier pour éviter les chemins dangereux
        String originalFileName = Paths.get(file.getOriginalFilename()).getFileName().toString();
        Path targetPath = fileLocation.resolve(originalFileName);

        // ✅ Sauvegarder le fichier sur le disque
        file.transferTo(targetPath.toFile());

        // ✅ Lien HTTP accessible depuis le navigateur (pas un chemin local !)
        String fileUrl = "http://localhost:8088/files/" + originalFileName;

        // ✅ CKEditor attend {"url": "http://..."}
        Map<String, Object> response = new HashMap<>();
        response.put("url", fileUrl);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/{courseId}/view")
    public ResponseEntity<Void> recordView(
            @PathVariable Long courseId,
            @RequestParam Long userId
    ) {
        service.recordRealAccess(courseId, userId);
        return ResponseEntity.noContent().build();
    }

    // GET /api/courses/viewed?formationId=52&userId=123
    @GetMapping("/viewed")
    public List<Long> getViewed(
            @RequestParam Long formationId,
            @RequestParam Long userId
    ) {
        return service.getViewedCourseIdsForUser(formationId, userId);
    }

    //


}
