package com.smarthire.backend.controller;

import com.smarthire.backend.entity.User;
import com.smarthire.backend.entity.UserProfile;
import com.smarthire.backend.service.UserProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class UserProfileController {

    private final UserProfileService userProfileService;

    @GetMapping
    public ResponseEntity<UserProfile> getProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(userProfileService.getOrCreate(user));
    }

    @PutMapping
    public ResponseEntity<UserProfile> updateProfile(
            @RequestBody Map<String, String> data,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(userProfileService.updateProfile(user, data));
    }
}