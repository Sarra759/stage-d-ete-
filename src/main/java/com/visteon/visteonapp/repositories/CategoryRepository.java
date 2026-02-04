package com.visteon.visteonapp.repositories;

import com.visteon.visteonapp.entities.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CategoryRepository   extends JpaRepository<Category, Long> {
    List<Category> findByDepartment_Id(Long departmentId);

}
