package com.smarthire.backend.entity;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "job_applications")
public class JobApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String company;

    @Column(nullable = false)
    private String role;

    @Column(columnDefinition = "TEXT")
    private String jobDescription;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ApplicationStatus status;

    private LocalDate appliedDate;

    private Integer matchScore;

    @Column(columnDefinition = "TEXT")
    private String suggestions;

    public enum ApplicationStatus {
        SAVED, APPLIED, INTERVIEW, OFFER, REJECTED
    }

    @PrePersist
    public void prePersist() {
        if (this.status == null) this.status = ApplicationStatus.SAVED;
        if (this.appliedDate == null) this.appliedDate = LocalDate.now();
    }

    public JobApplication() {}

    public static JobApplicationBuilder builder() { return new JobApplicationBuilder(); }

    public static class JobApplicationBuilder {
        private User user;
        private String company;
        private String role;
        private String jobDescription;
        private ApplicationStatus status;

        public JobApplicationBuilder user(User u) { this.user = u; return this; }
        public JobApplicationBuilder company(String c) { this.company = c; return this; }
        public JobApplicationBuilder role(String r) { this.role = r; return this; }
        public JobApplicationBuilder jobDescription(String j) { this.jobDescription = j; return this; }
        public JobApplicationBuilder status(ApplicationStatus s) { this.status = s; return this; }
        public JobApplication build() {
            JobApplication j = new JobApplication();
            j.user = this.user;
            j.company = this.company;
            j.role = this.role;
            j.jobDescription = this.jobDescription;
            j.status = this.status;
            return j;
        }
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public String getCompany() { return company; }
    public String getRole() { return role; }
    public String getJobDescription() { return jobDescription; }
    public ApplicationStatus getStatus() { return status; }
    public LocalDate getAppliedDate() { return appliedDate; }
    public Integer getMatchScore() { return matchScore; }
    public String getSuggestions() { return suggestions; }

    public void setUser(User u) { this.user = u; }
    public void setCompany(String c) { this.company = c; }
    public void setRole(String r) { this.role = r; }
    public void setJobDescription(String j) { this.jobDescription = j; }
    public void setStatus(ApplicationStatus s) { this.status = s; }
    public void setAppliedDate(LocalDate d) { this.appliedDate = d; }
    public void setMatchScore(Integer m) { this.matchScore = m; }
    public void setSuggestions(String s) { this.suggestions = s; }
}