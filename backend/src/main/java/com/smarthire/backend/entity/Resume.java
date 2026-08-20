package com.smarthire.backend.entity;

import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "resumes")
public class Resume {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String fileName;

    @Column(columnDefinition = "TEXT")
    private String rawText;

    private LocalDateTime uploadedAt;

    public Resume() {}

    public static ResumeBuilder builder() { return new ResumeBuilder(); }

    public static class ResumeBuilder {
        private User user;
        private String fileName;
        private String rawText;

        public ResumeBuilder user(User user) { this.user = user; return this; }
        public ResumeBuilder fileName(String f) { this.fileName = f; return this; }
        public ResumeBuilder rawText(String t) { this.rawText = t; return this; }
        public Resume build() {
            Resume r = new Resume();
            r.user = this.user;
            r.fileName = this.fileName;
            r.rawText = this.rawText;
            return r;
        }
    }

    @PrePersist
    public void prePersist() { this.uploadedAt = LocalDateTime.now(); }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public String getFileName() { return fileName; }
    public String getRawText() { return rawText; }
    public LocalDateTime getUploadedAt() { return uploadedAt; }
    public void setUser(User user) { this.user = user; }
    public void setFileName(String f) { this.fileName = f; }
    public void setRawText(String t) { this.rawText = t; }
    public void setUploadedAt(LocalDateTime t) { this.uploadedAt = t; }
}