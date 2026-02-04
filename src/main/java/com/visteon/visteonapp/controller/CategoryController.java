package com.visteon.visteonapp.controller;


import com.visteon.visteonapp.entities.Category;
import com.visteon.visteonapp.repositories.DepartmentRepository;
import com.visteon.visteonapp.services.CategorieService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/categories")
@RequiredArgsConstructor
public class CategoryController {
    private final CategorieService categorieService;
    private final DepartmentRepository departmentRepository;
    // CREATE
    @PostMapping
    public ResponseEntity<Category> createCategory(@RequestBody Category category,
                                                   @RequestParam Long departmentId) {
        Category created = categorieService.createCategory(category, departmentId);
        return ResponseEntity.ok(created);
    }
    // READ all
    @GetMapping
    public ResponseEntity<List<Category>> getAllCategories() {
        return ResponseEntity.ok(categorieService.getAllCategories());
    }
    // READ by id
    @GetMapping("/{id}")
    public ResponseEntity<Category> getCategoryById(@PathVariable Long id) {
        return categorieService.getCategoryById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    // UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<Category> updateCategory(@PathVariable Long id,
                                                   @RequestBody Category category,
                                                   @RequestParam Long departmentId) {
        try {
            Category updated = categorieService.updateCategory(id, category, departmentId);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        try {
            categorieService.deleteCategory(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    // CategoryController.java
    @GetMapping("/by-department/{departmentId}")
    public ResponseEntity<List<Category>> getByDepartment(@PathVariable Long departmentId) {
        return ResponseEntity.ok(categorieService.getByDepartment(departmentId));
    }
}
