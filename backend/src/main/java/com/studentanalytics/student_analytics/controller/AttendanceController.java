
package com.studentanalytics.student_analytics.controller;

import com.studentanalytics.student_analytics.entity.Attendance;
import com.studentanalytics.student_analytics.service.AttendanceService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "http://localhost:5173")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    // ADMIN and TEACHER can view all attendance
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public List<Attendance> getAllAttendance() {
        return attendanceService.getAllAttendance();
    }

    // ADMIN and TEACHER can add attendance
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public Attendance addAttendance(@RequestBody Attendance attendance) {
        return attendanceService.addAttendance(attendance);
    }

    // ADMIN and TEACHER can view student attendance
    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public List<Attendance> getAttendanceByStudent(
            @PathVariable Long studentId) {
        return attendanceService.getAttendanceByStudent(studentId);
    }

    // ADMIN and TEACHER can view subject attendance
    @GetMapping("/subject/{subjectId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public List<Attendance> getAttendanceBySubject(
            @PathVariable Long subjectId) {
        return attendanceService.getAttendanceBySubject(subjectId);
    }

    // Only ADMIN can delete attendance
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public String deleteAttendance(@PathVariable Long id) {
        attendanceService.deleteAttendance(id);
        return "Attendance record deleted successfully";
    }
}
