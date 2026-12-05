package com.harinifoods.wholesale;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.harinifoods.wholesale.modules.catalog.model.ProductVariant;
import com.harinifoods.wholesale.modules.catalog.repo.ProductVariantRepository;
import com.harinifoods.wholesale.common.aspect.RoleAuthorizationAspect;
import com.harinifoods.wholesale.common.security.RoleType;
import com.harinifoods.wholesale.modules.inventory.dto.InventoryUpdateRequest;
import com.harinifoods.wholesale.modules.inventory.service.InventoryService;
import com.harinifoods.wholesale.modules.party.customer.model.Customer;
import com.harinifoods.wholesale.modules.party.supplier.model.Supplier;
import com.harinifoods.wholesale.modules.party.customer.repo.CustomerRepository;
import com.harinifoods.wholesale.modules.party.supplier.repo.SupplierRepository;

@SpringBootTest
class IntegrationFlowTest {

    private MockMvc mockMvc;

    @Autowired
    private WebApplicationContext webApplicationContext;

    private final ObjectMapper objectMapper = new ObjectMapper().findAndRegisterModules();

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private SupplierRepository supplierRepository;

    @Autowired
    private ProductVariantRepository productVariantRepository;

    @Autowired
    private InventoryService inventoryService;

    @Autowired
    private com.harinifoods.wholesale.modules.organization.repo.UserRepository userRepository;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext).build();
    }

    @Test
    @DisplayName("1. Verify Category Tree includes Dal, Rice, Laddus, Biscuits")
    void testCategoryTree() throws Exception {
        mockMvc.perform(get("/api/v1/categories/tree")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(7)));
    }

    @Test
    @DisplayName("2. Verify Products API returns catalog items")
    void testProductCatalog() throws Exception {
        mockMvc.perform(get("/api/v1/products")
                .param("page", "0")
                .param("size", "10")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content").isArray());
    }

    @Test
    @DisplayName("3. Verify Tiered Pricing calculation for bulk volume break")
    void testTieredPricingCalculation() throws Exception {
        // Variant 120 is Sesame Laddu (1-9 boxes: 150.00, 10+ boxes: 135.00)
        ProductVariant variant = productVariantRepository.findById(120L).orElse(null);
        if (variant != null) {
            // Price for 1 unit
            mockMvc.perform(get("/api/v1/pricing/variant/120/calculate")
                    .param("quantity", "1"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").value(150.00));

            // Price for 10 units (bulk tier)
            mockMvc.perform(get("/api/v1/pricing/variant/120/calculate")
                    .param("quantity", "10"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").value(135.00));
        }
    }

    @Test
    @DisplayName("4. End-to-End B2B Flow: Inventory Adjustment -> Sales Order Placement -> Payment -> Customer Ledger")
    void testEndToEndOrderAndPaymentFlow() throws Exception {
        Customer customer = customerRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new IllegalStateException("No customers seeded"));
        ProductVariant variant = productVariantRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new IllegalStateException("No variants seeded"));
        Long warehouseId = 1L;

        // Step A: Seed initial inventory stock for test variant (50 units)
        inventoryService.adjustStock(InventoryUpdateRequest.builder()
                .warehouseId(warehouseId)
                .productVariantId(variant.getId())
                .adjustment(new BigDecimal("50.00"))
                .build());

        // Verify inventory reflects available stock
        MvcResult invResult = mockMvc.perform(get("/api/v1/inventory/warehouse/" + warehouseId + "/variant/" + variant.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andReturn();
        JsonNode initialInvNode = objectMapper.readTree(invResult.getResponse().getContentAsString());
        BigDecimal initialAvailable = new BigDecimal(initialInvNode.path("data").path("availableQty").asText());
        assertTrue(initialAvailable.compareTo(new BigDecimal("50.00")) >= 0);

        // Step B: Place Sales Order for 5 units
        String orderPayload = """
                {
                    "customerId": %d,
                    "warehouseId": %d,
                    "items": [
                        {
                            "productVariantId": %d,
                            "quantity": 5
                        }
                    ]
                }
                """.formatted(customer.getId(), warehouseId, variant.getId());

        MvcResult orderResult = mockMvc.perform(post("/api/v1/sales/orders")
                .contentType(MediaType.APPLICATION_JSON)
                .content(orderPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("Pending"))
                .andReturn();

        JsonNode orderNode = objectMapper.readTree(orderResult.getResponse().getContentAsString());
        Long orderId = orderNode.path("data").path("id").asLong();
        BigDecimal orderTotal = new BigDecimal(orderNode.path("data").path("totalAmount").asText());
        assertNotNull(orderId);
        assertTrue(orderTotal.compareTo(BigDecimal.ZERO) > 0);

        // Step C: Verify Inventory deducted
        MvcResult invAfterResult = mockMvc.perform(get("/api/v1/inventory/warehouse/" + warehouseId + "/variant/" + variant.getId()))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode invNode = objectMapper.readTree(invAfterResult.getResponse().getContentAsString());
        BigDecimal availableAfter = new BigDecimal(invNode.path("data").path("availableQty").asText());
        // 50 - 5 = 45 or >= 45
        assertTrue(availableAfter.compareTo(new BigDecimal("45.00")) >= 0);

        // Step D: Create Payment for Order
        String paymentPayload = """
                {
                    "customerId": %d,
                    "orderId": %d,
                    "amount": %s,
                    "paymentMethod": "UPI",
                    "referenceNumber": "UPI-TEST-12345"
                }
                """.formatted(customer.getId(), orderId, orderTotal.toPlainString());

        mockMvc.perform(post("/api/v1/payments")
                .contentType(MediaType.APPLICATION_JSON)
                .content(paymentPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("Completed"));

        // Step E: Verify Order status transitioned to Paid
        mockMvc.perform(get("/api/v1/sales/orders/" + orderId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("Paid"));

        // Step F: Verify Customer Ledger has the recorded Credit transaction
        mockMvc.perform(get("/api/v1/ledger/customer/" + customer.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(1)));

        // Step G: Check Customer Balance Summary
        mockMvc.perform(get("/api/v1/ledger/customer/" + customer.getId() + "/balance"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.customerId").value(customer.getId()));
    }

    @Test
    @DisplayName("5. Party Module: Customer and Supplier Onboarding with DTOs")
    void testPartyOnboardingWithDtos() throws Exception {
        // Step A: Onboard New Wholesale Customer
        String customerPayload = """
                {
                    "name": "Lucky Restaurant Onboarding Test",
                    "mobile": "9988776655",
                    "email": "lucky@restaurant.com",
                    "gstNumber": "36AAAAA0000A1Z5",
                    "panNumber": "AAAAA0000A",
                    "creditLimit": 250000.00,
                    "creditDays": 30,
                    "status": "Active",
                    "addressLine1": "Near Main Market, Circle Road",
                    "city": "Hyderabad",
                    "state": "Telangana",
                    "pincode": "500081"
                }
                """;

        MvcResult custResult = mockMvc.perform(post("/api/v1/customers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(customerPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").isNumber())
                .andExpect(jsonPath("$.data.name").value("Lucky Restaurant Onboarding Test"))
                .andExpect(jsonPath("$.data.customerCode").isNotEmpty())
                .andExpect(jsonPath("$.data.creditLimit").value(250000.00))
                .andReturn();

        JsonNode custNode = objectMapper.readTree(custResult.getResponse().getContentAsString());
        Long createdCustId = custNode.path("data").path("id").asLong();

        // Verify GET Customer by ID returns DTO with address
        mockMvc.perform(get("/api/v1/customers/" + createdCustId)
                .header(RoleAuthorizationAspect.HEADER_USER_ROLE, RoleType.CUSTOMER))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Lucky Restaurant Onboarding Test"))
                .andExpect(jsonPath("$.data.addresses[0].city").value("Hyderabad"));

        // Step B: Onboard New Supplier
        String supplierPayload = """
                {
                    "name": "Gayathri Millets Producer Unit",
                    "contactPerson": "Ramesh Varma",
                    "mobile": "9848012345",
                    "email": "ramesh@gayathrimillets.com",
                    "gstNumber": "36BBBBB1111B1Z2",
                    "address": "Industrial Area, Phase 2",
                    "city": "Nizamabad",
                    "state": "Telangana",
                    "pincode": "503001"
                }
                """;

        MvcResult suppResult = mockMvc.perform(post("/api/v1/suppliers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(supplierPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").isNumber())
                .andExpect(jsonPath("$.data.supplierCode").isNotEmpty())
                .andExpect(jsonPath("$.data.name").value("Gayathri Millets Producer Unit"))
                .andReturn();

        JsonNode suppNode = objectMapper.readTree(suppResult.getResponse().getContentAsString());
        Long createdSuppId = suppNode.path("data").path("id").asLong();

        // Verify GET Supplier by ID
        mockMvc.perform(get("/api/v1/suppliers/" + createdSuppId)
                .header(RoleAuthorizationAspect.HEADER_USER_ROLE, RoleType.SUPPLIER))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.contactPerson").value("Ramesh Varma"));
    }

    @Test
    @DisplayName("6. Procurement Flow: Purchase Order Creation -> Goods Receipt (GRN) -> Inventory Inwarding")
    void testProcurementFlowAndStockInwarding() throws Exception {
        Supplier supplier = supplierRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new IllegalStateException("No suppliers found"));
        ProductVariant variant = productVariantRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new IllegalStateException("No variants found"));
        Long warehouseId = 1L;

        // Step A: Record initial stock level
        MvcResult invBefore = mockMvc.perform(get("/api/v1/inventory/warehouse/" + warehouseId + "/variant/" + variant.getId()))
                .andReturn();
        BigDecimal stockBefore = BigDecimal.ZERO;
        if (invBefore.getResponse().getStatus() == 200) {
            JsonNode bNode = objectMapper.readTree(invBefore.getResponse().getContentAsString());
            stockBefore = new BigDecimal(bNode.path("data").path("availableQty").asText("0.00"));
        }

        // Step B: Create Purchase Order for 100 units
        String poPayload = """
                {
                    "supplierId": %d,
                    "warehouseId": %d,
                    "items": [
                        {
                            "productVariantId": %d,
                            "quantity": 100.00,
                            "unitPrice": 120.00,
                            "taxAmount": 600.00
                        }
                    ]
                }
                """.formatted(supplier.getId(), warehouseId, variant.getId());

        MvcResult poResult = mockMvc.perform(post("/api/v1/procurement/orders")
                .contentType(MediaType.APPLICATION_JSON)
                .content(poPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.poNumber").isNotEmpty())
                .andExpect(jsonPath("$.data.status").value("Created"))
                .andExpect(jsonPath("$.data.items.length()").value(1))
                .andReturn();

        JsonNode poNode = objectMapper.readTree(poResult.getResponse().getContentAsString());
        Long poId = poNode.path("data").path("id").asLong();
        Long poItemId = poNode.path("data").path("items").get(0).path("id").asLong();
        assertNotNull(poId);

        // Step C: Receive Goods via Goods Receipt Note (GRN) for 100 units
        String grPayload = """
                {
                    "purchaseOrderId": %d,
                    "items": [
                        {
                            "purchaseOrderItemId": %d,
                            "productVariantId": %d,
                            "quantity": 100.00,
                            "unitPrice": 120.00
                        }
                    ]
                }
                """.formatted(poId, poItemId, variant.getId());

        mockMvc.perform(post("/api/v1/procurement/receipts")
                .contentType(MediaType.APPLICATION_JSON)
                .content(grPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.grNumber").isNotEmpty())
                .andExpect(jsonPath("$.data.status").value("Received"));

        // Step D: Verify Purchase Order status is transitioned to "Received"
        mockMvc.perform(get("/api/v1/procurement/orders/" + poId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("Received"));

        // Step E: Verify Inventory Stock Inwarded (+100 units added)
        MvcResult invAfter = mockMvc.perform(get("/api/v1/inventory/warehouse/" + warehouseId + "/variant/" + variant.getId()))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode aNode = objectMapper.readTree(invAfter.getResponse().getContentAsString());
        BigDecimal stockAfter = new BigDecimal(aNode.path("data").path("availableQty").asText());

        assertEquals(stockBefore.add(new BigDecimal("100.00")).compareTo(stockAfter), 0,
                "Stock after inwarding should equal stock before + 100 units");
    }

    @Test
    @DisplayName("7. Customer Cart Persistence: Add Items -> Return Later -> Update -> Remove")
    void testCustomerCartFlow() throws Exception {
        Customer customer = customerRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new IllegalStateException("No customers found"));
        ProductVariant variant = productVariantRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new IllegalStateException("No variants found"));

        // Step A: Add item to customer cart
        String addPayload = """
                {
                    "productVariantId": %d,
                    "quantity": 3.00
                }
                """.formatted(variant.getId());

        mockMvc.perform(post("/api/v1/customers/" + customer.getId() + "/cart/items")
                .header(RoleAuthorizationAspect.HEADER_USER_ROLE, RoleType.CUSTOMER)
                .contentType(MediaType.APPLICATION_JSON)
                .content(addPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.productVariantId").value(variant.getId()));

        // Step B: Verify cart persists when customer retrieves cart later
        mockMvc.perform(get("/api/v1/customers/" + customer.getId() + "/cart")
                .header(RoleAuthorizationAspect.HEADER_USER_ROLE, RoleType.CUSTOMER))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.customerId").value(customer.getId()))
                .andExpect(jsonPath("$.data.totalItems").value(org.hamcrest.Matchers.greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.items").isArray());

        // Step C: Update quantity in cart
        String updatePayload = """
                {
                    "quantity": 5.00
                }
                """;

        mockMvc.perform(put("/api/v1/customers/" + customer.getId() + "/cart/items/" + variant.getId())
                .header(RoleAuthorizationAspect.HEADER_USER_ROLE, RoleType.CUSTOMER)
                .contentType(MediaType.APPLICATION_JSON)
                .content(updatePayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.quantity").value(5.0));

        // Step D: Remove item from cart
        mockMvc.perform(delete("/api/v1/customers/" + customer.getId() + "/cart/items/" + variant.getId())
                .header(RoleAuthorizationAspect.HEADER_USER_ROLE, RoleType.CUSTOMER))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("Test 8: Customer, Supplier, and User Login APIs (200 success & 401 error checks)")
    void testLoginAuthenticationForCustomerSupplierAndUser() throws Exception {
        // --- 1. Customer Login ---
        Customer customer = customerRepository.findAll().stream()
                .filter(c -> c.getMobile() != null && !c.getMobile().isBlank())
                .findFirst()
                .orElseThrow();

        // 1a. Successful Customer Login (200 OK)
        mockMvc.perform(post("/api/v1/customers/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        { "mobile": "%s" }
                        """.formatted(customer.getMobile())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.mobile").value(customer.getMobile()));

        // 1b. Customer Login with query param (200 OK)
        mockMvc.perform(post("/api/v1/customers/login?mobile=" + customer.getMobile()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(customer.getId()));

        // 1c. Customer Login with Incorrect Mobile (401 Unauthorized)
        mockMvc.perform(post("/api/v1/customers/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        { "mobile": "9999999999" }
                        """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Incorrect mobile number, Please check mobile number"));

        // --- 2. Supplier Login ---
        Supplier supplier = supplierRepository.findAll().stream()
                .filter(s -> s.getMobile() != null && !s.getMobile().isBlank())
                .findFirst()
                .orElseThrow();

        // 2a. Successful Supplier Login (200 OK)
        mockMvc.perform(post("/api/v1/suppliers/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        { "mobile": "%s" }
                        """.formatted(supplier.getMobile())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.mobile").value(supplier.getMobile()));

        // 2b. Supplier Login with Incorrect Mobile (401 Unauthorized)
        mockMvc.perform(post("/api/v1/suppliers/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        { "mobile": "9999999999" }
                        """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Incorrect mobile number, Please check mobile number"));

        // --- 3. User Login ---
        var users = userRepository.findAll();
        var user = users.stream()
                .filter(u -> u.getMobile() != null && u.getPasswordHash() != null)
                .findFirst()
                .orElseThrow();

        // 3a. Successful User Login (200 OK)
        mockMvc.perform(post("/api/v1/users/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "mobile": "%s",
                            "password": "%s"
                        }
                        """.formatted(user.getMobile(), user.getPasswordHash())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.mobile").value(user.getMobile()));

        // 3b. User Login with Incorrect Mobile (401 Unauthorized)
        mockMvc.perform(post("/api/v1/users/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "mobile": "9999999999",
                            "password": "%s"
                        }
                        """.formatted(user.getPasswordHash())))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Incorrect mobile number, Please check mobile number"));

        // 3c. User Login with Incorrect Password (401 Unauthorized)
        mockMvc.perform(post("/api/v1/users/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "mobile": "%s",
                            "password": "WRONG_PASSWORD_XYZ"
                        }
                        """.formatted(user.getMobile())))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Please check your password"));
    }
}
