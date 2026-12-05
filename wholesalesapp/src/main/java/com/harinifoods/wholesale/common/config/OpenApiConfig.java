package com.harinifoods.wholesale.common.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Harini Foods B2B Wholesale Platform API")
                        .version("1.0.0")
                        .description("Modular Monolith Backend for Harini Foods Wholesale & Supply Chain Operations. "
                                + "Connects small retailers, kirana stores, restaurants directly with manufacturers.")
                        .contact(new Contact()
                                .name("Harini Foods Wholesale Tech Team")
                                .email("support@harinifoods.com"))
                        .license(new License()
                                .name("Proprietary")
                                .url("https://harinifoods.com")));
    }
}
