package com.harinifoods.wholesale.modules.party.supplier.service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harinifoods.wholesale.common.exception.InvalidCredentialsException;
import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.party.supplier.dto.SupplierCreateRequest;
import com.harinifoods.wholesale.modules.party.supplier.dto.SupplierDto;
import com.harinifoods.wholesale.modules.party.supplier.model.Supplier;
import com.harinifoods.wholesale.modules.party.supplier.repo.SupplierRepository;

@Service
@Transactional(readOnly = true)
public class SupplierService {

    private final SupplierRepository supplierRepository;

    public SupplierService(SupplierRepository supplierRepository) {
        this.supplierRepository = supplierRepository;
    }

    public List<SupplierDto> getAllSuppliers() {
        return supplierRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public SupplierDto getSupplierById(Long id) {
        Supplier supplier = findSupplierEntityById(id);
        return toDto(supplier);
    }

    public SupplierDto login(String mobile) {
        if (mobile == null || mobile.isBlank()) {
            throw new InvalidCredentialsException("Incorrect mobile number, Please check mobile number");
        }
        Supplier supplier = supplierRepository.findByMobile(mobile.trim())
                .orElseThrow(() -> new InvalidCredentialsException("Incorrect mobile number, Please check mobile number"));
        return toDto(supplier);
    }

    public Supplier findSupplierEntityById(Long id) {
        return supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with ID: " + id));
    }

    @Transactional
    public SupplierDto createSupplier(SupplierCreateRequest request) {
        Supplier supplier = new Supplier();
        supplier.setName(request.getName());
        supplier.setSupplierCode(request.getSupplierCode() != null && !request.getSupplierCode().isBlank()
                ? request.getSupplierCode()
                : "SUP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        supplier.setContactPerson(request.getContactPerson());
        supplier.setMobile(request.getMobile());
        supplier.setEmail(request.getEmail());
        supplier.setGstNumber(request.getGstNumber());
        supplier.setPanNumber(request.getPanNumber());
        supplier.setAddress(request.getAddress());
        supplier.setCity(request.getCity());
        supplier.setState(request.getState());
        supplier.setPincode(request.getPincode());
        supplier.setStatus(request.getStatus() != null ? request.getStatus() : "Active");

        Supplier saved = supplierRepository.save(supplier);
        return toDto(saved);
    }

    @Transactional
    public SupplierDto updateSupplier(Long id, SupplierCreateRequest request) {
        Supplier supplier = findSupplierEntityById(id);
        if (request.getName() != null) supplier.setName(request.getName());
        if (request.getContactPerson() != null) supplier.setContactPerson(request.getContactPerson());
        if (request.getMobile() != null) supplier.setMobile(request.getMobile());
        if (request.getEmail() != null) supplier.setEmail(request.getEmail());
        if (request.getGstNumber() != null) supplier.setGstNumber(request.getGstNumber());
        if (request.getPanNumber() != null) supplier.setPanNumber(request.getPanNumber());
        if (request.getAddress() != null) supplier.setAddress(request.getAddress());
        if (request.getCity() != null) supplier.setCity(request.getCity());
        if (request.getState() != null) supplier.setState(request.getState());
        if (request.getPincode() != null) supplier.setPincode(request.getPincode());
        if (request.getStatus() != null) supplier.setStatus(request.getStatus());

        Supplier saved = supplierRepository.save(supplier);
        return toDto(saved);
    }

    public SupplierDto toDto(Supplier supplier) {
        if (supplier == null) return null;
        return SupplierDto.builder()
                .id(supplier.getId())
                .supplierCode(supplier.getSupplierCode())
                .name(supplier.getName())
                .contactPerson(supplier.getContactPerson())
                .mobile(supplier.getMobile())
                .email(supplier.getEmail())
                .gstNumber(supplier.getGstNumber())
                .panNumber(supplier.getPanNumber())
                .address(supplier.getAddress())
                .city(supplier.getCity())
                .state(supplier.getState())
                .pincode(supplier.getPincode())
                .status(supplier.getStatus())
                .createdAt(supplier.getCreatedAt())
                .updatedAt(supplier.getUpdatedAt())
                .build();
    }
}
