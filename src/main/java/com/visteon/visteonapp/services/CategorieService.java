package com.visteon.visteonapp.services;
import com.visteon.visteonapp.entities.Category;
import com.visteon.visteonapp.entities.Department;
import com.visteon.visteonapp.repositories.CategoryRepository;
import com.visteon.visteonapp.repositories.DepartmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
@Service
@RequiredArgsConstructor
public class CategorieService {
    private final CategoryRepository categoryRepository;
    private final DepartmentRepository departmentRepository; // Pour valider le department lié
    // CREATE
    public Category createCategory(Category category, Long departmentId) {
        Department department = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new RuntimeException("Department not found with id " + departmentId));
        category.setDepartment(department);
        return categoryRepository.save(category);
    }
    // READ all
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }
    // READ by id
    public Optional<Category> getCategoryById(Long id) {
        return categoryRepository.findById(id);
    }
    // UPDATE
    public Category updateCategory(Long id, Category updatedCategory, Long departmentId) {
        Department department = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new RuntimeException("Department not found with id " + departmentId));

        return categoryRepository.findById(id)
                .map(category -> {
                    category.setName(updatedCategory.getName());
                    category.setDepartment(department);
                    category.setLines(updatedCategory.getLines());
                    return categoryRepository.save(category);
                })
                .orElseThrow(() -> new RuntimeException("Category not found with id " + id));
    }
    // DELETE
    public void deleteCategory(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new RuntimeException("Category not found with id " + id);
        }
        categoryRepository.deleteById(id);
    }
    public List<Category> getByDepartment(Long departmentId) {
        return categoryRepository.findByDepartment_Id(departmentId);
    }
}
