package com.smarthire.backend.service;

import com.smarthire.backend.entity.SavedJob;
import com.smarthire.backend.entity.User;
import com.smarthire.backend.repository.SavedJobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SavedJobService {

    private final SavedJobRepository savedJobRepository;

    public SavedJob saveJob(User user, Map<String, String> jobData) {
        String jobKey = jobData.get("jobKey");

        if (savedJobRepository.existsByUserAndJobKey(user, jobKey)) {
            return savedJobRepository.findByUserAndJobKey(user, jobKey).orElseThrow();
        }

        SavedJob savedJob = new SavedJob();
        savedJob.setUser(user);
        savedJob.setJobKey(jobKey);
        savedJob.setTitle(jobData.get("title"));
        savedJob.setCompany(jobData.get("company"));
        savedJob.setLocation(jobData.get("location"));
        savedJob.setSalary(jobData.get("salary"));
        savedJob.setJobType(jobData.get("jobType"));
        savedJob.setSnippet(jobData.get("snippet"));
        savedJob.setApplyUrl(jobData.get("applyUrl"));

        return savedJobRepository.save(savedJob);
    }

    public List<SavedJob> getSavedJobs(User user) {
        return savedJobRepository.findByUserOrderBySavedAtDesc(user);
    }

    @Transactional
    public void unsaveJob(User user, String jobKey) {
        savedJobRepository.deleteByUserAndJobKey(user, jobKey);
    }

    public boolean isSaved(User user, String jobKey) {
        return savedJobRepository.existsByUserAndJobKey(user, jobKey);
    }
}