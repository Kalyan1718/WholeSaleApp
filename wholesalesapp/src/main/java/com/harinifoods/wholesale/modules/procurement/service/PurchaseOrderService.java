package com.harinifoods.wholesale.modules.procurement.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harinifoods.wholesale.common.exception.BadRequestException;
import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.catalog.model.ProductVariant;
import com.harinifoods.wholesale.modules.catalog.repo.ProductVariantRepository;
import com.harinifoods.wholesale.modules.inventory.repo.WarehouseRepository;
import com.harinifoods.wholesale.modules.party.supplier.model.Supplier;
import com.harinifoods.wholesale.modules.party.supplier.repo.SupplierRepository;
import com.harinifoods.wholesale.modules.procurement.dto.PurchaseOrderCreateRequest;
import com.harinifoods.wholesale.modules.procurement.dto.PurchaseOrderDto;
import com.harinifoods.wholesale.modules.procurement.dto.PurchaseOrderItemDto;
import com.harinifoods.wholesale.modules.procurement.dto.PurchaseOrderItemRequest;
import com.harinifoods.wholesale.modules.procurement.model.PurchaseOrder;
import com.harinifoods.wholesale.modules.procurement.model.PurchaseOrderItem;
import com.harinifoods.wholesale.modules.procurement.repo.PurchaseOrderRepository;

@Service
@Transactional(readOnly = true)
public class PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final SupplierRepository supplierRepository;
    private final WarehouseRepository warehouseRepository;
    private final ProductVariantRepository productVariantRepository;

    public PurchaseOrderService(PurchaseOrderRepository purchaseOrderRepository,
                                SupplierRepository supplierRepository,
                                WarehouseRepository warehouseRepository,
                                ProductVariantRepository productVariantRepository) {
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.supplierRepository = supplierRepository;
        this.warehouseRepository = warehouseRepository;
        this.productVariantRepository = productVariantRepository;
    }

    public List<PurchaseOrderDto> getAllPurchaseOrders() {
        return purchaseOrderRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public PurchaseOrderDto getPurchaseOrderById(Long id) {
        PurchaseOrder po = findPurchaseOrderEntityById(id);
        return toDto(po);
    }

    public List<PurchaseOrderDto> getPurchaseOrdersBySupplier(Long supplierId) {
        return purchaseOrderRepository.findBySupplierIdOrderByCreatedAtDesc(supplierId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public PurchaseOrder findPurchaseOrderEntityById(Long id) {
        return purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase Order not found with ID: " + id));
    }

    @Transactional
    public PurchaseOrderDto createPurchaseOrder(PurchaseOrderCreateRequest request) {
        Supplier supplier = supplierRepository.findById(request.getSupplierId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with ID: " + request.getSupplierId()));

        if (!warehouseRepository.existsById(request.getWarehouseId())) {
            throw new ResourceNotFoundException("Warehouse not found with ID: " + request.getWarehouseId());
        }

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BadRequestException("Purchase order must contain at least one item");
        }

        String poNumber = "PO-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-"
                + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        PurchaseOrder po = PurchaseOrder.builder()
                .poNumber(poNumber)
                .supplier(supplier)
                .warehouseId(request.getWarehouseId())
                .orderDate(LocalDate.now())
                .expectedDelivery(request.getExpectedDelivery())
                .status("Created")
                .items(new ArrayList<>())
                .build();

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal totalTax = BigDecimal.ZERO;

        for (PurchaseOrderItemRequest itemReq : request.getItems()) {
            ProductVariant variant = productVariantRepository.findById(itemReq.getProductVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product Variant not found with ID: " + itemReq.getProductVariantId()));

            BigDecimal qty = itemReq.getQuantity();
            BigDecimal unitPrice = itemReq.getUnitPrice();
            BigDecimal lineTotal = unitPrice.multiply(qty);
            BigDecimal tax = itemReq.getTaxAmount() != null ? itemReq.getTaxAmount() : BigDecimal.ZERO;

            subtotal = subtotal.add(lineTotal);
            totalTax = totalTax.add(tax);

            PurchaseOrderItem item = PurchaseOrderItem.builder()
                    .purchaseOrder(po)
                    .productVariant(variant)
                    .quantity(qty)
                    .unitPrice(unitPrice)
                    .taxAmount(tax)
                    .expectedDate(itemReq.getExpectedDate() != null ? itemReq.getExpectedDate() : request.getExpectedDelivery())
                    .build();

            po.getItems().add(item);
        }

        po.setSubtotal(subtotal);
        po.setTaxAmount(totalTax);
        po.setTotalAmount(subtotal.add(totalTax));

        PurchaseOrder saved = purchaseOrderRepository.save(po);
        return toDto(saved);
    }

    @Transactional
    public PurchaseOrderDto updateStatus(Long id, String status) {
        PurchaseOrder po = findPurchaseOrderEntityById(id);
        po.setStatus(status);
        PurchaseOrder updated = purchaseOrderRepository.save(po);
        return toDto(updated);
    }

    public PurchaseOrderDto toDto(PurchaseOrder po) {
        if (po == null) return null;

        List<PurchaseOrderItemDto> itemDtos = Collections.emptyList();
        try {
            if (po.getItems() != null) {
                itemDtos = po.getItems().stream()
                        .map(this::toItemDto)
                        .collect(Collectors.toList());
            }
        } catch (Exception ignored) {
        }

        return PurchaseOrderDto.builder()
                .id(po.getId())
                .poNumber(po.getPoNumber())
                .supplierId(po.getSupplier() != null ? po.getSupplier().getId() : null)
                .supplierName(po.getSupplier() != null ? po.getSupplier().getName() : null)
                .warehouseId(po.getWarehouseId())
                .orderDate(po.getOrderDate())
                .expectedDelivery(po.getExpectedDelivery())
                .subtotal(po.getSubtotal())
                .taxAmount(po.getTaxAmount())
                .totalAmount(po.getTotalAmount())
                .status(po.getStatus())
                .createdBy(po.getCreatedBy())
                .createdAt(po.getCreatedAt())
                .updatedAt(po.getUpdatedAt())
                .items(itemDtos)
                .build();
    }

    public PurchaseOrderItemDto toItemDto(PurchaseOrderItem item) {
        if (item == null) return null;

        BigDecimal lineTotal = BigDecimal.ZERO;
        if (item.getQuantity() != null && item.getUnitPrice() != null) {
            lineTotal = item.getQuantity().multiply(item.getUnitPrice());
            if (item.getTaxAmount() != null) {
                lineTotal = lineTotal.add(item.getTaxAmount());
            }
        }

        return PurchaseOrderItemDto.builder()
                .id(item.getId())
                .productVariantId(item.getProductVariant() != null ? item.getProductVariant().getId() : null)
                .variantName(item.getProductVariant() != null ? item.getProductVariant().getVariantName() : null)
                .sku(item.getProductVariant() != null ? item.getProductVariant().getSku() : null)
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .taxAmount(item.getTaxAmount())
                .lineTotal(lineTotal)
                .expectedDate(item.getExpectedDate())
                .build();
    }
}
