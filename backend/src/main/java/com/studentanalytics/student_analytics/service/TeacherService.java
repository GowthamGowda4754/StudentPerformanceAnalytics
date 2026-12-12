
package com.studentanalytics.student_analytics.service;

import com.studentanalytics.student_analytics.dto.TeacherCreateRequest;
import com.studentanalytics.student_analytics.dto.TeacherCreateResponse;
import com.studentanalytics.student_analytics.entity.User;
import com.studentanalytics.student_analytics.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TeacherService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public TeacherService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public TeacherCreateResponse createTeacher(TeacherCreateRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An account with this email already exists"
            );
        }

        User teacher = new User();

        teacher.setFullName(request.getFullName().trim());
        teacher.setEmail(email);
        teacher.setPassword(passwordEncoder.encode(request.getPassword()));
        teacher.setRole("TEACHER");
        teacher.setEnabled(true);

        User savedTeacher = userRepository.save(teacher);

        return new TeacherCreateResponse(
                savedTeacher.getId(),
                savedTeacher.getFullName(),
                savedTeacher.getEmail(),
                savedTeacher.getRole(),
                "Teacher account created successfully"
        );
    }
}

