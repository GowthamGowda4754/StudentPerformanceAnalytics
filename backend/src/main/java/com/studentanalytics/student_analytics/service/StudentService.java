
package com.studentanalytics.student_analytics.service;

import com.studentanalytics.student_analytics.dto.StudentCreateRequest;
import com.studentanalytics.student_analytics.entity.Student;
import com.studentanalytics.student_analytics.entity.User;
import com.studentanalytics.student_analytics.repository.StudentRepository;
import com.studentanalytics.student_analytics.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentService(
            StudentRepository studentRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    @Transactional
    public Student addStudent(StudentCreateRequest request) {

        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

        if (studentRepository.existsByUsn(request.getUsn())) {
            throw new RuntimeException("USN already exists!");
        }

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already has an account!");
        }

        Student student = new Student(
                request.getName(),
                request.getUsn(),
                request.getBranch(),
                request.getSemester(),
                email
        );

        Student savedStudent = studentRepository.save(student);

        User user = new User();
        user.setFullName(request.getName());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("STUDENT");
        user.setEnabled(true);
        user.setStudent(savedStudent);

        userRepository.save(user);

        return savedStudent;
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found!"));
    }

    public Student getStudentByEmail(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found!"));

        if (!"STUDENT".equals(user.getRole()) || user.getStudent() == null) {
            throw new RuntimeException("Student profile not found!");
        }

        return user.getStudent();
    }

    @Transactional
    public Student updateStudent(Long id, Student updatedStudent) {

        Student existingStudent = getStudentById(id);

        String newUsn = updatedStudent.getUsn() == null
                ? "" : updatedStudent.getUsn().trim();

        String currentUsn = existingStudent.getUsn() == null
                ? "" : existingStudent.getUsn().trim();

        if (newUsn.isBlank()) {
            throw new RuntimeException("USN cannot be empty!");
        }

        if (!currentUsn.equalsIgnoreCase(newUsn)
                && studentRepository.existsByUsn(newUsn)) {
            throw new RuntimeException("USN already belongs to another student!");
        }

        String newEmail = updatedStudent.getEmail() == null
                ? null
                : updatedStudent.getEmail().trim().toLowerCase(Locale.ROOT);

        if (newEmail != null && !newEmail.isBlank()) {

            User linkedUser = userRepository.findAll()
                    .stream()
                    .filter(user -> user.getStudent() != null
                            && user.getStudent().getId().equals(id))
                    .findFirst()
                    .orElse(null);

            if (linkedUser != null) {
                if (!linkedUser.getEmail().equals(newEmail)
                        && userRepository.existsByEmail(newEmail)) {
                    throw new RuntimeException("Email already has an account!");
                }

                linkedUser.setEmail(newEmail);
                userRepository.save(linkedUser);
            }
        }

        existingStudent.setName(updatedStudent.getName());
        existingStudent.setUsn(newUsn);
        existingStudent.setBranch(updatedStudent.getBranch());
        existingStudent.setSemester(updatedStudent.getSemester());
        existingStudent.setEmail(newEmail);

        return studentRepository.save(existingStudent);
    }

    @Transactional
    public void deleteStudent(Long id) {

        Student student = getStudentById(id);

        User linkedUser = userRepository.findAll()
                .stream()
                .filter(user -> user.getStudent() != null
                        && user.getStudent().getId().equals(id))
                .findFirst()
                .orElse(null);

        if (linkedUser != null) {
            userRepository.delete(linkedUser);
        }

        studentRepository.delete(student);
    }
}
