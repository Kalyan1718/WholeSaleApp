package com.harinifoods.wholesale.modules.organization.dto;

import java.util.Set;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserCreateRequest {

    private Long branchId;

    @NotBlank(message = "User name is required")
    private String name;

    @NotBlank(message = "Email is required")
    private String email;

    private String mobile;
    private String password;
    private String status;
    private Set<String> roles;
}
