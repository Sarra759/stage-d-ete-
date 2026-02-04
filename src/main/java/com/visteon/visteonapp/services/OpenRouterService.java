package com.visteon.visteonapp.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.concurrent.TimeUnit;

@Service
public class OpenRouterService {

    @Value("${openrouter.api.key}")
    private String apiKey;

    @Value("${openrouter.api.url}")
    private String apiUrl;

    @Value("${openrouter.api.models}")
    private String models;

    // ✅ OkHttp avec timeouts
    private final OkHttpClient client = new OkHttpClient.Builder()
            .connectTimeout(30, TimeUnit.SECONDS)   // délai connexion
            .readTimeout(60, TimeUnit.SECONDS)      // délai lecture réponse
            .writeTimeout(60, TimeUnit.SECONDS)     // délai écriture
            .build();

    public String askFormationQuestion(String formationContent, String question) throws IOException {
        String prompt = "Formation : \n" + formationContent +
                "\n\nQuestion : " + question +
                "\nRéponds de manière claire et concise, en français.";

        return callOpenRouter(prompt);
    }

    public String summarizeFormation(String formationContent, String title) throws IOException {
        String prompt = "Voici le contenu de la formation '" + title + "':\n" + formationContent +
                "\n\nFais un résumé clair et concis (5-6 lignes maximum) en français.";

        return callOpenRouter(prompt);
    }

    private String callOpenRouter(String prompt) throws IOException {
        String[] modelList = models.split(",");

        for (String m : modelList) {
            String model = m.trim();
            System.out.println("🔄 Tentative avec le modèle : " + model);

            // Construire le JSON
            String json = "{"
                    + "\"model\": \"" + model + "\","
                    + "\"messages\": [{\"role\": \"user\", \"content\": \"" + prompt.replace("\"", "\\\"") + "\"}]"
                    + "}";

            RequestBody body = RequestBody.create(json, MediaType.parse("application/json"));

            Request request = new Request.Builder()
                    .url(apiUrl)
                    .post(body)
                    .addHeader("Authorization", "Bearer " + apiKey)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("HTTP-Referer", "http://localhost:4200")
                    .addHeader("X-Title", "VeLearning")
                    .build();

            try (Response response = client.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String bodyStr = response.body().string();
                    ObjectMapper mapper = new ObjectMapper();
                    JsonNode root = mapper.readTree(bodyStr);

                    String content = root.path("choices").get(0).path("message").path("content").asText();

                    // Nettoyer <think>...</think>
                    content = content.replaceAll("(?s)<think>.*?</think>", "").trim();

                    // Nettoyer les blocs de code éventuels
                    if (content.startsWith("```")) {
                        content = content.replaceAll("(?s)```json", "")
                                .replaceAll("(?s)```", "")
                                .trim();
                    }

                    return content;
                } else if (response.code() == 429) {
                    System.err.println("⚠️ Quota atteint pour " + model);
                    continue;
                } else if (response.code() == 404) {
                    System.err.println("⚠️ Modèle introuvable : " + model);
                    continue;
                } else {
                    System.err.println("❌ Erreur API (" + model + "): " + response.code() + " - " + response.message());
                    continue;
                }
            } catch (IOException e) {
                System.err.println("⏳ Timeout ou erreur réseau avec le modèle " + model + " : " + e.getMessage());
                continue; // essayer le modèle suivant
            }
        }

        return "⚠️ Aucun modèle n’a pu répondre (timeout ou quota atteint). Réessayez plus tard.";
    }
}
