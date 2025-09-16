package com.learnsphere.enrollment.service;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.awt.*;
import java.io.*;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Date;

@Service
public class CertificateGenerator {

    public void generateCertificateToStream(String templatePath, OutputStream outputStream,
                                            String name, String course) throws Exception {
        // Input validation
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Recipient name cannot be null or empty");
        }
        if (course == null || course.trim().isEmpty()) {
            throw new IllegalArgumentException("Course name cannot be null or empty");
        }

        PDDocument doc = null;
        try {
            doc = loadTemplate(templatePath);
            PDPage page = doc.getPage(0);

            try (PDPageContentStream cs = new PDPageContentStream(doc, page,
                    PDPageContentStream.AppendMode.APPEND, true, true)) {

                Color textColor = new Color(0, 84, 159); // Professional dark blue

                // Add Recipient's Name (centered)
                addCenteredText(cs, page, name, PDType1Font.TIMES_BOLD, 32, textColor, 455);

                // Add Course Name (centered)
                addCenteredText(cs, page, course, PDType1Font.TIMES_BOLD, 24, textColor, 360);

                // Add Completion Date
                String currentDate = LocalDate.now().format(DateTimeFormatter.ofPattern("MMMM dd, yyyy"));
                cs.beginText();
                cs.setFont(PDType1Font.TIMES_ROMAN, 14);
                cs.setNonStrokingColor(Color.DARK_GRAY);
                cs.newLineAtOffset(100, 240);
                cs.showText("Date: " + currentDate);
                cs.endText();
            }

            doc.save(outputStream);
        } finally {
            if (doc != null) {
                doc.close();
            }
        }
    }

    private void addCenteredText(PDPageContentStream cs, PDPage page, String text,
                                 PDType1Font font, float fontSize, Color color,
                                 float yPosition) throws IOException {
        cs.beginText();
        cs.setFont(font, fontSize);
        cs.setNonStrokingColor(color);
        float pageWidth = page.getMediaBox().getWidth();
        float textWidth = font.getStringWidth(text) / 1000 * fontSize;
        float xPosition = (pageWidth - textWidth) / 2;
        cs.newLineAtOffset(xPosition, yPosition);
        cs.showText(text);
        cs.endText();
    }

    private PDDocument loadTemplate(String templatePath) throws IOException {
        // Try multiple loading strategies
        InputStream inputStream = null;
        String foundLocation = null;

        // 1. Try classpath resource
        ClassPathResource resource = new ClassPathResource(templatePath);
        if (resource.exists()) {
            try {
                inputStream = resource.getInputStream();
                foundLocation = "classpath: " + resource.getURL().toString();
            } catch (IOException e) {
                System.err.println("Classpath load failed: " + e.getMessage());
            }
        }

        // 2. Try absolute path
        if (inputStream == null) {
            File file = new File(templatePath);
            if (file.exists()) {
                try {
                    inputStream = new FileInputStream(file);
                    foundLocation = "filesystem: " + file.getAbsolutePath();
                } catch (IOException e) {
                    System.err.println("Filesystem load failed: " + e.getMessage());
                }
            }
        }

        // 3. Try development path
        if (inputStream == null) {
            File devFile = new File("src/main/resources/" + templatePath);
            if (devFile.exists()) {
                try {
                    inputStream = new FileInputStream(devFile);
                    foundLocation = "dev path: " + devFile.getAbsolutePath();
                } catch (IOException e) {
                    System.err.println("Dev path load failed: " + e.getMessage());
                }
            }
        }

        if (inputStream != null) {
            System.out.println("Template loaded from: " + foundLocation);
            try {
                return PDDocument.load(inputStream);
            } finally {
                inputStream.close();
            }
        }

        throw new IOException(String.format(
                "Certificate template not found at: %s\n" +
                        "Tried locations:\n" +
                        "1. Classpath resource\n" +
                        "2. Absolute path: %s\n" +
                        "3. Development path: src/main/resources/%s",
                templatePath,
                new File(templatePath).getAbsolutePath(),
                templatePath
        ));
    }
}