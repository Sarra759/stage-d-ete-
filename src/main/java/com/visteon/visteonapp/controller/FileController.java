package com.visteon.visteonapp.controller;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletResponse; // 👈 ajoute cette importation
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.*;

@RestController
@RequestMapping("/files")
@CrossOrigin(origins = "http://localhost:4200") // autorise Angular
public class FileController {

    private final Path fileLocation = Paths.get("uploads").toAbsolutePath().normalize();

    @GetMapping("/{filename:.+}")
    public ResponseEntity<Resource> getFile(
            @PathVariable String filename,
            HttpServletResponse response // 👈 on ajoute HttpServletResponse
    ) {
        try {
            Path filePath = fileLocation.resolve(filename).normalize();
            Resource resource = new UrlResource(filePath.toUri());

            if (!resource.exists()) {
                return ResponseEntity.notFound().build();
            }

            // Déduire automatiquement le Content-Type
            String contentType = Files.probeContentType(filePath);

            // 👇 Autoriser l’affichage dans une iframe
            response.setHeader("X-Frame-Options", "ALLOWALL");
            response.setHeader("Content-Security-Policy", "frame-ancestors *");

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            "inline; filename=\"" + resource.getFilename() + "\"")
                    .header(HttpHeaders.CONTENT_TYPE,
                            contentType != null ? contentType : "application/pdf")
                    .body(resource);

        } catch (MalformedURLException e) {
            return ResponseEntity.badRequest().build();
        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
