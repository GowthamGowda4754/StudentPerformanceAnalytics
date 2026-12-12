
package com.studentanalytics.student_analytics.service;

import com.studentanalytics.student_analytics.entity.Mark;
import com.studentanalytics.student_analytics.repository.MarkRepository;
import com.studentanalytics.student_analytics.repository.StudentRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MarkService {

    private final MarkRepository markRepository;
    private final StudentRepository studentRepository;

    public MarkService(MarkRepository markRepository,
                       StudentRepository studentRepository) {
        this.markRepository = markRepository;
        this.studentRepository = studentRepository;
    }

    // Get all marks
    public List<Mark> getAllMarks() {
        return markRepository.findAll();
    }

    // Add marks for a student
    public Mark addMark(Mark mark) {

        if (!studentRepository.existsById(mark.getStudentId())) {
            throw new RuntimeException("Student not found");
        }

        if (mark.getMarksObtained() < 0 ||
            mark.getMaxMarks() <= 0 ||
            mark.getMarksObtained() > mark.getMaxMarks()) {
            throw new RuntimeException("Invalid marks entered");
        }

        return markRepository.save(mark);
    }

    // Get marks by student ID
    public List<Mark> getMarksByStudent(Long studentId) {

        if (!studentRepository.existsById(studentId)) {
            throw new RuntimeException("Student not found");
        }

        return markRepository.findByStudentId(studentId);
    }

    // Delete marks
    public void deleteMark(Long id) {

        if (!markRepository.existsById(id)) {
            throw new RuntimeException("Mark record not found");
        }

        markRepository.deleteById(id);
    }
}
