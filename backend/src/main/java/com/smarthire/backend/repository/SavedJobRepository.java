package com.smarthire.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smarthire.backend.entity.SavedJob;
import com.smarthire.backend.entity.User;

public interface SavedJobRepository extends JpaRepository<SavedJob, Long> {
    List<SavedJob> findByUserOrderBySavedAtDesc(User user);
    Optional<SavedJob> findByUserAndJobKey(User user, String jobKey);
    boolean existsByUserAndJobKey(User user, String jobKey);
    void deleteByUserAndJobKey(User user, String jobKey);
}