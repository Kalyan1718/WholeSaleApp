package com.harinifoods.wholesale.modules.party.supplier.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Supplier login request containing mobile number")
public class SupplierLoginRequest {

    @Schema(description = "Supplier registered mobile number", example = "9100000001")
    private String mobile;
}
