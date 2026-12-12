
package com.studentanalytics.student_analytics.service;

import com.studentanalytics.student_analytics.entity.Attendance;
import com.studentanalytics.student_analytics.repository.AttendanceRepository;
import com.studentanalytics.student_analytics.repository.StudentRepository;
import com.studentanalytics.student_analytics.repository.SubjectRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;
    private final SubjectRepository subjectRepository;

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            StudentRepository studentRepository,
            SubjectRepository subjectRepository) {

        this.attendanceRepository = attendanceRepository;
        this.studentRepository = studentRepository;
        this.subjectRepository = subjectRepository;
    }

    // Get all attendance records
    public List<Attendance> getAllAttendance() {
        return attendanceRepository.findAll();
    }

    // Add attendance
    public Attendance addAttendance(Attendance attendance) {

        if (attendance.getStudentId() == null ||
            !studentRepository.existsById(attendance.getStudentId())) {
            throw new RuntimeException("Student not found");
        }

        if (attendance.getSubjectId() == null ||
            !subjectRepository.existsById(attendance.getSubjectId())) {
            throw new RuntimeException("Subject not found");
        }

        if (attendance.getAttendanceDate() == null) {
            throw new RuntimeException("Attendance date is required");
        }

        if (attendance.getStatus() == null ||
            (!attendance.getStatus().equalsIgnoreCase("Present") &&
             !attendance.getStatus().equalsIgnoreCase("Absent"))) {
            throw new RuntimeException("Status must be Present or Absent");
        }

        attendance.setStatus(
            attendance.getStatus().substring(0, 1).toUpperCase()
            + attendance.getStatus().substring(1).toLowerCase()
        );

        return attendanceRepository.save(attendance);
    }

    // Get attendance by student
    public List<Attendance> getAttendanceByStudent(Long studentId) {
        return attendanceRepository.findByStudentId(studentId);
    }

    // Get attendance by subject
    public List<Attendance> getAttendanceBySubject(Long subjectId) {
        return attendanceRepository.findBySubjectId(subjectId);
    }

    // Delete attendance
    public void deleteAttendance(Long id) {

        if (!attendanceRepository.existsById(id)) {
            throw new RuntimeException("Attendance record not found");
        }

        attendanceRepository.deleteById(id);
    }
}