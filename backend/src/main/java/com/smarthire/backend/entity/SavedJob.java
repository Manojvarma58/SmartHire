package com.smarthire.backend.entity;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "saved_jobs")
public class SavedJob {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String jobKey;

    private String title;
    private String company;
    private String location;
    private String salary;
    private String jobType;
    private String snippet;

    @Column(columnDefinition = "TEXT")
    private String applyUrl;

    private LocalDateTime savedAt;

    @PrePersist
    public void prePersist() { this.savedAt = LocalDateTime.now(); }

    public SavedJob() {}

    public Long getId() { return id; }
    public User getUser() { return user; }
    public String getJobKey() { return jobKey; }
    public String getTitle() { return title; }
    public String getCompany() { return company; }
    public String getLocation() { return location; }
    public String getSalary() { return salary; }
    public String getJobType() { return jobType; }
    public String getSnippet() { return snippet; }
    public String getApplyUrl() { return applyUrl; }
    public LocalDateTime getSavedAt() { return savedAt; }

    public void setId(Long id) { this.id = id; }
    public void setUser(User user) { this.user = user; }
    public void setJobKey(String jobKey) { this.jobKey = jobKey; }
    public void setTitle(String title) { this.title = title; }
    public void setCompany(String company) { this.company = company; }
    public void setLocation(String location) { this.location = location; }
    public void setSalary(String salary) { this.salary = salary; }
    public void setJobType(String jobType) { this.jobType = jobType; }
    public void setSnippet(String snippet) { this.snippet = snippet; }
    public void setApplyUrl(String applyUrl) { this.applyUrl = applyUrl; }
    public void setSavedAt(LocalDateTime savedAt) { this.savedAt = savedAt; }
}