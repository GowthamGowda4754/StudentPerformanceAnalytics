
package com.studentanalytics.student_analytics.controller;

import com.studentanalytics.student_analytics.dto.StudentCreateRequest;
import com.studentanalytics.student_analytics.entity.Student;
import com.studentanalytics.student_analytics.service.StudentService;

import jakarta.validation.Valid;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    // ADMIN and TEACHER can view all students
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public List<Student> getAllStudents() {
        return studentService.getAllStudents();
    }

    // Only ADMIN can register a student and create login account
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Student addStudent(@Valid @RequestBody StudentCreateRequest request) {
        return studentService.addStudent(request);
    }

    // ADMIN and TEACHER can view an individual student
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public Student getStudentById(@PathVariable Long id) {
        return studentService.getStudentById(id);
    }

    // Only ADMIN can update students
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Student updateStudent(
            @PathVariable Long id,
            @RequestBody Student student
    ) {
        return studentService.updateStudent(id, student);
    }

    // Only ADMIN can delete students
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public String deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return "Student deleted successfully";
    }

    // A student can view only their own profile
    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public Student getMyProfile(Authentication authentication) {
        return studentService.getStudentByEmail(authentication.getName());
    }
}
