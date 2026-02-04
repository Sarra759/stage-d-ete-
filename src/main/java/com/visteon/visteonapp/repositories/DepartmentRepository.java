package com.visteon.visteonapp.repositories;

import com.visteon.visteonapp.entities.Department;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DepartmentRepository extends JpaRepository<Department, Long> {}