package com.visteon.visteonapp.services;

import com.visteon.visteonapp.dto.SectionWithCourseDTO;
import com.visteon.visteonapp.entities.Course;
import com.visteon.visteonapp.entities.Formation;
import com.visteon.visteonapp.entities.Section;
import com.visteon.visteonapp.repositories.FormationRepository;
import com.visteon.visteonapp.repositories.SectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SectionService {

    private final SectionRepository sectionRepository;
    private final FormationRepository formationRepository;
    public Section addSection(Long formationId, Section section) {
        Formation formation = formationRepository.findById(formationId)
                .orElseThrow(() -> new RuntimeException("Formation not found"));
        section.setFormation(formation);
        return sectionRepository.save(section);
    }

    public List<Section> getSectionsByFormation(Long formationId) {
        return sectionRepository.findByFormationId(formationId);
    }

    public Section updateSectionTitle(Long sectionId, String newTitle) {
        Section section = sectionRepository.findById(sectionId)
                .orElseThrow(() -> new RuntimeException("Section not found"));
        section.setTitle(newTitle);
        return sectionRepository.save(section);
    }

    public void deleteSection(Long id) {
        sectionRepository.deleteById(id);
    }


    public Section addSectionWithCourse(SectionWithCourseDTO dto) {
        Formation formation = formationRepository.findById(dto.getFormationId())
                .orElseThrow(() -> new RuntimeException("Formation non trouvée"));

        Section section = new Section();
        section.setTitle(dto.getSectionTitle());
        section.setFormation(formation);

        Course course = new Course();
        course.setType(dto.getCourseType());

        // Ajoute du champ content riche
        course.setContent(dto.getCourseContent());
        course.setSection(section);

        section.setCourses(List.of(course));

        return sectionRepository.save(section);
    }

}