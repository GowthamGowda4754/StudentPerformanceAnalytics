package com.studentanalytics.student_analytics.service;

import com.studentanalytics.student_analytics.entity.Student;
import com.studentanalytics.student_analytics.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Student addStudent(Student student) {
        if (studentRepository.existsByUsn(student.getUsn())) {
            throw new RuntimeException("USN already exists!");
        }
        return studentRepository.save(student);
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found!"));
    }

    public Student updateStudent(Long id, Student updatedStudent) {
        Student existingStudent = getStudentById(id);

        if (!existingStudent.getUsn().equals(updatedStudent.getUsn())
                && studentRepository.existsByUsn(updatedStudent.getUsn())) {
            throw new RuntimeException("USN already exists!");
        }

        existingStudent.setName(updatedStudent.getName());
        existingStudent.setUsn(updatedStudent.getUsn());
        existingStudent.setBranch(updatedStudent.getBranch());
        existingStudent.setSemester(updatedStudent.getSemester());
        existingStudent.setEmail(updatedStudent.getEmail());

        return studentRepository.save(existingStudent);
    }

    public void deleteStudent(Long id) {
        Student student = getStudentById(id);
        studentRepository.delete(student);
    }
}
