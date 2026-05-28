package com.broker.onboard.module_3.service;

import com.broker.onboard.module_3.enums.DocType;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Base64;
import java.util.List;
import java.util.Map;

@Service
public class OcrService {

    private static final String OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
    private static final String MODEL = "qwen/qwen2.5-vl-72b-instruct:free";

    @Value("${openrouter.api.key:}")
    private String apiKey;

    private final RestClient restClient = RestClient.create();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public Map<String, Object> extractFields(DocType docType, Path filePath) throws IOException {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                    "OpenRouter API key not configured. Set openrouter.api.key in application.properties or OPENROUTER_API_KEY env var.");
        }
        if (!Files.exists(filePath)) {
            throw new IOException("File not found on disk: " + filePath);
        }
        String mime = detectMime(filePath);
        if (mime == null) {
            throw new IllegalArgumentException(
                    "Only JPG/PNG images are supported for OCR (got: " + filePath.getFileName() + ")");
        }

        byte[] bytes = Files.readAllBytes(filePath);
        String dataUrl = "data:" + mime + ";base64," + Base64.getEncoder().encodeToString(bytes);
        String prompt = promptFor(docType);

        Map<String, Object> body = Map.of(
                "model", MODEL,
                "messages", List.of(Map.of(
                        "role", "user",
                        "content", List.of(
                                Map.of("type", "text", "text", prompt),
                                Map.of("type", "image_url", "image_url", Map.of("url", dataUrl))
                        )
                ))
        );

        @SuppressWarnings("unchecked")
        Map<String, Object> response = restClient.post()
                .uri(OPENROUTER_URL)
                .header("Authorization", "Bearer " + apiKey)
                .header("HTTP-Referer", "http://localhost:5173")
                .header("X-Title", "BrokerOnBoard KYC")
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(Map.class);

        if (response == null) {
            throw new IOException("Empty response from OpenRouter");
        }

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
        if (choices == null || choices.isEmpty()) {
            throw new IOException("OpenRouter returned no choices: " + response);
        }
        @SuppressWarnings("unchecked")
        Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
        String content = message == null ? null : (String) message.get("content");
        if (content == null || content.isBlank()) {
            throw new IOException("OpenRouter returned empty content");
        }

        String json = stripCodeFences(content);
        return objectMapper.readValue(json, new TypeReference<Map<String, Object>>() {});
    }

    private String stripCodeFences(String s) {
        String t = s.trim();
        if (t.startsWith("```")) {
            int firstNl = t.indexOf('\n');
            if (firstNl > 0) t = t.substring(firstNl + 1);
            if (t.endsWith("```")) t = t.substring(0, t.length() - 3);
        }
        return t.trim();
    }

    private String detectMime(Path p) {
        String name = p.getFileName().toString().toLowerCase();
        if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "image/jpeg";
        if (name.endsWith(".png")) return "image/png";
        return null;
    }

    private String promptFor(DocType type) {
        return switch (type) {
            case PAN -> """
                    Extract the following fields from this Indian PAN card and return as JSON:
                    {"name": "", "father_name": "", "dob": "", "pan_number": ""}
                    Return only the JSON, no other text.
                    """;
            case AADHAAR -> """
                    Extract the following fields from this Indian Aadhaar card and return as JSON:
                    {"name": "", "dob": "", "gender": "", "aadhaar_number": "", "address": ""}
                    Return only the JSON, no other text.
                    """;
            case POI -> """
                    Extract the following fields from this proof-of-identity document and return as JSON:
                    {"name": "", "dob": "", "document_number": "", "document_type": ""}
                    Return only the JSON, no other text.
                    """;
            case POA -> """
                    Extract the following fields from this proof-of-address document and return as JSON:
                    {"name": "", "address_line": "", "city": "", "state": "", "pincode": ""}
                    Return only the JSON, no other text.
                    """;
            case BANK_PROOF -> """
                    Extract the following fields from this Indian bank proof and return as JSON:
                    {"account_holder": "", "account_number": "", "ifsc": "", "bank_name": ""}
                    Return only the JSON, no other text.
                    """;
            case INCOME_PROOF -> """
                    Extract the following fields from this income proof document and return as JSON:
                    {"name": "", "period": "", "gross_income": "", "employer": ""}
                    Return only the JSON, no other text.
                    """;
            default -> """
                    Extract all readable structured fields from this document and return as JSON.
                    Return only the JSON, no other text.
                    """;
        };
    }
}
