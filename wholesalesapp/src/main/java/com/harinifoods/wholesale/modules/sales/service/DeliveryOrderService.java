package com.harinifoods.wholesale.modules.sales.service;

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

import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.inventory.model.Warehouse;
import com.harinifoods.wholesale.modules.inventory.repo.WarehouseRepository;
import com.harinifoods.wholesale.modules.sales.dto.DeliveryOrderCreateRequest;
import com.harinifoods.wholesale.modules.sales.dto.DeliveryOrderDto;
import com.harinifoods.wholesale.modules.sales.dto.DeliveryOrderItemDto;
import com.harinifoods.wholesale.modules.sales.model.DeliveryOrder;
import com.harinifoods.wholesale.modules.sales.model.DeliveryOrderItem;
import com.harinifoods.wholesale.modules.sales.model.SalesOrder;
import com.harinifoods.wholesale.modules.sales.model.SalesOrderItem;
import com.harinifoods.wholesale.modules.sales.repo.DeliveryOrderRepository;
import com.harinifoods.wholesale.modules.sales.repo.SalesOrderRepository;

@Service
@Transactional(readOnly = true)
public class DeliveryOrderService {

    private final DeliveryOrderRepository deliveryOrderRepository;
    private final SalesOrderRepository salesOrderRepository;
    private final WarehouseRepository warehouseRepository;

    public DeliveryOrderService(DeliveryOrderRepository deliveryOrderRepository,
                                SalesOrderRepository salesOrderRepository,
                                WarehouseRepository warehouseRepository) {
        this.deliveryOrderRepository = deliveryOrderRepository;
        this.salesOrderRepository = salesOrderRepository;
        this.warehouseRepository = warehouseRepository;
    }

    public List<DeliveryOrderDto> getAllDeliveries() {
        return deliveryOrderRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public DeliveryOrderDto getDeliveryById(Long id) {
        DeliveryOrder delivery = deliveryOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery Order not found with ID: " + id));
        return toDto(delivery);
    }

    public List<DeliveryOrderDto> getDeliveriesBySalesOrder(Long salesOrderId) {
        return deliveryOrderRepository.findBySalesOrderId(salesOrderId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public DeliveryOrderDto createDelivery(DeliveryOrderCreateRequest request) {
        SalesOrder order = salesOrderRepository.findById(request.getSalesOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Sales Order not found with ID: " + request.getSalesOrderId()));

        Warehouse warehouse = null;
        if (request.getWarehouseId() != null) {
            warehouse = warehouseRepository.findById(request.getWarehouseId()).orElse(null);
        } else if (order.getWarehouseId() != null) {
            warehouse = warehouseRepository.findById(order.getWarehouseId()).orElse(null);
        }

        String deliveryNumber = "DO-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-"
                + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        DeliveryOrder delivery = DeliveryOrder.builder()
                .deliveryNumber(deliveryNumber)
                .salesOrder(order)
                .warehouse(warehouse)
                .deliveryDate(request.getDeliveryDate() != null ? request.getDeliveryDate() : LocalDate.now())
                .vehicleId(request.getVehicleId())
                .driverId(request.getDriverId())
                .status("Dispatched")
                .items(new ArrayList<>())
                .build();

        if (order.getItems() != null) {
            for (SalesOrderItem item : order.getItems()) {
                DeliveryOrderItem dItem = DeliveryOrderItem.builder()
                        .deliveryOrder(delivery)
                        .productVariant(item.getProductVariant())
                        .quantity(item.getQuantity())
                        .deliveredQty(BigDecimal.ZERO)
                        .build();
                delivery.getItems().add(dItem);
            }
        }

        DeliveryOrder saved = deliveryOrderRepository.save(delivery);
        return toDto(saved);
    }

    @Transactional
    public DeliveryOrderDto updateStatus(Long id, String status) {
        DeliveryOrder delivery = deliveryOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery Order not found with ID: " + id));
        delivery.setStatus(status);
        DeliveryOrder saved = deliveryOrderRepository.save(delivery);
        return toDto(saved);
    }

    public DeliveryOrderDto toDto(DeliveryOrder d) {
        if (d == null) return null;

        List<DeliveryOrderItemDto> itemDtos = Collections.emptyList();
        try {
            if (d.getItems() != null) {
                itemDtos = d.getItems().stream()
                        .map(this::toItemDto)
                        .collect(Collectors.toList());
            }
        } catch (Exception ignored) {
        }

        return DeliveryOrderDto.builder()
                .id(d.getId())
                .deliveryNumber(d.getDeliveryNumber())
                .salesOrderId(d.getSalesOrder() != null ? d.getSalesOrder().getId() : null)
                .orderNumber(d.getSalesOrder() != null ? d.getSalesOrder().getOrderNumber() : null)
                .warehouseId(d.getWarehouse() != null ? d.getWarehouse().getId() : null)
                .warehouseName(d.getWarehouse() != null ? d.getWarehouse().getName() : null)
                .deliveryDate(d.getDeliveryDate())
                .vehicleId(d.getVehicleId())
                .driverId(d.getDriverId())
                .status(d.getStatus())
                .createdBy(d.getCreatedBy())
                .createdAt(d.getCreatedAt())
                .items(itemDtos)
                .build();
    }

    public DeliveryOrderItemDto toItemDto(DeliveryOrderItem item) {
        if (item == null) return null;
        return DeliveryOrderItemDto.builder()
                .id(item.getId())
                .productVariantId(item.getProductVariant() != null ? item.getProductVariant().getId() : null)
                .variantName(item.getProductVariant() != null ? item.getProductVariant().getVariantName() : null)
                .sku(item.getProductVariant() != null ? item.getProductVariant().getSku() : null)
                .batchId(item.getBatchId())
                .quantity(item.getQuantity())
                .deliveredQty(item.getDeliveredQty())
                .build();
    }
}
