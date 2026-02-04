package com.visteon.visteonapp.services;

import com.visteon.visteonapp.entities.QuizResult;
import org.apache.pdfbox.pdmodel.*;
import org.apache.pdfbox.pdmodel.font.*;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.*;
import java.time.LocalDate;

@Service
public class CertificateService {

    public byte[] generateQuizResultPDF(QuizResult result, int percentInt) throws IOException {
        try (PDDocument document = new PDDocument()) {
            PDPage page = new PDPage();
            document.addPage(page);

            PDType0Font fancyFont = loadFont(document, "fonts/GreatVibes-Regular.ttf", PDType1Font.HELVETICA);
            PDType0Font normalFont = loadFont(document, "fonts/OpenSans-Regular.ttf", PDType1Font.HELVETICA);

            try (PDPageContentStream cs = new PDPageContentStream(document, page)) {
                float pageWidth = page.getMediaBox().getWidth();
                float pageHeight = page.getMediaBox().getHeight();

                // --- LOGO ---
                try (InputStream logoIs = getLogoInputStream()) {
                    if (logoIs != null) {
                        PDImageXObject logo = PDImageXObject.createFromByteArray(document, logoIs.readAllBytes(), "logo");
                        float logoWidth = 80;
                        float logoHeight = (logo.getHeight() * logoWidth) / logo.getWidth();
                        cs.drawImage(logo, 50, pageHeight - logoHeight - 30, logoWidth, logoHeight);
                    }
                }

                // --- DATE (en haut à droite)
                String dateStr = "Date : " + (result.getCompletedAt() != null ? result.getCompletedAt().toLocalDate() : "N/A");
                cs.beginText();
                cs.setFont(normalFont, 12);
                cs.newLineAtOffset(pageWidth - 150, pageHeight - 50);
                cs.showText(dateStr);
                cs.endText();

                // --- CONTENU CENTRAL ---
                float currentY = 650;

                currentY = writeCentered(cs, normalFont, 32, "CERTIFICAT D'ACCOMPLISSEMENT", pageWidth, currentY);
                currentY = writeCentered(cs, normalFont, 16, "Ce document certifie que", pageWidth, currentY - 50);

                String userName = result.getUser() != null ? capitalize(result.getUser().getName()) : "Nom Inconnu";
                currentY = writeCentered(cs, fancyFont, 28, userName, pageWidth, currentY - 40);

                currentY = writeCentered(cs, normalFont, 14, "a complété avec succès la formation professionnelle :", pageWidth, currentY - 40);

                String formationTitle = (result.getQuiz() != null && result.getQuiz().getFormation() != null)
                        ? result.getQuiz().getFormation().getTitle()
                        : "Titre de la formation indisponible";
                currentY = writeCentered(cs, normalFont, 16, formationTitle, pageWidth, currentY - 20);

                currentY = writeCentered(cs, normalFont, 12,
                        "Ce certificat atteste de la maîtrise des connaissances et compétences acquises",
                        pageWidth, currentY - 30);

                // --- DATE DE VALIDATION (avant signatures)
                LocalDate validationDate = (result.getCompletedAt() != null)
                        ? result.getCompletedAt().toLocalDate().plusYears(2) // ici validité 2 ans
                        : null;

                String validationStr = "Valide jusqu’au : " + (validationDate != null ? validationDate : "N/A");
                currentY = writeCentered(cs, normalFont, 12, validationStr, pageWidth, currentY - 60);

                // --- SIGNATURES ---
                currentY -= 100;
                writeCentered(cs, PDType1Font.HELVETICA, 12,
                        "____________________               ____________________", pageWidth, currentY);
                writeCentered(cs, PDType1Font.HELVETICA, 12,
                        "Formateur                                      Directeur", pageWidth, currentY - 20);
            }

            try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                document.save(out);
                return out.toByteArray();
            }
        }
    }

    private InputStream getLogoInputStream() {
        try {
            return new ClassPathResource("images/logo.png.png").getInputStream();
        } catch (IOException e) {
            System.err.println("⚠ Erreur lecture logo : " + e.getMessage());
            return null;
        }
    }

    private PDType0Font loadFont(PDDocument doc, String path, PDFont fallback) {
        try (InputStream is = new ClassPathResource(path).getInputStream()) {
            return PDType0Font.load(doc, is);
        } catch (Exception e) {
            System.err.println("⚠ Police introuvable : " + path + " → fallback utilisé.");
            return null;
        }
    }

    // 🔹 Méthode utilitaire pour écrire du texte centré
    private float writeCentered(PDPageContentStream cs, PDFont font, int fontSize, String text,
                                float pageWidth, float y) throws IOException {
        if (font == null) font = PDType1Font.HELVETICA;
        float textWidth = font.getStringWidth(text) / 1000 * fontSize;
        float startX = (pageWidth - textWidth) / 2;
        cs.beginText();
        cs.setFont(font, fontSize);
        cs.newLineAtOffset(startX, y);
        cs.showText(text);
        cs.endText();
        return y;
    }

    private String capitalize(String name) {
        return (name == null || name.isEmpty()) ? "" :
                name.substring(0, 1).toUpperCase() + name.substring(1).toLowerCase();
    }
}
