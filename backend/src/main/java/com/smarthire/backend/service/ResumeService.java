package com.smarthire.backend.service;

import com.smarthire.backend.entity.Resume;
import com.smarthire.backend.entity.User;
import com.smarthire.backend.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ResumeService {

    private final ResumeRepository resumeRepository;

    public Resume uploadResume(MultipartFile file, User user) throws IOException {
        String fileName = file.getOriginalFilename();
        String text = extractText(file);

        Resume resume = Resume.builder()
                .user(user)
                .fileName(fileName)
                .rawText(text)
                .build();

        return resumeRepository.save(resume);
    }

    private String extractText(MultipartFile file) throws IOException {
        String name = file.getOriginalFilename();
        if (name == null) throw new RuntimeException("Invalid file");

        if (name.endsWith(".pdf")) {
            try (PDDocument doc = Loader.loadPDF(file.getBytes())) {
                PDFTextStripper stripper = new PDFTextStripper();
                return stripper.getText(doc);
            }
        } else if (name.endsWith(".docx")) {
            try (XWPFDocument doc = new XWPFDocument(file.getInputStream());
                 XWPFWordExtractor extractor = new XWPFWordExtractor(doc)) {
                return extractor.getText();
            }
        } else {
            return new String(file.getBytes());
        }
    }

    public List<Resume> getUserResumes(User user) {
        return resumeRepository.findByUserOrderByUploadedAtDesc(user);
    }

    public Optional<Resume> getLatestResume(User user) {
        return resumeRepository.findTopByUserOrderByUploadedAtDesc(user);
    }
}