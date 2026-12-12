package com.studentanalytics.student_analytics.repository;

import com.studentanalytics.student_analytics.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student, Long> {
    boolean existsByUsn(String usn);
}
