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
import com.harinifoods.wholesale.modules.inventory.dto.InventoryUpdateRequest;
import com.harinifoods.wholesale.modules.inventory.service.InventoryService;
import com.harinifoods.wholesale.modules.procurement.dto.GoodsReceiptCreateRequest;
import com.harinifoods.wholesale.modules.procurement.dto.GoodsReceiptDto;
import com.harinifoods.wholesale.modules.procurement.dto.GoodsReceiptItemDto;
import com.harinifoods.wholesale.modules.procurement.dto.GoodsReceiptItemRequest;
import com.harinifoods.wholesale.modules.procurement.model.GoodsReceipt;
import com.harinifoods.wholesale.modules.procurement.model.GoodsReceiptItem;
import com.harinifoods.wholesale.modules.procurement.model.PurchaseOrder;
import com.harinifoods.wholesale.modules.procurement.model.PurchaseOrderItem;
import com.harinifoods.wholesale.modules.procurement.repo.GoodsReceiptItemRepository;
import com.harinifoods.wholesale.modules.procurement.repo.GoodsReceiptRepository;
import com.harinifoods.wholesale.modules.procurement.repo.PurchaseOrderItemRepository;
import com.harinifoods.wholesale.modules.procurement.repo.PurchaseOrderRepository;

@Service
@Transactional(readOnly = true)
public class GoodsReceiptService {

    private final GoodsReceiptRepository goodsReceiptRepository;
    private final GoodsReceiptItemRepository goodsReceiptItemRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final PurchaseOrderItemRepository purchaseOrderItemRepository;
    private final ProductVariantRepository productVariantRepository;
    private final InventoryService inventoryService;

    public GoodsReceiptService(GoodsReceiptRepository goodsReceiptRepository,
                               GoodsReceiptItemRepository goodsReceiptItemRepository,
                               PurchaseOrderRepository purchaseOrderRepository,
                               PurchaseOrderItemRepository purchaseOrderItemRepository,
                               ProductVariantRepository productVariantRepository,
                               InventoryService inventoryService) {
        this.goodsReceiptRepository = goodsReceiptRepository;
        this.goodsReceiptItemRepository = goodsReceiptItemRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.purchaseOrderItemRepository = purchaseOrderItemRepository;
        this.productVariantRepository = productVariantRepository;
        this.inventoryService = inventoryService;
    }

    public List<GoodsReceiptDto> getAllGoodsReceipts() {
        return goodsReceiptRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public GoodsReceiptDto getGoodsReceiptById(Long id) {
        GoodsReceipt gr = findGoodsReceiptEntityById(id);
        return toDto(gr);
    }

    public List<GoodsReceiptDto> getGoodsReceiptsByPurchaseOrder(Long purchaseOrderId) {
        return goodsReceiptRepository.findByPurchaseOrderIdOrderByCreatedAtDesc(purchaseOrderId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public GoodsReceipt findGoodsReceiptEntityById(Long id) {
        return goodsReceiptRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Goods Receipt not found with ID: " + id));
    }

    @Transactional
    public GoodsReceiptDto createGoodsReceipt(GoodsReceiptCreateRequest request) {
        PurchaseOrder po = purchaseOrderRepository.findById(request.getPurchaseOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Purchase Order not found with ID: " + request.getPurchaseOrderId()));

        if ("Cancelled".equalsIgnoreCase(po.getStatus())) {
            throw new BadRequestException("Cannot create Goods Receipt for a cancelled Purchase Order");
        }

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BadRequestException("Goods Receipt must contain at least one received item");
        }

        String grNumber = "GRN-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-"
                + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        LocalDate receiptDate = request.getReceiptDate() != null ? request.getReceiptDate() : LocalDate.now();

        GoodsReceipt gr = GoodsReceipt.builder()
                .grNumber(grNumber)
                .purchaseOrder(po)
                .receiptDate(receiptDate)
                .status("Received")
                .items(new ArrayList<>())
                .build();

        for (GoodsReceiptItemRequest itemReq : request.getItems()) {
            ProductVariant variant = productVariantRepository.findById(itemReq.getProductVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product Variant not found with ID: " + itemReq.getProductVariantId()));

            PurchaseOrderItem poItem = null;
            if (itemReq.getPurchaseOrderItemId() != null) {
                poItem = purchaseOrderItemRepository.findById(itemReq.getPurchaseOrderItemId()).orElse(null);
            }

            BigDecimal unitPrice = itemReq.getUnitPrice();
            if (unitPrice == null && poItem != null) {
                unitPrice = poItem.getUnitPrice();
            }
            if (unitPrice == null) {
                unitPrice = BigDecimal.ZERO;
            }

            GoodsReceiptItem item = GoodsReceiptItem.builder()
                    .goodsReceipt(gr)
                    .purchaseOrderItem(poItem)
                    .productVariant(variant)
                    .batchId(itemReq.getBatchId())
                    .quantity(itemReq.getQuantity())
                    .unitPrice(unitPrice)
                    .expiryDate(itemReq.getExpiryDate())
                    .build();

            gr.getItems().add(item);

            // Inward stock into inventory for warehouse
            inventoryService.adjustStock(InventoryUpdateRequest.builder()
                    .warehouseId(po.getWarehouseId())
                    .productVariantId(variant.getId())
                    .adjustment(itemReq.getQuantity())
                    .build());
        }

        // Mark purchase order as received
        po.setStatus("Received");
        purchaseOrderRepository.save(po);

        GoodsReceipt saved = goodsReceiptRepository.save(gr);
        return toDto(saved);
    }

    public GoodsReceiptDto toDto(GoodsReceipt gr) {
        if (gr == null) return null;

        List<GoodsReceiptItemDto> itemDtos = Collections.emptyList();
        try {
            if (gr.getItems() != null) {
                itemDtos = gr.getItems().stream()
                        .map(this::toItemDto)
                        .collect(Collectors.toList());
            }
        } catch (Exception ignored) {
        }

        return GoodsReceiptDto.builder()
                .id(gr.getId())
                .grNumber(gr.getGrNumber())
                .purchaseOrderId(gr.getPurchaseOrder() != null ? gr.getPurchaseOrder().getId() : null)
                .poNumber(gr.getPurchaseOrder() != null ? gr.getPurchaseOrder().getPoNumber() : null)
                .warehouseId(gr.getPurchaseOrder() != null ? gr.getPurchaseOrder().getWarehouseId() : null)
                .receiptDate(gr.getReceiptDate())
                .status(gr.getStatus())
                .createdBy(gr.getCreatedBy())
                .createdAt(gr.getCreatedAt())
                .updatedAt(gr.getUpdatedAt())
                .items(itemDtos)
                .build();
    }

    public GoodsReceiptItemDto toItemDto(GoodsReceiptItem item) {
        if (item == null) return null;

        return GoodsReceiptItemDto.builder()
                .id(item.getId())
                .purchaseOrderItemId(item.getPurchaseOrderItem() != null ? item.getPurchaseOrderItem().getId() : null)
                .productVariantId(item.getProductVariant() != null ? item.getProductVariant().getId() : null)
                .variantName(item.getProductVariant() != null ? item.getProductVariant().getVariantName() : null)
                .sku(item.getProductVariant() != null ? item.getProductVariant().getSku() : null)
                .batchId(item.getBatchId())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .expiryDate(item.getExpiryDate())
                .build();
    }
}
