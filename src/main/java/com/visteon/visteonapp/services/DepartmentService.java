package com.visteon.visteonapp.services;


import com.visteon.visteonapp.entities.Department;
import com.visteon.visteonapp.repositories.DepartmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor  // Lombok génère un constructeur avec le repository en paramètre
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    // CREATE
    public Department createDepartment(Department department) {
        return departmentRepository.save(department);
    }

    // READ all
    public List<Department> getAllDepartments() {
        return departmentRepository.findAll();
    }

    // READ by id
    public Optional<Department> getDepartmentById(Long id) {
        return departmentRepository.findById(id);
    }

    // UPDATE
    public Department updateDepartment(Long id, Department updatedDepartment) {
        return departmentRepository.findById(id)
                .map(department -> {
                    department.setName(updatedDepartment.getName());
                    department.setCategories(updatedDepartment.getCategories());
                    return departmentRepository.save(department);
                })
                .orElseThrow(() -> new RuntimeException("Department not found with id " + id));
    }

    // DELETE
    public void deleteDepartment(Long id) {
        if (!departmentRepository.existsById(id)) {
            throw new RuntimeException("Department not found with id " + id);
        }
        departmentRepository.deleteById(id);
    }
}
