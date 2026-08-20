package com.smarthire.backend.service;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class MatchScoreService {

    @Value("${openai.api.key:sk-demo}")
    private String openAiKey;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public Map<String, Object> calculateMatch(String resumeText, String jobDescription) {
        if (openAiKey == null || openAiKey.startsWith("sk-your") || openAiKey.startsWith("sk-demo")) {
            return demoScore();
        }
        try {
            RestTemplate restTemplate = new RestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + openAiKey);

            String prompt = """
                You are a resume evaluator. Analyze the resume against the job description.
                RESUME: %s
                JOB DESCRIPTION: %s
                Return ONLY a valid JSON object:
                {"score": <0-100>, "missing_skills": ["skill1"], "suggestions": ["tip1"]}
                """.formatted(
                    resumeText.length() > 3000 ? resumeText.substring(0, 3000) : resumeText,
                    jobDescription.length() > 2000 ? jobDescription.substring(0, 2000) : jobDescription
            );

            Map<String, Object> body = Map.of(
                "model", "gpt-4o-mini",
                "messages", List.of(Map.of("role", "user", "content", prompt)),
                "max_tokens", 500,
                "temperature", 0.3
            );

            ResponseEntity<String> response = restTemplate.postForEntity(
                "https://api.openai.com/v1/chat/completions",
                new HttpEntity<>(body, headers),
                String.class
            );

            JsonNode root = objectMapper.readTree(response.getBody());
            String content = root.path("choices").get(0)
                    .path("message").path("content").asText();

            return objectMapper.readValue(content, Map.class);
        } catch (Exception e) {
            return demoScore();
        }
    }

    private Map<String, Object> demoScore() {
        return Map.of(
            "score", 72,
            "missing_skills", List.of("Docker", "Kubernetes", "AWS"),
            "suggestions", List.of(
                "Add quantified achievements to your experience section",
                "Include more keywords from the job description",
                "Highlight team leadership experience"
            )
        );
    }
}