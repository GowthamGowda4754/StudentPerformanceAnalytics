
package com.studentanalytics.student_analytics.controller;

import com.studentanalytics.student_analytics.entity.Subject;
import com.studentanalytics.student_analytics.service.SubjectService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/subjects")
@CrossOrigin(origins = "http://localhost:5173")
public class SubjectController {

    private final SubjectService subjectService;

    public SubjectController(SubjectService subjectService) {
        this.subjectService = subjectService;
    }

    // ADMIN, TEACHER and STUDENT can view all subjects
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    public List<Subject> getAllSubjects() {
        return subjectService.getAllSubjects();
    }

    // Only ADMIN can add subjects
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Subject addSubject(@RequestBody Subject subject) {
        return subjectService.addSubject(subject);
    }

    // ADMIN, TEACHER and STUDENT can view subject details
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    public Subject getSubjectById(@PathVariable Long id) {
        return subjectService.getSubjectById(id);
    }

    // Only ADMIN can update subjects
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Subject updateSubject(
            @PathVariable Long id,
            @RequestBody Subject subject
    ) {
        return subjectService.updateSubject(id, subject);
    }

    // Only ADMIN can delete subjects
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public String deleteSubject(@PathVariable Long id) {
        subjectService.deleteSubject(id);
        return "Subject deleted successfully";
    }
}
