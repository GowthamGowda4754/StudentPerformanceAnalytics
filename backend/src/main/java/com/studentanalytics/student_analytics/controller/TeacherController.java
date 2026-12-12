
package com.studentanalytics.student_analytics.controller;

import com.studentanalytics.student_analytics.dto.TeacherCreateRequest;
import com.studentanalytics.student_analytics.dto.TeacherCreateResponse;
import com.studentanalytics.student_analytics.service.TeacherService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth/teachers")
@CrossOrigin(origins = "http://localhost:5173")
public class TeacherController {

    private final TeacherService teacherService;

    public TeacherController(TeacherService teacherService) {
        this.teacherService = teacherService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TeacherCreateResponse> createTeacher(
            @Valid @RequestBody TeacherCreateRequest request
    ) {

        TeacherCreateResponse response =
                teacherService.createTeacher(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
}
