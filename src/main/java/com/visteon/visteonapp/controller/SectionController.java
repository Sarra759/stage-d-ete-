package com.visteon.visteonapp.controller;


import com.visteon.visteonapp.dto.SectionWithCourseDTO;
import com.visteon.visteonapp.entities.Section;
import com.visteon.visteonapp.services.SectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/sections")
@RequiredArgsConstructor
@CrossOrigin
public class SectionController {

    private final SectionService sectionService;

    @PostMapping("/formation/{formationId}")
    public ResponseEntity<Section> addSection(
            @PathVariable Long formationId,
            @RequestBody Section section
    ) {
        return ResponseEntity.ok(sectionService.addSection(formationId, section));
    }

    @GetMapping("/formation/{formationId}")
    public ResponseEntity<List<Section>> getSections(@PathVariable Long formationId) {
        return ResponseEntity.ok(sectionService.getSectionsByFormation(formationId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Section> updateSectionTitle(
            @PathVariable Long id,
            @RequestBody Section section
    ) {
        return ResponseEntity.ok(sectionService.updateSectionTitle(id, section.getTitle()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSection(@PathVariable Long id) {
        sectionService.deleteSection(id);
        return ResponseEntity.noContent().build();
    }
    @PostMapping(value = "/with-course", consumes = "multipart/form-data")
    public ResponseEntity<Section> addSectionWithCourse(
            @RequestParam("sectionTitle") String sectionTitle,
            @RequestParam("courseType") String courseType,
            @RequestParam("formationId") Long formationId,
            @RequestParam(value = "courseContent", required = false) String courseContent,
            @RequestParam(value = "upload", required = false) MultipartFile file
    ) {
        try {
            String finalCourseContent;

            // 📘 Si c'est un contenu texte (rich text)
            if ("rich".equalsIgnoreCase(courseType)) {
                finalCourseContent = courseContent;
            } else {
                // 📁 Si c'est un fichier (PDF ou vidéo)
                if (file == null || file.isEmpty()) {
                    return ResponseEntity.badRequest().body(null);
                }

                // 🛡️ Nettoyage du nom de fichier
                String fileName = Paths.get(file.getOriginalFilename()).getFileName().toString();

                // 📂 Chemin absolu vers le dossier "uploads"
                Path uploadsDir = Paths.get(System.getProperty("user.dir"), "uploads").toAbsolutePath().normalize();
                Files.createDirectories(uploadsDir); // 📁 Crée le dossier s'il n'existe pas

                // 📝 Emplacement complet du fichier
                Path target = uploadsDir.resolve(fileName);
                file.transferTo(target.toFile()); // 💾 Sauvegarde du fichier

                // 🌐 URL d’accès au fichier
                finalCourseContent = "http://localhost:8088/files/" + fileName;
            }

            // 📦 Création du DTO
            SectionWithCourseDTO dto = new SectionWithCourseDTO();
            dto.setSectionTitle(sectionTitle);
            dto.setCourseType(courseType);
            dto.setFormationId(formationId);
            dto.setCourseContent(finalCourseContent);

            // ✅ Sauvegarde de la section avec le cours
            Section result = sectionService.addSectionWithCourse(dto);
            return ResponseEntity.ok(result);

        } catch (Exception e) {
            e.printStackTrace(); // 🐞 Pour le debug dans la console backend
            return ResponseEntity.status(500).body(null);
        }
    }

}