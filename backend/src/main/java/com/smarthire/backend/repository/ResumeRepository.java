package com.smarthire.backend.repository;

import com.smarthire.backend.entity.Resume;
import com.smarthire.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByUserOrderByUploadedAtDesc(User user);
    Optional<Resume> findTopByUserOrderByUploadedAtDesc(User user);
}