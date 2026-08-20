package com.smarthire.backend.service;

import com.smarthire.backend.entity.User;
import com.smarthire.backend.entity.UserProfile;
import com.smarthire.backend.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserProfileRepository userProfileRepository;

    public UserProfile getOrCreate(User user) {
        return userProfileRepository.findByUser(user)
                .orElseGet(() -> {
                    UserProfile p = new UserProfile();
                    p.setUser(user);
                    return userProfileRepository.save(p);
                });
    }

    public UserProfile updateProfile(User user, Map<String, String> data) {
        UserProfile profile = getOrCreate(user);
        if (data.containsKey("phone"))         profile.setPhone(data.get("phone"));
        if (data.containsKey("location"))      profile.setLocation(data.get("location"));
        if (data.containsKey("title"))         profile.setTitle(data.get("title"));
        if (data.containsKey("experienceYears")) profile.setExperienceYears(data.get("experienceYears"));
        if (data.containsKey("linkedinUrl"))   profile.setLinkedinUrl(data.get("linkedinUrl"));
        if (data.containsKey("githubUrl"))     profile.setGithubUrl(data.get("githubUrl"));
        if (data.containsKey("portfolioUrl"))  profile.setPortfolioUrl(data.get("portfolioUrl"));
        if (data.containsKey("summary"))       profile.setSummary(data.get("summary"));
        if (data.containsKey("skills"))        profile.setSkills(data.get("skills"));
        return userProfileRepository.save(profile);
    }

    public Optional<UserProfile> getProfile(User user) {
        return userProfileRepository.findByUser(user);
    }
}