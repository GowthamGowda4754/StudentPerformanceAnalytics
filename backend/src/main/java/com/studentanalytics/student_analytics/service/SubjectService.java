package com.studentanalytics.student_analytics.service;

import com.studentanalytics.student_analytics.entity.Subject;
import com.studentanalytics.student_analytics.repository.SubjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SubjectService {

    private final SubjectRepository subjectRepository;

    public SubjectService(SubjectRepository subjectRepository) {
        this.subjectRepository = subjectRepository;
    }

    public List<Subject> getAllSubjects() {
        return subjectRepository.findAll();
    }

    public Subject addSubject(Subject subject) {
        if (subjectRepository.existsBySubjectCode(subject.getSubjectCode())) {
            throw new RuntimeException("Subject code already exists!");
        }
        return subjectRepository.save(subject);
    }

    public Subject getSubjectById(Long id) {
        return subjectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Subject not found!"));
    }

    public Subject updateSubject(Long id, Subject updatedSubject) {
        Subject existingSubject = getSubjectById(id);

        var duplicate = subjectRepository.findBySubjectCode(updatedSubject.getSubjectCode());
        if (duplicate.isPresent() && !duplicate.get().getId().equals(id)) {
            throw new RuntimeException("Subject code already exists!");
        }

        existingSubject.setSubjectCode(updatedSubject.getSubjectCode());
        existingSubject.setSubjectName(updatedSubject.getSubjectName());
        existingSubject.setSemester(updatedSubject.getSemester());
        existingSubject.setDepartment(updatedSubject.getDepartment());

        return subjectRepository.save(existingSubject);
    }

    public void deleteSubject(Long id) {
        Subject subject = getSubjectById(id);
        subjectRepository.delete(subject);
    }
}
