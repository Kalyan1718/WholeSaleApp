package com.harinifoods.wholesale.modules.party.customer.service;

import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harinifoods.wholesale.common.exception.InvalidCredentialsException;
import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.party.customer.dto.CustomerAddressDto;
import com.harinifoods.wholesale.modules.party.customer.dto.CustomerCreateRequest;
import com.harinifoods.wholesale.modules.party.customer.dto.CustomerDto;
import com.harinifoods.wholesale.modules.party.customer.model.Customer;
import com.harinifoods.wholesale.modules.party.customer.model.CustomerAddress;
import com.harinifoods.wholesale.modules.party.customer.model.CustomerGroup;
import com.harinifoods.wholesale.modules.party.customer.repo.CustomerAddressRepository;
import com.harinifoods.wholesale.modules.party.customer.repo.CustomerGroupRepository;
import com.harinifoods.wholesale.modules.party.customer.repo.CustomerRepository;

@Service
@Transactional(readOnly = true)
public class CustomerService {

    private final CustomerRepository customerRepo;
    private final CustomerGroupRepository customerGroupRepo;
    private final CustomerAddressRepository customerAddressRepo;

    public CustomerService(CustomerRepository customerRepo,
                           CustomerGroupRepository customerGroupRepo,
                           CustomerAddressRepository customerAddressRepo) {
        this.customerRepo = customerRepo;
        this.customerGroupRepo = customerGroupRepo;
        this.customerAddressRepo = customerAddressRepo;
    }

    public List<CustomerDto> getAllCustomers() {
        return customerRepo.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public CustomerDto getCustomerById(Long id) {
        Customer customer = findCustomerEntityById(id);
        return toDto(customer);
    }

    public CustomerDto login(String mobile) {
        if (mobile == null || mobile.isBlank()) {
            throw new InvalidCredentialsException("Incorrect mobile number, Please check mobile number");
        }
        Customer customer = customerRepo.findByMobile(mobile.trim())
                .orElseThrow(() -> new InvalidCredentialsException("Incorrect mobile number, Please check mobile number"));
        return toDto(customer);
    }

    public Customer findCustomerEntityById(Long id) {
        return customerRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + id));
    }

    @Transactional
    public CustomerDto createCustomer(CustomerCreateRequest request) {
        Customer customer = new Customer();
        customer.setName(request.getName());
        customer.setCustomerCode(request.getCustomerCode() != null && !request.getCustomerCode().isBlank()
                ? request.getCustomerCode()
                : "CUST-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        customer.setMobile(request.getMobile());
        customer.setEmail(request.getEmail());
        customer.setGstNumber(request.getGstNumber());
        customer.setPanNumber(request.getPanNumber());
        customer.setCreditLimit(request.getCreditLimit());
        customer.setCreditDays(request.getCreditDays());
        customer.setStatus(request.getStatus() != null ? request.getStatus() : "Active");

        if (request.getCustomerGroupId() != null) {
            CustomerGroup group = customerGroupRepo.findById(request.getCustomerGroupId())
                    .orElseThrow(() -> new ResourceNotFoundException("CustomerGroup not found with ID: " + request.getCustomerGroupId()));
            customer.setCustomerGroup(group);
        }

        Customer saved = customerRepo.save(customer);

        if (request.getAddressLine1() != null && !request.getAddressLine1().isBlank()) {
            CustomerAddress address = new CustomerAddress();
            address.setCustomer(saved);
            address.setAddressType(request.getAddressType() != null ? request.getAddressType() : "Billing");
            address.setAddressLine1(request.getAddressLine1());
            address.setAddressLine2(request.getAddressLine2());
            address.setCity(request.getCity());
            address.setDistrict(request.getDistrict());
            address.setState(request.getState());
            address.setPincode(request.getPincode());
            address.setIsDefault(true);
            customerAddressRepo.save(address);
        }

        return toDto(saved);
    }

    @Transactional
    public CustomerDto updateCustomer(Long id, CustomerCreateRequest request) {
        Customer customer = findCustomerEntityById(id);
        if (request.getName() != null) customer.setName(request.getName());
        if (request.getMobile() != null) customer.setMobile(request.getMobile());
        if (request.getEmail() != null) customer.setEmail(request.getEmail());
        if (request.getGstNumber() != null) customer.setGstNumber(request.getGstNumber());
        if (request.getPanNumber() != null) customer.setPanNumber(request.getPanNumber());
        if (request.getCreditLimit() != null) customer.setCreditLimit(request.getCreditLimit());
        if (request.getCreditDays() != null) customer.setCreditDays(request.getCreditDays());
        if (request.getStatus() != null) customer.setStatus(request.getStatus());

        if (request.getCustomerGroupId() != null) {
            CustomerGroup group = customerGroupRepo.findById(request.getCustomerGroupId())
                    .orElseThrow(() -> new ResourceNotFoundException("CustomerGroup not found with ID: " + request.getCustomerGroupId()));
            customer.setCustomerGroup(group);
        }

        Customer saved = customerRepo.save(customer);
        return toDto(saved);
    }

    public CustomerDto toDto(Customer customer) {
        if (customer == null) return null;

        List<CustomerAddressDto> addressDtos = Collections.emptyList();
        try {
            if (customer.getAddresses() != null) {
                addressDtos = customer.getAddresses().stream()
                        .map(this::toAddressDto)
                        .collect(Collectors.toList());
            }
        } catch (Exception ignored) {
            // in case lazy collection is not initialized, fallback to empty list
        }

        return CustomerDto.builder()
                .id(customer.getId())
                .customerCode(customer.getCustomerCode())
                .name(customer.getName())
                .mobile(customer.getMobile())
                .email(customer.getEmail())
                .gstNumber(customer.getGstNumber())
                .panNumber(customer.getPanNumber())
                .creditLimit(customer.getCreditLimit())
                .creditDays(customer.getCreditDays())
                .status(customer.getStatus())
                .customerGroupId(customer.getCustomerGroup() != null ? customer.getCustomerGroup().getId() : null)
                .customerGroupName(customer.getCustomerGroup() != null ? customer.getCustomerGroup().getName() : null)
                .createdAt(customer.getCreatedAt())
                .updatedAt(customer.getUpdatedAt())
                .addresses(addressDtos)
                .build();
    }

    public CustomerAddressDto toAddressDto(CustomerAddress address) {
        if (address == null) return null;
        return CustomerAddressDto.builder()
                .id(address.getId())
                .customerId(address.getCustomer() != null ? address.getCustomer().getId() : null)
                .addressType(address.getAddressType())
                .addressLine1(address.getAddressLine1())
                .addressLine2(address.getAddressLine2())
                .city(address.getCity())
                .district(address.getDistrict())
                .state(address.getState())
                .pincode(address.getPincode())
                .isDefault(address.getIsDefault())
                .build();
    }
}
