
package com.studentanalytics.student_analytics.repository;

import com.studentanalytics.student_analytics.entity.Mark;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MarkRepository extends JpaRepository<Mark, Long> {

    // Get all marks belonging to a particular student
    List<Mark> findByStudentId(Long studentId);

}
