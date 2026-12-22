package com.harinifoods.wholesale.modules.sales.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harinifoods.wholesale.common.exception.BadRequestException;
import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.catalog.model.ProductVariant;
import com.harinifoods.wholesale.modules.catalog.repo.ProductVariantRepository;
import com.harinifoods.wholesale.modules.delivery.model.DeliveryPartner;
import com.harinifoods.wholesale.modules.delivery.repo.DeliveryPartnerRepository;
import com.harinifoods.wholesale.modules.inventory.dto.InventoryUpdateRequest;
import com.harinifoods.wholesale.modules.inventory.service.InventoryService;
import com.harinifoods.wholesale.modules.ledger.dto.CustomerBalanceDto;
import com.harinifoods.wholesale.modules.ledger.service.CustomerLedgerService;
import com.harinifoods.wholesale.modules.party.customer.model.Customer;
import com.harinifoods.wholesale.modules.party.customer.repo.CustomerRepository;
import com.harinifoods.wholesale.modules.pricing.service.PricingService;
import com.harinifoods.wholesale.modules.sales.dto.SalesOrderCreateRequest;
import com.harinifoods.wholesale.modules.sales.dto.SalesOrderDto;
import com.harinifoods.wholesale.modules.sales.dto.SalesOrderItemDto;
import com.harinifoods.wholesale.modules.sales.model.SalesOrder;
import com.harinifoods.wholesale.modules.sales.model.SalesOrderItem;
import com.harinifoods.wholesale.modules.sales.repo.SalesOrderItemRepository;
import com.harinifoods.wholesale.modules.sales.repo.SalesOrderRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SalesOrderService {

    private final SalesOrderRepository salesOrderRepository;
    private final SalesOrderItemRepository salesOrderItemRepository;
    private final CustomerRepository customerRepository;
    private final DeliveryPartnerRepository deliveryPartnerRepository;
    private final ProductVariantRepository productVariantRepository;
    private final PricingService pricingService;
    private final InventoryService inventoryService;
    private final CustomerLedgerService customerLedgerService;

    public List<SalesOrderDto> listAll() {
        return salesOrderRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public SalesOrderDto getById(Long id) {
        SalesOrder order = salesOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sales order not found with id: " + id));
        return toDto(order);
    }

    public List<SalesOrderDto> listByCustomer(Long customerId) {
        return salesOrderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public SalesOrderDto createOrder(SalesOrderCreateRequest request) {
        if (request.getCustomerId() == null) {
            throw new BadRequestException("Customer ID is required");
        }
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BadRequestException("Order must have at least one item");
        }

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + request.getCustomerId()));

        Long warehouseId = request.getWarehouseId() != null ? request.getWarehouseId() : 1L;

        String orderNumber = "SO-" + System.currentTimeMillis();

        SalesOrder order = SalesOrder.builder()
                .orderNumber(orderNumber)
                .customer(customer)
                .warehouseId(warehouseId)
                .orderDate(LocalDate.now())
                .requiredDelivery(LocalDate.now().plusDays(2))
                .status("Pending")
                .discountAmount(BigDecimal.ZERO)
                .taxAmount(BigDecimal.ZERO)
                .subtotal(BigDecimal.ZERO)
                .totalAmount(BigDecimal.ZERO)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        BigDecimal subtotal = BigDecimal.ZERO;
        List<SalesOrderItem> orderItems = new ArrayList<>();

        for (SalesOrderItemDto itemDto : request.getItems()) {
            ProductVariant variant = productVariantRepository.findById(itemDto.getProductVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException("ProductVariant not found with id: " + itemDto.getProductVariantId()));

            BigDecimal qty = itemDto.getQuantity() != null && itemDto.getQuantity().compareTo(BigDecimal.ZERO) > 0
                    ? itemDto.getQuantity()
                    : BigDecimal.ONE;

            // Calculate unit price from tiered pricing
            BigDecimal unitPrice = pricingService.calculateUnitPrice(variant.getId(), qty);
            BigDecimal lineTotal = unitPrice.multiply(qty).setScale(2, RoundingMode.HALF_UP);

            // Reserve/Deduct inventory atomically
            inventoryService.adjustStock(InventoryUpdateRequest.builder()
                    .productVariantId(variant.getId())
                    .warehouseId(warehouseId)
                    .adjustment(qty.negate())
                    .build());

            SalesOrderItem orderItem = SalesOrderItem.builder()
                    .salesOrder(order)
                    .productVariant(variant)
                    .quantity(qty)
                    .unitPrice(unitPrice)
                    .discountAmount(BigDecimal.ZERO)
                    .taxAmount(BigDecimal.ZERO)
                    .totalAmount(lineTotal)
                    .build();

            orderItems.add(orderItem);
            subtotal = subtotal.add(lineTotal);
        }

        order.setSubtotal(subtotal);
        order.setTotalAmount(subtotal);
        order.setItems(orderItems);

        boolean isCreditOrder = request.getPaymentMethod() != null
                && "credit".equalsIgnoreCase(request.getPaymentMethod().trim());
        if (isCreditOrder) {
            CustomerBalanceDto balanceSummary = customerLedgerService.getCustomerBalanceSummary(customer.getId());
            BigDecimal creditLimit = balanceSummary.getCreditLimit() != null ? balanceSummary.getCreditLimit() : BigDecimal.ZERO;
            BigDecimal availableCredit = balanceSummary.getAvailableCredit() != null ? balanceSummary.getAvailableCredit() : BigDecimal.ZERO;
            if (creditLimit.compareTo(BigDecimal.ZERO) <= 0 || availableCredit.compareTo(subtotal) < 0) {
                throw new BadRequestException(
                        "Insufficient wholesale credit limit. Available: ₹" + availableCredit + ", Order total: ₹" + subtotal);
            }
        }

        SalesOrder savedOrder = salesOrderRepository.save(order);

        if (isCreditOrder) {
            customerLedgerService.recordDebit(
                    customer,
                    null,
                    savedOrder.getTotalAmount(),
                    "Wholesale Order " + savedOrder.getOrderNumber() + " (Credit)");
        }

        return toDto(savedOrder);
    }

    @Transactional
    public SalesOrderDto updateStatus(Long id, String status) {
        SalesOrder order = salesOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sales order not found with id: " + id));
        order.setStatus(status);
        order.setUpdatedAt(LocalDateTime.now());
        SalesOrder saved = salesOrderRepository.save(order);
        return toDto(saved);
    }

    @Transactional
    public SalesOrderDto assignDeliveryPartner(Long id, Long deliveryPartnerId) {
        SalesOrder order = salesOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sales order not found with id: " + id));

        if (deliveryPartnerId == null) {
            order.setDeliveryPartner(null);
            order.setDeliveryAssignmentStatus(null);
            order.setDeliveryRejectionReason(null);
        } else {
            DeliveryPartner partner = deliveryPartnerRepository.findById(deliveryPartnerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Delivery partner not found with id: " + deliveryPartnerId));
            order.setDeliveryPartner(partner);
            order.setDeliveryAssignmentStatus("Assigned");
            order.setDeliveryRejectionReason(null);
        }

        order.setUpdatedAt(LocalDateTime.now());
        SalesOrder saved = salesOrderRepository.save(order);
        return toDto(saved);
    }

    public SalesOrderDto toDto(SalesOrder order) {
        List<SalesOrderItemDto> itemDtos = (order.getItems() != null ? order.getItems() : salesOrderItemRepository.findBySalesOrderId(order.getId()))
                .stream().map(item -> SalesOrderItemDto.builder()
                        .id(item.getId())
                        .productVariantId(item.getProductVariant() != null ? item.getProductVariant().getId() : null)
                        .variantName(item.getProductVariant() != null ? item.getProductVariant().getVariantName() : null)
                        .sku(item.getProductVariant() != null ? item.getProductVariant().getSku() : null)
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .discountAmount(item.getDiscountAmount())
                        .taxAmount(item.getTaxAmount())
                        .totalPrice(item.getTotalAmount())
                        .build())
                .collect(Collectors.toList());

        return SalesOrderDto.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .customerId(order.getCustomer() != null ? order.getCustomer().getId() : null)
                .customerName(order.getCustomer() != null ? order.getCustomer().getName() : null)
                .warehouseId(order.getWarehouseId())
                .orderDate(order.getOrderDate())
                .requiredDelivery(order.getRequiredDelivery())
                .subtotal(order.getSubtotal())
                .discountAmount(order.getDiscountAmount())
                .taxAmount(order.getTaxAmount())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .deliveryPartnerId(order.getDeliveryPartner() != null ? order.getDeliveryPartner().getId() : null)
                .deliveryPartnerName(order.getDeliveryPartner() != null ? order.getDeliveryPartner().getName() : null)
                .deliveryAssignmentStatus(order.getDeliveryAssignmentStatus())
                .deliveryRejectionReason(order.getDeliveryRejectionReason())
                .createdAt(order.getCreatedAt())
                .items(itemDtos)
                .build();
    }
}
