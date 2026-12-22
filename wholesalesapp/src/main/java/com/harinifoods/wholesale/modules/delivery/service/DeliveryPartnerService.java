package com.harinifoods.wholesale.modules.delivery.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harinifoods.wholesale.common.exception.BadRequestException;
import com.harinifoods.wholesale.common.exception.InvalidCredentialsException;
import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.delivery.dto.DeliveryPartnerCreateRequest;
import com.harinifoods.wholesale.modules.delivery.dto.DeliveryPartnerDto;
import com.harinifoods.wholesale.modules.delivery.model.DeliveryPartner;
import com.harinifoods.wholesale.modules.delivery.repo.DeliveryPartnerRepository;
import com.harinifoods.wholesale.modules.sales.dto.SalesOrderDto;
import com.harinifoods.wholesale.modules.sales.model.SalesOrder;
import com.harinifoods.wholesale.modules.sales.repo.SalesOrderRepository;
import com.harinifoods.wholesale.modules.sales.service.SalesOrderService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DeliveryPartnerService {

    private final DeliveryPartnerRepository deliveryPartnerRepository;
    private final SalesOrderRepository salesOrderRepository;
    private final SalesOrderService salesOrderService;

    public List<DeliveryPartnerDto> listAll() {
        return deliveryPartnerRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public DeliveryPartnerDto getById(Long id) {
        DeliveryPartner partner = deliveryPartnerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery partner not found with ID: " + id));
        return toDto(partner);
    }

    @Transactional
    public DeliveryPartnerDto register(DeliveryPartnerCreateRequest request) {
        String cleanMobile = request.getMobile() != null ? request.getMobile().trim() : "";
        if (cleanMobile.isBlank()) {
            throw new BadRequestException("Mobile number is required");
        }
        if (deliveryPartnerRepository.existsByMobile(cleanMobile)) {
            throw new BadRequestException("A delivery partner with this mobile number already exists");
        }

        String partnerCode = request.getPartnerCode();
        if (partnerCode == null || partnerCode.isBlank()) {
            partnerCode = "DP-" + System.currentTimeMillis() % 1000000;
        }

        DeliveryPartner partner = DeliveryPartner.builder()
                .partnerCode(partnerCode)
                .name(request.getName().trim())
                .mobile(cleanMobile)
                .email(request.getEmail())
                .passwordHash(request.getPassword())
                .vehicleType(request.getVehicleType() != null ? request.getVehicleType() : "Mini Truck")
                .vehicleNumber(request.getVehicleNumber())
                .licenseNumber(request.getLicenseNumber())
                .city(request.getCity())
                .status("Active")
                .availabilityStatus("Available")
                .build();

        return toDto(deliveryPartnerRepository.save(partner));
    }

    public DeliveryPartnerDto login(String mobile, String password) {
        if (mobile == null || mobile.isBlank()) {
            throw new InvalidCredentialsException("Please enter your registered mobile number");
        }
        DeliveryPartner partner = deliveryPartnerRepository.findByMobile(mobile.trim())
                .orElseThrow(() -> new InvalidCredentialsException("No delivery partner found with this mobile number"));

        if (password == null || !password.equals(partner.getPasswordHash())) {
            throw new InvalidCredentialsException("Incorrect password. Please try again.");
        }

        if (!"Active".equalsIgnoreCase(partner.getStatus())) {
            throw new InvalidCredentialsException("Delivery partner account is currently " + partner.getStatus());
        }

        return toDto(partner);
    }

    public List<SalesOrderDto> getAssignedOrders(Long partnerId, String statusFilter, String assignmentStatusFilter) {
        getById(partnerId);
        return salesOrderRepository.findByDeliveryPartnerIdOrderByCreatedAtDesc(partnerId).stream()
                .filter(order -> {
                    if (statusFilter != null && !statusFilter.isBlank() && !"All".equalsIgnoreCase(statusFilter)) {
                        if (order.getStatus() == null || !order.getStatus().equalsIgnoreCase(statusFilter)) {
                            return false;
                        }
                    }
                    if (assignmentStatusFilter != null && !assignmentStatusFilter.isBlank() && !"All".equalsIgnoreCase(assignmentStatusFilter)) {
                        if (order.getDeliveryAssignmentStatus() == null
                                || !order.getDeliveryAssignmentStatus().equalsIgnoreCase(assignmentStatusFilter)) {
                            return false;
                        }
                    }
                    return true;
                })
                .map(salesOrderService::toDto)
                .collect(Collectors.toList());
    }

    public List<SalesOrderDto> getDeliveredOrders(Long partnerId) {
        return getAssignedOrders(partnerId, "Delivered", null);
    }

    @Transactional
    public SalesOrderDto acceptOrder(Long partnerId, Long orderId) {
        SalesOrder order = getOrderForPartner(partnerId, orderId);
        order.setDeliveryAssignmentStatus("Accepted");
        order.setDeliveryRejectionReason(null);
        String currentStatus = order.getStatus() != null ? order.getStatus().trim() : "";
        if (currentStatus.isEmpty()
                || "Pending".equalsIgnoreCase(currentStatus)
                || "Processing".equalsIgnoreCase(currentStatus)
                || "Confirmed".equalsIgnoreCase(currentStatus)) {
            order.setStatus("Accepted");
        }
        order.setUpdatedAt(LocalDateTime.now());
        return salesOrderService.toDto(salesOrderRepository.save(order));
    }

    @Transactional
    public SalesOrderDto rejectOrder(Long partnerId, Long orderId, String reason) {
        SalesOrder order = getOrderForPartner(partnerId, orderId);
        order.setDeliveryAssignmentStatus("Rejected");
        order.setDeliveryRejectionReason(
                (reason != null && !reason.isBlank()) ? reason.trim() : "Rejected by delivery partner");
        order.setUpdatedAt(LocalDateTime.now());
        return salesOrderService.toDto(salesOrderRepository.save(order));
    }

    @Transactional
    public SalesOrderDto updateOrderStatus(Long partnerId, Long orderId, String status) {
        if (status == null || status.isBlank()) {
            throw new BadRequestException("Order status is required");
        }
        SalesOrder order = getOrderForPartner(partnerId, orderId);
        if ("Rejected".equalsIgnoreCase(order.getDeliveryAssignmentStatus())) {
            throw new BadRequestException("Cannot update status of a rejected order");
        }
        if (!"Accepted".equalsIgnoreCase(order.getDeliveryAssignmentStatus())) {
            order.setDeliveryAssignmentStatus("Accepted");
        }
        order.setStatus(status.trim());
        order.setUpdatedAt(LocalDateTime.now());
        return salesOrderService.toDto(salesOrderRepository.save(order));
    }

    private SalesOrder getOrderForPartner(Long partnerId, Long orderId) {
        SalesOrder order = salesOrderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Sales order not found with id: " + orderId));
        if (order.getDeliveryPartner() == null || !order.getDeliveryPartner().getId().equals(partnerId)) {
            throw new BadRequestException("Order #" + orderId + " is not assigned to this delivery partner");
        }
        return order;
    }

    private DeliveryPartnerDto toDto(DeliveryPartner partner) {
        return DeliveryPartnerDto.builder()
                .id(partner.getId())
                .partnerCode(partner.getPartnerCode())
                .name(partner.getName())
                .mobile(partner.getMobile())
                .email(partner.getEmail())
                .vehicleType(partner.getVehicleType())
                .vehicleNumber(partner.getVehicleNumber())
                .licenseNumber(partner.getLicenseNumber())
                .city(partner.getCity())
                .status(partner.getStatus())
                .availabilityStatus(partner.getAvailabilityStatus())
                .createdAt(partner.getCreatedAt())
                .build();
    }
}
