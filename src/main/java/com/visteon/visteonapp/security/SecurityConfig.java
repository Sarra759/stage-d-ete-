package com.visteon.visteonapp.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder encoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()   // préflight
                        .requestMatchers(
                                "/api/auth/**",
                                "/files/**",
                                "/api/courses/**",
                                "/forgot-password/**",
                                "/api/formations/**",
                                "/api/sections/**",
                                "/quiz/**",
                                "/quiz-result/**",
                                "/question/**",
                                "/departments/**",
                                "/categories/**",
                                "/lignes/**",
                                "/api/history",
                                "/chatbot",
                                "/api/notifications/**",
                                "/api/formations1/**",
                                "/api/chat/**"
                        ).permitAll()
                        .anyRequest().permitAll()   // en DEV : ouvre tout pour éliminer les 403
                )
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
   .headers(headers -> headers
                .frameOptions(frame -> frame.sameOrigin()) // autorise iframe depuis le même domaine
        );
        return http.build();
    }

    // ✅ CORS utilisée par Spring Security
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration cfg = new CorsConfiguration();
        cfg.setAllowedOrigins(List.of("http://192.168.131.25:4200", "http://localhost:4200"));
        cfg.setAllowedMethods(List.of("GET","POST","PUT","DELETE","PATCH","OPTIONS"));
        cfg.setAllowedHeaders(List.of("*"));
        cfg.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource src = new UrlBasedCorsConfigurationSource();
        src.registerCorsConfiguration("/**", cfg);
        return src;
    }
}
