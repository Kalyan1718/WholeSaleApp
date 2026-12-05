package com.harinifoods.wholesale.common.health;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Periodically pings the public Render URL to prevent the service from sleeping
 * on Render's free tier (which spins down after 15 minutes of inactivity).
 * Runs every 10 minutes (600,000 ms).
 */
@Component
@ConditionalOnProperty(name = "render.keep-alive.enabled", havingValue = "true")
public class RenderKeepAliveScheduler {

    private static final Logger log = LoggerFactory.getLogger(RenderKeepAliveScheduler.class);

    @Value("${render.keep-alive.url:}")
    private String pingUrl;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    /**
     * Executes every 10 minutes (600,000 ms) with an initial delay of 2 minutes (120,000 ms).
     */
    @Scheduled(fixedRate = 600000, initialDelay = 120000)
    public void pingSelf() {
        if (pingUrl == null || pingUrl.trim().isEmpty()) {
            log.warn("[Keep-Alive] Enabled, but 'render.keep-alive.url' is not configured.");
            return;
        }

        try {
            String baseUrl = pingUrl.trim().replaceAll("/+$", "");
            String targetUrl = baseUrl.endsWith("/api/health") ? baseUrl : baseUrl + "/api/health";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(targetUrl))
                    .timeout(Duration.ofSeconds(15))
                    .header("User-Agent", "Render-KeepAlive-Ping/1.0")
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            log.info("[Keep-Alive] Self-ping to {} returned status: {}", targetUrl, response.statusCode());
        } catch (Exception ex) {
            log.error("[Keep-Alive] Ping failed: {}", ex.getMessage());
        }
    }
}
