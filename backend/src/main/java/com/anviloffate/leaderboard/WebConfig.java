package com.anviloffate.leaderboard;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    private final Settings settings;
    private final RequestLimiter limiter;

    public WebConfig(Settings settings, RequestLimiter limiter) {
        this.settings = settings;
        this.limiter = limiter;
    }

    /** Le site ne fait que lire ; le jeu n'est pas un navigateur et n'est pas concerné. */
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/v1/leaderboards").allowedOrigins(settings.allowedOrigins().toArray(String[]::new)).allowedMethods("GET");
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(limiter);
    }
}
