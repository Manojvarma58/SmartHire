package com.smarthire.backend.controller;

import com.smarthire.backend.dto.DashboardResponse;
import com.smarthire.backend.dto.JobRequest;
import com.smarthire.backend.entity.JobApplication;
import com.smarthire.backend.entity.Resume;
import com.smarthire.backend.entity.User;
import com.smarthire.backend.service.JobService;
import com.smarthire.backend.service.MatchScoreService;
import com.smarthire.backend.service.ResumeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;
    private final ResumeService resumeService;
    private final MatchScoreService matchScoreService;

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardResponse> dashboard(@AuthenticationPrincipal User user) {
        boolean hasResume = resumeService.getLatestResume(user).isPresent();
        return ResponseEntity.ok(jobService.getDashboard(user, hasResume));
    }

    @PostMapping
    public ResponseEntity<JobApplication> addJob(
            @Valid @RequestBody JobRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(jobService.addJob(request, user));
    }

    @GetMapping
    public ResponseEntity<List<JobApplication>> getJobs(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(jobService.getJobs(user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<JobApplication> updateJob(
            @PathVariable Long id,
            @Valid @RequestBody JobRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(jobService.updateJob(id, request, user));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteJob(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        jobService.deleteJob(id, user);
        return ResponseEntity.ok(Map.of("message", "Deleted successfully"));
    }

    @PostMapping("/{id}/match")
    public ResponseEntity<?> matchScore(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        Optional<Resume> resumeOpt = resumeService.getLatestResume(user);
        if (resumeOpt.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Please upload a resume first"));
        }

        List<JobApplication> jobs = jobService.getJobs(user);
        Optional<JobApplication> jobOpt = jobs.stream()
                .filter(j -> j.getId().equals(id)).findFirst();

        if (jobOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Job not found"));
        }

        String resumeText = resumeOpt.get().getRawText();
        String jd = jobOpt.get().getJobDescription();

        if (jd == null || jd.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Job description is empty, cannot match"));
        }

        Map<String, Object> result = matchScoreService.calculateMatch(resumeText, jd);

        int score = Integer.parseInt(result.get("score").toString());
        String suggestions = result.get("suggestions").toString();

        JobApplication updated = jobService.saveMatchScore(id, user, score, suggestions);
        result.put("jobId", id);
        result.put("company", updated.getCompany());
        result.put("role", updated.getRole());

        return ResponseEntity.ok(result);
    }
}