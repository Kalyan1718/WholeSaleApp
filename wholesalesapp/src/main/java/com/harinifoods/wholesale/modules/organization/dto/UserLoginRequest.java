package com.harinifoods.wholesale.modules.organization.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "User login request containing mobile number and password")
public class UserLoginRequest {

    @Schema(description = "User registered mobile number", example = "9000000001")
    private String mobile;

    @Schema(description = "User password or password hash", example = "HASH_ADMIN")
    private String password;
}
