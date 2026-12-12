
package com.studentanalytics.student_analytics.controller;

import com.studentanalytics.student_analytics.entity.Mark;
import com.studentanalytics.student_analytics.service.MarkService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/marks")
@CrossOrigin(origins = "http://localhost:5173")
public class MarkController {

    private final MarkService markService;

    public MarkController(MarkService markService) {
        this.markService = markService;
    }

    // ADMIN and TEACHER can view all marks
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public List<Mark> getAllMarks() {
        return markService.getAllMarks();
    }

    // ADMIN and TEACHER can add marks
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public Mark addMark(@RequestBody Mark mark) {
        return markService.addMark(mark);
    }

    // ADMIN and TEACHER can view marks of a particular student
    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public List<Mark> getMarksByStudent(
            @PathVariable Long studentId
    ) {
        return markService.getMarksByStudent(studentId);
    }

    // Only ADMIN can delete marks
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public String deleteMark(@PathVariable Long id) {
        markService.deleteMark(id);
        return "Mark record deleted successfully";
    }
}
