package com.visteon.visteonapp.services;

import com.visteon.visteonapp.entities.Course;
import com.visteon.visteonapp.entities.Section;
import com.visteon.visteonapp.repositories.SectionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@Service
public class FormationContentService {

    @Autowired
    private SectionRepository sectionRepository;
    @Autowired
    private PdfService pdfService;

    // 🔹 Base directory identique à FileController et CourseController
    private final Path uploadDir = Paths.get("uploads").toAbsolutePath().normalize();

    public String buildFormationContent(Long formationId) throws IOException {
        List<Section> sections = sectionRepository.findByFormationId(formationId);
        StringBuilder sb = new StringBuilder();

        for (Section section : sections) {
            sb.append("Section: ").append(section.getTitle()).append("\n");

            for (Course course : section.getCourses()) {
                sb.append("Cours: ").append(course.getId()).append("\n");

                if ("pdf".equalsIgnoreCase(course.getType())) {
                    // ✅ Récupérer juste le nom du fichier depuis l’URL
                    String fileName = course.getContent()
                            .substring(course.getContent().lastIndexOf("/") + 1);

                    // ✅ Construire le chemin complet
                    Path filePath = uploadDir.resolve(fileName).normalize();

                    // ✅ Extraire le texte avec PdfService
                    String text = pdfService.extractText(filePath.toString());
                    sb.append(text).append("\n\n");
                }
            }
        }
        return sb.toString();
    }
}
