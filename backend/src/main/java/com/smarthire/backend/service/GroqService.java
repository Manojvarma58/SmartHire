package com.smarthire.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class GroqService {

    @Value("${groq.api.key:}")
    private String groqApiKey;

    @Value("${groq.api.url:https://api.groq.com/openai/v1/chat/completions}")
    private String groqApiUrl;

    @Value("${groq.model:llama3-8b-8192}")
    private String groqModel;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public String chat(String systemPrompt, String userMessage) {
        if (groqApiKey == null || groqApiKey.isBlank() || groqApiKey.startsWith("YOUR")) {
            return demoResponse(userMessage);
        }
        try {
            RestTemplate restTemplate = new RestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + groqApiKey);

            Map<String, Object> body = Map.of(
                "model", groqModel,
                "messages", List.of(
                    Map.of("role", "system", "content", systemPrompt),
                    Map.of("role", "user", "content", userMessage)
                ),
                "max_tokens", 1000,
                "temperature", 0.7
            );

            ResponseEntity<String> response = restTemplate.postForEntity(
                groqApiUrl, new HttpEntity<>(body, headers), String.class);

            JsonNode root = objectMapper.readTree(response.getBody());
            return root.path("choices").get(0)
                    .path("message").path("content").asText();

        } catch (Exception e) {
            return demoResponse(userMessage);
        }
    }

    public Map<String, Object> matchScore(String resumeText, String jobDescription) {
        if (groqApiKey == null || groqApiKey.isBlank() || groqApiKey.startsWith("YOUR")) {
            return demoMatchScore();
        }
        try {
            String prompt = """
                Analyze this resume against the job description and return ONLY a valid JSON object.
                
                RESUME:
                %s
                
                JOB DESCRIPTION:
                %s
                
                Return ONLY this JSON (no extra text):
                {
                  "score": <number 0-100>,
                  "missing_skills": ["skill1", "skill2"],
                  "matching_skills": ["skill1", "skill2"],
                  "suggestions": ["tip1", "tip2", "tip3"]
                }
                """.formatted(
                resumeText.length() > 3000 ? resumeText.substring(0, 3000) : resumeText,
                jobDescription.length() > 2000 ? jobDescription.substring(0, 2000) : jobDescription
            );

            String result = chat("You are an expert resume analyzer. Return only valid JSON.", prompt);
            result = result.replaceAll("```json", "").replaceAll("```", "").trim();
            return objectMapper.readValue(result, Map.class);

        } catch (Exception e) {
            return demoMatchScore();
        }
    }

    public String generateCoverLetter(String userName, String jobTitle,
            String company, String jobDescription, String resumeText, String skills) {
        if (groqApiKey == null || groqApiKey.isBlank() || groqApiKey.startsWith("YOUR")) {
            return demoCoverLetter(userName, jobTitle, company);
        }
        String prompt = """
            Write a professional cover letter for %s applying for %s at %s.
            
            Job Description: %s
            
            Candidate Skills: %s
            
            Resume Summary: %s
            
            Write a compelling 3-paragraph cover letter. Be specific, professional and enthusiastic.
            """.formatted(userName, jobTitle, company,
                jobDescription.length() > 1500 ? jobDescription.substring(0, 1500) : jobDescription,
                skills, resumeText.length() > 1000 ? resumeText.substring(0, 1000) : resumeText);

        return chat("You are an expert cover letter writer.", prompt);
    }

    private String demoResponse(String msg) {
        return "This is a demo response. Please add your Groq API key in application.properties to get real AI responses.";
    }

    private Map<String, Object> demoMatchScore() {
        return Map.of(
            "score", 72,
            "missing_skills", List.of("Docker", "Kubernetes", "AWS"),
            "matching_skills", List.of("Java", "Spring Boot", "React"),
            "suggestions", List.of(
                "Add quantified achievements to your experience section",
                "Include more cloud technology keywords",
                "Highlight team leadership experience"
            )
        );
    }

    private String demoCoverLetter(String name, String role, String company) {
        return """
            Dear Hiring Manager,
            
            I am writing to express my strong interest in the %s position at %s. With my background in software development and passion for building innovative solutions, I am confident I would be a valuable addition to your team.
            
            Throughout my career, I have developed strong technical skills and delivered impactful projects. I am particularly drawn to %s because of its reputation for innovation and commitment to excellence. I believe my skills and experience align well with what you are looking for in this role.
            
            I would welcome the opportunity to discuss how my background and enthusiasm can contribute to your team's success. Thank you for considering my application.
            
            Best regards,
            %s
            """.formatted(role, company, company, name);
    }
}