package com.smarthire.backend.repository;

import com.smarthire.backend.entity.JobApplication;
import com.smarthire.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface JobRepository extends JpaRepository<JobApplication, Long> {
    List<JobApplication> findByUserOrderByAppliedDateDesc(User user);
    Optional<JobApplication> findByIdAndUser(Long id, User user);
    long countByUser(User user);
    long countByUserAndStatus(User user, JobApplication.ApplicationStatus status);
}