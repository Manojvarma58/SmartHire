package com.smarthire.backend.service;

import com.smarthire.backend.dto.DashboardResponse;
import com.smarthire.backend.dto.JobRequest;
import com.smarthire.backend.entity.JobApplication;
import com.smarthire.backend.entity.JobApplication.ApplicationStatus;
import com.smarthire.backend.entity.User;
import com.smarthire.backend.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.OptionalDouble;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;

    public JobApplication addJob(JobRequest request, User user) {
        JobApplication job = JobApplication.builder()
                .user(user)
                .company(request.getCompany())
                .role(request.getRole())
                .jobDescription(request.getJobDescription())
                .status(request.getStatus() != null ? request.getStatus() : ApplicationStatus.SAVED)
                .build();
        return jobRepository.save(job);
    }

    public List<JobApplication> getJobs(User user) {
        return jobRepository.findByUserOrderByAppliedDateDesc(user);
    }

    public JobApplication updateJob(Long id, JobRequest request, User user) {
        JobApplication job = jobRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        job.setCompany(request.getCompany());
        job.setRole(request.getRole());
        job.setJobDescription(request.getJobDescription());
        if (request.getStatus() != null) job.setStatus(request.getStatus());

        return jobRepository.save(job);
    }

    public void deleteJob(Long id, User user) {
        JobApplication job = jobRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        jobRepository.delete(job);
    }

    public DashboardResponse getDashboard(User user, boolean hasResume) {
        List<JobApplication> jobs = jobRepository.findByUserOrderByAppliedDateDesc(user);

        OptionalDouble avgScore = jobs.stream()
                .filter(j -> j.getMatchScore() != null)
                .mapToInt(JobApplication::getMatchScore)
                .average();

        return DashboardResponse.builder()
                .totalApplications(jobs.size())
                .applied(countByStatus(jobs, ApplicationStatus.APPLIED))
                .interviews(countByStatus(jobs, ApplicationStatus.INTERVIEW))
                .offers(countByStatus(jobs, ApplicationStatus.OFFER))
                .rejected(countByStatus(jobs, ApplicationStatus.REJECTED))
                .averageMatchScore(avgScore.orElse(0.0))
                .hasResume(hasResume)
                .build();
    }

    private long countByStatus(List<JobApplication> jobs, ApplicationStatus status) {
        return jobs.stream().filter(j -> j.getStatus() == status).count();
    }

    public JobApplication saveMatchScore(Long id, User user, int score, String suggestions) {
        JobApplication job = jobRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        job.setMatchScore(score);
        job.setSuggestions(suggestions);
        return jobRepository.save(job);
    }
}