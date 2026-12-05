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
import com.harinifoods.wholesale.modules.sales.dto.SalesInvoiceCreateRequest;
import com.harinifoods.wholesale.modules.sales.dto.SalesInvoiceDto;
import com.harinifoods.wholesale.modules.sales.dto.SalesInvoiceItemDto;
import com.harinifoods.wholesale.modules.sales.model.SalesInvoice;
import com.harinifoods.wholesale.modules.sales.model.SalesInvoiceItem;
import com.harinifoods.wholesale.modules.sales.model.SalesOrder;
import com.harinifoods.wholesale.modules.sales.model.SalesOrderItem;
import com.harinifoods.wholesale.modules.sales.repo.SalesInvoiceRepository;
import com.harinifoods.wholesale.modules.sales.repo.SalesOrderRepository;

@Service
@Transactional(readOnly = true)
public class SalesInvoiceService {

    private final SalesInvoiceRepository salesInvoiceRepository;
    private final SalesOrderRepository salesOrderRepository;

    public SalesInvoiceService(SalesInvoiceRepository salesInvoiceRepository,
                               SalesOrderRepository salesOrderRepository) {
        this.salesInvoiceRepository = salesInvoiceRepository;
        this.salesOrderRepository = salesOrderRepository;
    }

    public List<SalesInvoiceDto> getAllInvoices() {
        return salesInvoiceRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public SalesInvoiceDto getInvoiceById(Long id) {
        SalesInvoice invoice = salesInvoiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found with ID: " + id));
        return toDto(invoice);
    }

    public List<SalesInvoiceDto> getInvoicesByCustomer(Long customerId) {
        return salesInvoiceRepository.findByCustomerIdOrderByInvoiceDateDesc(customerId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public SalesInvoiceDto createInvoice(SalesInvoiceCreateRequest request) {
        SalesOrder order = salesOrderRepository.findById(request.getSalesOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Sales Order not found with ID: " + request.getSalesOrderId()));

        String invoiceNumber = "INV-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-"
                + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        LocalDate invDate = request.getInvoiceDate() != null ? request.getInvoiceDate() : LocalDate.now();
        LocalDate dueDate = request.getDueDate() != null ? request.getDueDate() : invDate.plusDays(30);

        SalesInvoice invoice = SalesInvoice.builder()
                .invoiceNumber(invoiceNumber)
                .salesOrder(order)
                .customer(order.getCustomer())
                .invoiceDate(invDate)
                .dueDate(dueDate)
                .status("Issued")
                .items(new ArrayList<>())
                .build();

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal taxTotal = BigDecimal.ZERO;

        if (order.getItems() != null) {
            for (SalesOrderItem orderItem : order.getItems()) {
                BigDecimal qty = orderItem.getQuantity();
                BigDecimal unitPrice = orderItem.getUnitPrice();
                BigDecimal discount = orderItem.getDiscountAmount() != null ? orderItem.getDiscountAmount() : BigDecimal.ZERO;
                BigDecimal tax = orderItem.getTaxAmount() != null ? orderItem.getTaxAmount() : BigDecimal.ZERO;
                BigDecimal lineTotal = orderItem.getTotalAmount() != null ? orderItem.getTotalAmount() : unitPrice.multiply(qty);

                subtotal = subtotal.add(lineTotal);
                taxTotal = taxTotal.add(tax);

                SalesInvoiceItem item = SalesInvoiceItem.builder()
                        .salesInvoice(invoice)
                        .salesOrderItem(orderItem)
                        .productVariant(orderItem.getProductVariant())
                        .quantity(qty)
                        .unitPrice(unitPrice)
                        .discountAmount(discount)
                        .taxAmount(tax)
                        .totalAmount(lineTotal)
                        .build();

                invoice.getItems().add(item);
            }
        }

        invoice.setSubtotal(subtotal);
        invoice.setTaxAmount(taxTotal);
        invoice.setGrandTotal(subtotal.add(taxTotal));

        SalesInvoice saved = salesInvoiceRepository.save(invoice);
        return toDto(saved);
    }

    public SalesInvoiceDto toDto(SalesInvoice inv) {
        if (inv == null) return null;

        List<SalesInvoiceItemDto> itemDtos = Collections.emptyList();
        try {
            if (inv.getItems() != null) {
                itemDtos = inv.getItems().stream()
                        .map(this::toItemDto)
                        .collect(Collectors.toList());
            }
        } catch (Exception ignored) {
        }

        return SalesInvoiceDto.builder()
                .id(inv.getId())
                .invoiceNumber(inv.getInvoiceNumber())
                .salesOrderId(inv.getSalesOrder() != null ? inv.getSalesOrder().getId() : null)
                .orderNumber(inv.getSalesOrder() != null ? inv.getSalesOrder().getOrderNumber() : null)
                .customerId(inv.getCustomer() != null ? inv.getCustomer().getId() : null)
                .customerName(inv.getCustomer() != null ? inv.getCustomer().getName() : null)
                .invoiceDate(inv.getInvoiceDate())
                .dueDate(inv.getDueDate())
                .subtotal(inv.getSubtotal())
                .taxAmount(inv.getTaxAmount())
                .grandTotal(inv.getGrandTotal())
                .status(inv.getStatus())
                .createdBy(inv.getCreatedBy())
                .createdAt(inv.getCreatedAt())
                .items(itemDtos)
                .build();
    }

    public SalesInvoiceItemDto toItemDto(SalesInvoiceItem item) {
        if (item == null) return null;
        return SalesInvoiceItemDto.builder()
                .id(item.getId())
                .salesOrderItemId(item.getSalesOrderItem() != null ? item.getSalesOrderItem().getId() : null)
                .productVariantId(item.getProductVariant() != null ? item.getProductVariant().getId() : null)
                .variantName(item.getProductVariant() != null ? item.getProductVariant().getVariantName() : null)
                .sku(item.getProductVariant() != null ? item.getProductVariant().getSku() : null)
                .batchId(item.getBatchId())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .discountAmount(item.getDiscountAmount())
                .taxAmount(item.getTaxAmount())
                .totalAmount(item.getTotalAmount())
                .build();
    }
}
