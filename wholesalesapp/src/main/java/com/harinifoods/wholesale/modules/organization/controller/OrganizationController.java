package com.harinifoods.wholesale.modules.organization.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.harinifoods.wholesale.common.dto.ApiResponse;
import com.harinifoods.wholesale.modules.organization.dto.BranchCreateRequest;
import com.harinifoods.wholesale.modules.organization.dto.BranchDto;
import com.harinifoods.wholesale.modules.organization.dto.OrganizationCreateRequest;
import com.harinifoods.wholesale.modules.organization.dto.OrganizationDto;
import com.harinifoods.wholesale.modules.organization.service.OrganizationService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/organizations")
@CrossOrigin(origins = "*")
@Tag(name = "Organization & Branch Management", description = "Endpoints for managing corporate organizations and branch offices")
public class OrganizationController {

    private final OrganizationService organizationService;

    public OrganizationController(OrganizationService organizationService) {
        this.organizationService = organizationService;
    }

    @GetMapping
    @Operation(summary = "Get all organizations", description = "Retrieves all registered organizations and company entities")
    public ResponseEntity<ApiResponse<List<OrganizationDto>>> getAllOrganizations() {
        return ResponseEntity.ok(ApiResponse.ok(organizationService.getAllOrganizations()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get organization by ID", description = "Retrieves organization profile with branch offices")
    public ResponseEntity<ApiResponse<OrganizationDto>> getOrganizationById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(organizationService.getOrganizationById(id)));
    }

    @PostMapping
    @Operation(summary = "Create organization", description = "Registers a new organization entity")
    public ResponseEntity<ApiResponse<OrganizationDto>> createOrganization(@Valid @RequestBody OrganizationCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(organizationService.createOrganization(request)));
    }

    @GetMapping("/{id}/branches")
    @Operation(summary = "Get branches for organization", description = "Lists all branch locations under an organization")
    public ResponseEntity<ApiResponse<List<BranchDto>>> getBranches(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(organizationService.getBranchesByOrganization(id)));
    }

    @PostMapping("/branches")
    @Operation(summary = "Create branch", description = "Creates a new branch under an organization")
    public ResponseEntity<ApiResponse<BranchDto>> createBranch(@Valid @RequestBody BranchCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(organizationService.createBranch(request)));
    }
}
