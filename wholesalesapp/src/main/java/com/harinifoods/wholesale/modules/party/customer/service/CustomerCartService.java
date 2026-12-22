package com.harinifoods.wholesale.modules.party.customer.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.catalog.model.ProductVariant;
import com.harinifoods.wholesale.modules.catalog.repo.ProductVariantRepository;
import com.harinifoods.wholesale.modules.party.customer.dto.AddToCartRequest;
import com.harinifoods.wholesale.modules.party.customer.dto.CartItemDto;
import com.harinifoods.wholesale.modules.party.customer.dto.CartSummaryDto;
import com.harinifoods.wholesale.modules.party.customer.model.Customer;
import com.harinifoods.wholesale.modules.party.customer.model.CustomerCart;
import com.harinifoods.wholesale.modules.party.customer.repo.CustomerCartRepository;
import com.harinifoods.wholesale.modules.party.customer.repo.CustomerRepository;
import com.harinifoods.wholesale.modules.pricing.service.PricingService;

@Service
@Transactional(readOnly = true)
public class CustomerCartService {

    private final CustomerCartRepository customerCartRepository;
    private final CustomerRepository customerRepository;
    private final ProductVariantRepository productVariantRepository;
    private final PricingService pricingService;

    public CustomerCartService(CustomerCartRepository customerCartRepository,
                               CustomerRepository customerRepository,
                               ProductVariantRepository productVariantRepository,
                               PricingService pricingService) {
        this.customerCartRepository = customerCartRepository;
        this.customerRepository = customerRepository;
        this.productVariantRepository = productVariantRepository;
        this.pricingService = pricingService;
    }

    public CartSummaryDto getCart(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        List<CustomerCart> cartEntries = customerCartRepository.findByCustomerIdOrderByUpdatedAtDesc(customerId);

        List<CartItemDto> itemDtos = new ArrayList<>();
        BigDecimal totalQty = BigDecimal.ZERO;
        BigDecimal estimatedTotal = BigDecimal.ZERO;

        for (CustomerCart entry : cartEntries) {
            ProductVariant variant = entry.getProductVariant();
            BigDecimal qty = entry.getQuantity();

            // Recalculate price dynamically based on volume tiers / custom contract
            BigDecimal unitPrice = pricingService.calculateUnitPriceForCustomer(customerId, variant.getId(), qty);
            BigDecimal lineTotal = unitPrice.multiply(qty);

            totalQty = totalQty.add(qty);
            estimatedTotal = estimatedTotal.add(lineTotal);

            itemDtos.add(CartItemDto.builder()
                    .id(entry.getId())
                    .customerId(customerId)
                    .productId(variant.getProduct() != null ? variant.getProduct().getId() : null)
                    .productVariantId(variant.getId())
                    .variantName(variant.getVariantName())
                    .sku(variant.getSku())
                    .productName(variant.getProduct() != null ? variant.getProduct().getName() : null)
                    .quantity(qty)
                    .unitPrice(unitPrice)
                    .mrp(variant.getMrp())
                    .lineTotal(lineTotal)
                    .createdAt(entry.getCreatedAt())
                    .updatedAt(entry.getUpdatedAt())
                    .build());
        }

        return CartSummaryDto.builder()
                .customerId(customer.getId())
                .customerName(customer.getName())
                .totalItems(itemDtos.size())
                .totalQuantity(totalQty)
                .estimatedTotal(estimatedTotal)
                .items(itemDtos)
                .build();
    }

    @Transactional
    public CartItemDto addToCart(Long customerId, AddToCartRequest request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        ProductVariant variant = productVariantRepository.findById(request.getProductVariantId())
                .orElseThrow(() -> new ResourceNotFoundException("Product Variant not found with ID: " + request.getProductVariantId()));

        Optional<CustomerCart> existingOpt = customerCartRepository
                .findByCustomerIdAndProductVariantId(customerId, variant.getId());

        CustomerCart cart;
        BigDecimal newQty;

        if (existingOpt.isPresent()) {
            cart = existingOpt.get();
            newQty = cart.getQuantity().add(request.getQuantity());
            cart.setQuantity(newQty);
        } else {
            newQty = request.getQuantity();
            cart = CustomerCart.builder()
                    .customer(customer)
                    .productVariant(variant)
                    .quantity(newQty)
                    .build();
        }

        BigDecimal unitPrice = pricingService.calculateUnitPriceForCustomer(customerId, variant.getId(), newQty);
        cart.setUnitPrice(unitPrice);

        CustomerCart saved = customerCartRepository.save(cart);

        return CartItemDto.builder()
                .id(saved.getId())
                .customerId(customerId)
                .productId(variant.getProduct() != null ? variant.getProduct().getId() : null)
                .productVariantId(variant.getId())
                .variantName(variant.getVariantName())
                .sku(variant.getSku())
                .productName(variant.getProduct() != null ? variant.getProduct().getName() : null)
                .quantity(saved.getQuantity())
                .unitPrice(unitPrice)
                .mrp(variant.getMrp())
                .lineTotal(unitPrice.multiply(saved.getQuantity()))
                .createdAt(saved.getCreatedAt())
                .updatedAt(saved.getUpdatedAt())
                .build();
    }

    @Transactional
    public CartItemDto updateCartItem(Long customerId, Long variantId, BigDecimal quantity) {
        CustomerCart cart = customerCartRepository.findByCustomerIdAndProductVariantId(customerId, variantId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found in customer cart for variant: " + variantId));

        if (quantity == null || quantity.compareTo(BigDecimal.ZERO) <= 0) {
            customerCartRepository.delete(cart);
            return null;
        }

        cart.setQuantity(quantity);
        BigDecimal unitPrice = pricingService.calculateUnitPriceForCustomer(customerId, variantId, quantity);
        cart.setUnitPrice(unitPrice);

        CustomerCart saved = customerCartRepository.save(cart);

        ProductVariant variant = saved.getProductVariant();
        return CartItemDto.builder()
                .id(saved.getId())
                .customerId(customerId)
                .productId(variant.getProduct() != null ? variant.getProduct().getId() : null)
                .productVariantId(variant.getId())
                .variantName(variant.getVariantName())
                .sku(variant.getSku())
                .productName(variant.getProduct() != null ? variant.getProduct().getName() : null)
                .quantity(saved.getQuantity())
                .unitPrice(unitPrice)
                .mrp(variant.getMrp())
                .lineTotal(unitPrice.multiply(saved.getQuantity()))
                .createdAt(saved.getCreatedAt())
                .updatedAt(saved.getUpdatedAt())
                .build();
    }

    @Transactional
    public void removeCartItem(Long customerId, Long variantId) {
        customerCartRepository.deleteByCustomerIdAndProductVariantId(customerId, variantId);
    }

    @Transactional
    public void clearCart(Long customerId) {
        customerCartRepository.deleteByCustomerId(customerId);
    }
}
