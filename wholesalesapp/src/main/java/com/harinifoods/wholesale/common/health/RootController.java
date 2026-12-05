package com.harinifoods.wholesale.common.health;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.harinifoods.wholesale.common.dto.ApiResponse;

@RestController
@RequestMapping("/")
public class RootController {

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, String>>> index() {
        return ResponseEntity.ok(ApiResponse.ok("Harini Foods Wholesale API is running", Map.of(
                "status", "UP",
                "app", "wholesalesapp",
                "docs", "/swagger-ui/index.html",
                "health", "/api/health"
        )));
    }
}
