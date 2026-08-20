package com.smarthire.backend.controller;

import com.smarthire.backend.entity.Resume;
import com.smarthire.backend.entity.User;
import com.smarthire.backend.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/resume")
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping("/upload")
    public ResponseEntity<?> upload(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal User user) {
        try {
            Resume resume = resumeService.uploadResume(file, user);
            return ResponseEntity.ok(Map.of(
                "id", resume.getId(),
                "fileName", resume.getFileName(),
                "uploadedAt", resume.getUploadedAt().toString(),
                "message", "Resume uploaded successfully"
            ));
        } catch (IOException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Failed to parse file: " + e.getMessage()));
        }
    }

    @GetMapping("/list")
    public ResponseEntity<List<Resume>> getResumes(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(resumeService.getUserResumes(user));
    }
}