package com.harinifoods.wholesale.modules.party.customer.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Customer login request containing mobile number")
public class CustomerLoginRequest {

    @Schema(description = "Customer registered mobile number", example = "9000010001")
    private String mobile;
}
