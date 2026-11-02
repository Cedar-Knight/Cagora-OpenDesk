package com.config;

import com.entity.Result;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.*;
import java.util.Set;

@Configuration
public class CorsConfig implements WebMvcConfigurer {
    private static final Set<String> ORIGINS = Set.of("http://127.0.0.1:8081", "http://localhost:8081");
    private final ObjectMapper json;
    public CorsConfig(ObjectMapper json) { this.json = json; }
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**").allowedOrigins(ORIGINS.toArray(String[]::new))
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("Content-Type", "Authorization", "X-Requested-With")
                .allowCredentials(true);
    }
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new HandlerInterceptor() {
            @Override
            public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
                String method = request.getMethod();
                String origin = request.getHeader("Origin");
                if (!Set.of("GET", "HEAD", "OPTIONS").contains(method) && origin != null && !ORIGINS.contains(origin)) {
                    response.setStatus(403);
                    response.setContentType("application/json;charset=UTF-8");
                    json.writeValue(response.getWriter(), Result.error(403, "请求来源不受信任"));
                    return false;
                }
                return true;
            }
        });
    }
}
