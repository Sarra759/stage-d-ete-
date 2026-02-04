package com.visteon.visteonapp.utils;

import com.github.pemistahl.lingua.api.*;

public class PromptBuilder {

    private static final LanguageDetector detector = LanguageDetectorBuilder
            .fromLanguages(Language.ENGLISH, Language.FRENCH)
            .build();

    public static String detectLanguageAndBuildPrompt(String userMessage, String trainingContent) {

        Language detected = detector.detectLanguageOf(userMessage);
        boolean isFrench = detected.equals(Language.FRENCH);

        String trueFalseOptions = isFrench ? "[\"Vrai\", \"Faux\"]" : "[\"True\", \"False\"]";
        String language = isFrench ? "French" : "English";

        // ✅ traduire aussi l’introduction
        String intro = isFrench
                ? "À partir de ce texte de formation :\n\n"
                : "Based on this training text:\n\n";

        String instruction = isFrench
                ? "Génère un quiz global de 10 questions en français : "
                : "Generate a global quiz of 10 questions in English: ";

        return "The user asked in " + language + ".\n\n"
                + intro + trainingContent + "\n\n"
                + instruction
                + "6 MULTIPLE_CHOICE questions with exactly 4 options, "
                + "and 4 TRUE_FALSE questions with options " + trueFalseOptions + ". "
                + "Answer strictly in JSON format: "
                + "{\"questions\":[{\"content\":\"...\",\"type\":\"MULTIPLE_CHOICE|TRUE_FALSE\",\"options\":[...],\"answer\":\"...\"}]}";
    }

}
