package com.harinifoods.wholesale.modules.organization.service;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.organization.dto.BranchCreateRequest;
import com.harinifoods.wholesale.modules.organization.dto.BranchDto;
import com.harinifoods.wholesale.modules.organization.dto.OrganizationCreateRequest;
import com.harinifoods.wholesale.modules.organization.dto.OrganizationDto;
import com.harinifoods.wholesale.modules.organization.model.Branch;
import com.harinifoods.wholesale.modules.organization.model.Organization;
import com.harinifoods.wholesale.modules.organization.repo.BranchRepository;
import com.harinifoods.wholesale.modules.organization.repo.OrganizationRepository;

@Service
@Transactional(readOnly = true)
public class OrganizationService {

    private final OrganizationRepository organizationRepository;
    private final BranchRepository branchRepository;

    public OrganizationService(OrganizationRepository organizationRepository,
                               BranchRepository branchRepository) {
        this.organizationRepository = organizationRepository;
        this.branchRepository = branchRepository;
    }

    public List<OrganizationDto> getAllOrganizations() {
        return organizationRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public OrganizationDto getOrganizationById(Long id) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with ID: " + id));
        return toDto(org);
    }

    @Transactional
    public OrganizationDto createOrganization(OrganizationCreateRequest request) {
        Organization org = Organization.builder()
                .name(request.getName())
                .type(request.getType())
                .gstNumber(request.getGstNumber())
                .panNumber(request.getPanNumber())
                .address(request.getAddress())
                .city(request.getCity())
                .state(request.getState())
                .country(request.getCountry())
                .pincode(request.getPincode())
                .phone(request.getPhone())
                .email(request.getEmail())
                .website(request.getWebsite())
                .status(request.getStatus() != null ? request.getStatus() : "Active")
                .build();
        Organization saved = organizationRepository.save(org);
        return toDto(saved);
    }

    public List<BranchDto> getBranchesByOrganization(Long orgId) {
        return branchRepository.findByOrganizationId(orgId).stream()
                .map(this::toBranchDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public BranchDto createBranch(BranchCreateRequest request) {
        Organization org = organizationRepository.findById(request.getOrganizationId())
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with ID: " + request.getOrganizationId()));

        Branch branch = Branch.builder()
                .organization(org)
                .name(request.getName())
                .code(request.getCode())
                .address(request.getAddress())
                .city(request.getCity())
                .state(request.getState())
                .pincode(request.getPincode())
                .phone(request.getPhone())
                .email(request.getEmail())
                .isHeadOffice(request.getIsHeadOffice() != null ? request.getIsHeadOffice() : false)
                .status("Active")
                .build();

        Branch saved = branchRepository.save(branch);
        return toBranchDto(saved);
    }

    public OrganizationDto toDto(Organization org) {
        if (org == null) return null;

        List<BranchDto> branchDtos = Collections.emptyList();
        try {
            if (org.getBranches() != null) {
                branchDtos = org.getBranches().stream()
                        .map(this::toBranchDto)
                        .collect(Collectors.toList());
            }
        } catch (Exception ignored) {
        }

        return OrganizationDto.builder()
                .id(org.getId())
                .name(org.getName())
                .type(org.getType())
                .gstNumber(org.getGstNumber())
                .panNumber(org.getPanNumber())
                .address(org.getAddress())
                .city(org.getCity())
                .state(org.getState())
                .country(org.getCountry())
                .pincode(org.getPincode())
                .phone(org.getPhone())
                .email(org.getEmail())
                .website(org.getWebsite())
                .status(org.getStatus())
                .createdAt(org.getCreatedAt())
                .branches(branchDtos)
                .build();
    }

    public BranchDto toBranchDto(Branch branch) {
        if (branch == null) return null;
        return BranchDto.builder()
                .id(branch.getId())
                .organizationId(branch.getOrganization() != null ? branch.getOrganization().getId() : null)
                .name(branch.getName())
                .code(branch.getCode())
                .address(branch.getAddress())
                .city(branch.getCity())
                .state(branch.getState())
                .pincode(branch.getPincode())
                .phone(branch.getPhone())
                .email(branch.getEmail())
                .isHeadOffice(branch.getIsHeadOffice())
                .status(branch.getStatus())
                .createdAt(branch.getCreatedAt())
                .build();
    }
}
