package com.harinifoods.wholesale.modules.ledger.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.ledger.dto.PaymentCreateRequest;
import com.harinifoods.wholesale.modules.ledger.dto.PaymentDto;
import com.harinifoods.wholesale.modules.ledger.model.Payment;
import com.harinifoods.wholesale.modules.ledger.repo.PaymentRepository;
import com.harinifoods.wholesale.modules.party.customer.model.Customer;
import com.harinifoods.wholesale.modules.party.customer.repo.CustomerRepository;
import com.harinifoods.wholesale.modules.sales.repo.SalesOrderRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final CustomerRepository customerRepository;
    private final CustomerLedgerService customerLedgerService;
    private final SalesOrderRepository salesOrderRepository;

    public List<PaymentDto> listAll() {
        return paymentRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public PaymentDto getById(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with id: " + id));
        return toDto(payment);
    }

    public List<PaymentDto> listByCustomer(Long customerId) {
        return paymentRepository.findByCustomerIdOrderByCreatedAtDesc(customerId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public PaymentDto createPayment(PaymentCreateRequest request) {
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + request.getCustomerId()));

        String paymentNumber = "PAY-" + System.currentTimeMillis();

        Payment payment = Payment.builder()
                .paymentNumber(paymentNumber)
                .customer(customer)
                .invoiceId(request.getInvoiceId())
                .paymentDate(LocalDate.now())
                .amount(request.getAmount())
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "Cash")
                .referenceNumber(request.getReferenceNumber())
                .status("Completed")
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        Payment savedPayment = paymentRepository.save(payment);

        // Record credit in customer's accounting ledger
        String ledgerDesc = "Payment received via " + payment.getPaymentMethod() 
                + (payment.getReferenceNumber() != null ? " (Ref: " + payment.getReferenceNumber() + ")" : "")
                + (request.getOrderId() != null ? " for Order #" + request.getOrderId() : "");
        customerLedgerService.recordCredit(customer, savedPayment.getId(), payment.getAmount(), ledgerDesc);

        // If orderId is linked, update order status to Paid
        if (request.getOrderId() != null) {
            salesOrderRepository.findById(request.getOrderId()).ifPresent(order -> {
                order.setStatus("Paid");
                order.setUpdatedAt(LocalDateTime.now());
                salesOrderRepository.save(order);
            });
        }

        return toDto(savedPayment);
    }

    private PaymentDto toDto(Payment p) {
        return PaymentDto.builder()
                .id(p.getId())
                .paymentNumber(p.getPaymentNumber())
                .customerId(p.getCustomer() != null ? p.getCustomer().getId() : null)
                .customerName(p.getCustomer() != null ? p.getCustomer().getName() : null)
                .invoiceId(p.getInvoiceId())
                .paymentDate(p.getPaymentDate())
                .amount(p.getAmount())
                .paymentMethod(p.getPaymentMethod())
                .referenceNumber(p.getReferenceNumber())
                .status(p.getStatus())
                .createdAt(p.getCreatedAt())
                .build();
    }
}
