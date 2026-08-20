package com.smarthire.backend.controller;

import com.smarthire.backend.entity.SavedJob;
import com.smarthire.backend.entity.User;
import com.smarthire.backend.service.SavedJobService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/saved-jobs")
@RequiredArgsConstructor
public class SavedJobController {

    private final SavedJobService savedJobService;

    @PostMapping
    public ResponseEntity<SavedJob> saveJob(
            @RequestBody Map<String, String> jobData,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(savedJobService.saveJob(user, jobData));
    }

    @GetMapping
    public ResponseEntity<List<SavedJob>> getSavedJobs(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(savedJobService.getSavedJobs(user));
    }

    @DeleteMapping("/{jobKey}")
    public ResponseEntity<?> unsaveJob(
            @PathVariable String jobKey,
            @AuthenticationPrincipal User user) {
        savedJobService.unsaveJob(user, jobKey);
        return ResponseEntity.ok(Map.of("message", "Job removed from saved"));
    }

    @GetMapping("/check/{jobKey}")
    public ResponseEntity<?> checkSaved(
            @PathVariable String jobKey,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(Map.of("saved", savedJobService.isSaved(user, jobKey)));
    }
}