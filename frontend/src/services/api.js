// API Client connecting directly to Spring Boot backend
// All data is dynamically loaded from REST endpoints - No mock fallbacks
import { groupProductVariants } from '../modules/catalog/utils/groupProducts';

/**
 * Dynamic API Base URL resolver:
 * 1. Checks localStorage ('API_BASE_URL') for on-the-fly switching in browser console
 * 2. Checks Vite environment variable (import.meta.env.VITE_API_BASE_URL)
 * 3. Defaults to '/api/v1' (Vite dev server proxy to localhost:7777)
 */
export const getApiBaseUrl = () => {
  if (typeof window !== 'undefined') {
    const override = localStorage.getItem('API_BASE_URL') || localStorage.getItem('VITE_API_BASE_URL');
    if (override && override.trim()) {
      return override.trim().replace(/\/+$/, '');
    }
  }
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  if (envUrl && envUrl.trim()) {
    return envUrl.trim().replace(/\/+$/, '');
  }
  return '/api/v1';
};

// Helpful browser console helpers for testing Local vs Dev APIs on the fly
if (typeof window !== 'undefined') {
  window.__setApiBaseUrl = (url) => {
    if (!url) {
      localStorage.removeItem('API_BASE_URL');
      localStorage.removeItem('VITE_API_BASE_URL');
      console.log('🔄 Reset API Base URL to default:', getApiBaseUrl());
    } else {
      localStorage.setItem('API_BASE_URL', url);
      console.log('✅ Set API Base URL to:', url);
    }
    return getApiBaseUrl();
  };
  window.__getApiBaseUrl = getApiBaseUrl;
}

// Helper to get active user role for API requests based on current portal route
function getAuthHeaders() {
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
  let storageKey = 'wholesale_customer_user';
  let fallbackRole = 'CUSTOMER';

  if (pathname.startsWith('/admin')) {
    storageKey = 'wholesale_admin_user';
    fallbackRole = 'ADMIN';
  } else if (pathname.startsWith('/delivery')) {
    storageKey = 'wholesale_delivery_user';
    fallbackRole = 'DELIVERY_PARTNER';
  }

  const saved = localStorage.getItem(storageKey) || localStorage.getItem('wholesale_user');
  if (saved) {
    try {
      const user = JSON.parse(saved);
      const role = user.role || user.userType || fallbackRole;
      return {
        'X-User-Role': role,
        'X-Role': role,
      };
    } catch (_e) {
      // ignore
    }
  }
  return {
    'X-User-Role': fallbackRole,
    'X-Role': fallbackRole
  };
}

/**
 * Core fetch wrapper that sends requests and parses JSON, throwing explicit errors on HTTP failure
 */
export async function fetchApi(url, options = {}) {
  const baseUrl = getApiBaseUrl();
  const endpoint = url.startsWith('/') ? url : `/${url}`;
  const fullUrl = `${baseUrl}${endpoint}`;
  const method = options.method || 'GET';

  console.log(`🌐 [API Request] ${method} ${fullUrl}`);

  const res = await fetch(fullUrl, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...options.headers,
    },
    ...options,
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const errorMsg = json?.message || `HTTP error ${res.status}`;
    throw new Error(errorMsg);
  }
  console.log(`✅ [API Success] ${method} ${fullUrl}`, json);
  return json;
}

/**
 * Safe fetch wrapper that returns null instead of throwing on network or server errors
 */
export async function safeFetch(url, options = {}) {
  try {
    return await fetchApi(url, options);
  } catch (err) {
    const baseUrl = getApiBaseUrl();
    const endpoint = url.startsWith('/') ? url : `/${url}`;
    console.warn(`⚠️ [API Error] ${options.method || 'GET'} ${baseUrl}${endpoint}: (${err.message})`);
    return null;
  }
}

export const api = {
  // --------------------------------------------------------------------------
  // Categories
  // --------------------------------------------------------------------------
  getCategories: async () => {
    // 1. Try category tree endpoint first for nested subcategories
    let res = await safeFetch('/categories/tree');
    let list = res?.data;

    // 2. Fallback to /categories/roots
    if (!list || list.length === 0) {
      res = await safeFetch('/categories/roots');
      list = res?.data;
    }

    // 3. Fallback to /categories
    if (!list || list.length === 0) {
      res = await safeFetch('/categories');
      list = res?.data;
    }

    if (!list || !Array.isArray(list)) {
      return [];
    }

    return list.map(c => ({
      id: c.id,
      name: c.name,
      slug: (c.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: c.description || '',
      image: c.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=80',
      icon: '📦',
      subcategories: (c.subcategories || []).map(s => ({
        id: s.id,
        name: s.name,
        slug: (s.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
      }))
    }));
  },

  getCategoryTree: async () => {
    const res = await safeFetch('/categories/tree');
    return res?.data || [];
  },

  getCategoryById: async (id) => {
    const res = await safeFetch(`/categories/${id}`);
    return res?.data || null;
  },

  getSubcategories: async (parentId) => {
    const res = await safeFetch(`/categories/${parentId}/subcategories`);
    return res?.data || [];
  },

  // --------------------------------------------------------------------------
  // Dynamic Promotional Banners (derived from live categories)
  // --------------------------------------------------------------------------
  getBanners: async () => {
    const categories = await api.getCategories();
    if (!categories || categories.length === 0) {
      return [];
    }
    const gradients = [
      'from-emerald-900 via-emerald-700 to-orange-600',
      'from-emerald-800 via-emerald-700 to-orange-500',
      'from-emerald-950 via-emerald-800 to-orange-600',
      'from-emerald-800 via-emerald-900 to-orange-500'
    ];
    return categories.slice(0, 4).map((cat, idx) => ({
      id: cat.id,
      title: `Wholesale ${cat.name} Direct Sacks & Bulk Deals`,
      subtitle: cat.description || `Fresh wholesale supply of ${cat.name} with tiered volume discounts`,
      tag: 'DIRECT MILL & FARM RATES',
      bgGradient: gradients[idx % gradients.length],
      buttonText: `Explore ${cat.name}`,
      targetCategory: cat.id,
      image: cat.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80'
    }));
  },

  // --------------------------------------------------------------------------
  // Products
  // --------------------------------------------------------------------------
  getProducts: async (categoryId, search = '') => {
    let url = '/products?size=250';
    if (categoryId) url += `&categoryId=${categoryId}`;
    if (search) url += `&keyword=${encodeURIComponent(search)}`;

    const res = await safeFetch(url);
    if (!res || !res.data || !res.data.content) {
      return [];
    }

    const mappedProducts = res.data.content.map(p => {
      const firstVariant = (p.variants && p.variants.length > 0) ? p.variants[0] : null;
      const basePrice = firstVariant?.basePrice != null ? Number(firstVariant.basePrice) : 0;
      const mrpPrice = firstVariant?.mrp != null ? Number(firstVariant.mrp) : 0;

      const tiers = (firstVariant?.tiers && firstVariant.tiers.length > 0)
        ? firstVariant.tiers.map(t => {
            const tierP = Number(t.price != null ? t.price : (t.tierPrice != null ? t.tierPrice : basePrice));
            return {
              minQty: Number(t.minQuantity),
              maxQty: t.maxQuantity != null ? Number(t.maxQuantity) : null,
              price: tierP,
              savingsText: `Save ₹${Math.max(0, basePrice - tierP).toFixed(2)}/unit`
            };
          })
        : [];

      const highlightTier = tiers.length > 1
        ? `${tiers[1].minQty}+ units @ ₹${tiers[1].price.toFixed(2)}`
        : null;

      return {
        id: p.id,
        name: p.name,
        sku: firstVariant?.sku || p.productCode || `SKU-${p.id}`,
        subName: p.description || p.categoryName || '',
        categoryId: p.categoryId,
        categoryName: p.categoryName || '',
        parentCategoryId: p.parentCategoryId || null,
        parentCategoryName: p.parentCategoryName || '',
        price: basePrice,
        mrp: mrpPrice,
        unit: firstVariant?.unitSymbol || firstVariant?.unitName || 'kg',
        unitName: firstVariant?.unitName || 'kg',
        packSize: firstVariant?.packSize ? `${firstVariant.packSize} ${firstVariant.unitSymbol || 'kg'}`.trim() : '1 Unit',
        image: p.primaryImageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=80',
        inStock: p.status !== 'INACTIVE',
        availableQty: firstVariant?.availableQty != null ? Number(firstVariant.availableQty) : null,
        variants: p.variants || [],
        variantId: firstVariant?.id || null,
        tiers,
        highlightTier
      };
    });

    return groupProductVariants(mappedProducts);
  },

  getProductById: async (id) => {
    const res = await safeFetch(`/products/${id}`);
    if (!res || !res.data) {
      return null;
    }

    const p = res.data;
    const firstVariant = (p.variants && p.variants.length > 0) ? p.variants[0] : null;
    const basePrice = firstVariant?.basePrice != null ? Number(firstVariant.basePrice) : 0;
    const mrpPrice = firstVariant?.mrp != null ? Number(firstVariant.mrp) : 0;

    const tiers = (firstVariant?.tiers && firstVariant.tiers.length > 0)
      ? firstVariant.tiers.map(t => {
          const tierP = Number(t.price != null ? t.price : (t.tierPrice != null ? t.tierPrice : basePrice));
          return {
            minQty: Number(t.minQuantity),
            maxQty: t.maxQuantity != null ? Number(t.maxQuantity) : null,
            price: tierP,
            savingsText: `Save ₹${Math.max(0, basePrice - tierP).toFixed(2)}/unit`
          };
        })
      : [];

    return {
      id: p.id,
      name: p.name,
      sku: firstVariant?.sku || p.productCode || `SKU-${p.id}`,
      subName: p.description || '',
      categoryId: p.categoryId,
      categoryName: p.categoryName || '',
      parentCategoryId: p.parentCategoryId || null,
      parentCategoryName: p.parentCategoryName || '',
      price: basePrice,
      mrp: mrpPrice,
      unit: firstVariant?.unitSymbol || firstVariant?.unitName || 'kg',
      unitName: firstVariant?.unitName || 'kg',
      packSize: firstVariant?.packSize ? `${firstVariant.packSize} ${firstVariant.unitSymbol || 'kg'}`.trim() : '1 Unit',
      image: p.primaryImageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=80',
      inStock: p.status !== 'INACTIVE',
      availableQty: firstVariant?.availableQty != null ? Number(firstVariant.availableQty) : null,
      variants: p.variants || [],
      variantId: firstVariant?.id || null,
      tiers
    };
  },

  createProduct: async (productData) => {
    const res = await fetchApi('/products', {
      method: 'POST',
      body: JSON.stringify(productData)
    });
    return res?.data;
  },

  importProductsExcel: async (file) => {
    const baseUrl = getApiBaseUrl();
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${baseUrl}/products/import`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders()
      },
      body: formData
    });

    const json = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(json?.message || `Excel upload failed (HTTP ${res.status})`);
    }
    return json?.data;
  },

  getPriceListTemplateUrl: () => `${getApiBaseUrl()}/products/import/template`,

  calculatePrice: (product, qty) => {
    if (!product || !product.tiers || product.tiers.length === 0) {
      return product ? product.price : 0;
    }
    const matchedTier = [...product.tiers]
      .reverse()
      .find(t => qty >= t.minQty);
    return matchedTier ? matchedTier.price : product.price;
  },

  // --------------------------------------------------------------------------
  // Admin Authentication
  // --------------------------------------------------------------------------
  loginAdmin: async (mobile, password) => {
    const cleanMobile = (mobile || '').trim();
    if (!cleanMobile) throw new Error('Please enter registered admin mobile number');
    if (!password) throw new Error('Please enter your password');

    const res = await fetchApi('/users/login', {
      method: 'POST',
      body: JSON.stringify({ mobile: cleanMobile, password })
    });

    if (!res || !res.data) {
      throw new Error(res?.message || 'Admin login failed. Please check your credentials.');
    }

    const roles = Array.isArray(res.data.roles)
      ? res.data.roles.map((r) => String(r).toUpperCase())
      : [];
    const hasAdminRole = roles.includes('ADMIN') || roles.includes('ADMINISTRATOR');

    if (!hasAdminRole) {
      throw new Error('Access denied. This account does not have Admin privileges.');
    }

    return {
      ...res.data,
      role: 'ADMIN',
      userType: 'ADMIN'
    };
  },

  // --------------------------------------------------------------------------
  // Customer (Buyer) Authentication & Management
  // --------------------------------------------------------------------------
  loginCustomer: async (mobile) => {
    const cleanMobile = (mobile || '').trim();
    if (!cleanMobile) throw new Error('Please enter registered mobile number');

    const res = await fetchApi('/customers/login', {
      method: 'POST',
      body: JSON.stringify({ mobile: cleanMobile })
    });

    if (!res || !res.data) {
      throw new Error(res?.message || 'Customer login failed. Check mobile number or sign up.');
    }

    return {
      ...res.data,
      role: 'CUSTOMER',
      userType: 'CUSTOMER'
    };
  },

  createCustomer: async (customerData) => {
    const res = await fetchApi('/customers', {
      method: 'POST',
      body: JSON.stringify(customerData)
    });

    if (!res || !res.data) {
      throw new Error(res?.message || 'Customer creation failed.');
    }

    return {
      ...res.data,
      role: 'CUSTOMER',
      userType: 'CUSTOMER'
    };
  },

  getCustomerById: async (id) => {
    const res = await safeFetch(`/customers/${id}`);
    return res?.data || null;
  },

  getAllCustomers: async () => {
    const res = await safeFetch('/customers');
    return res?.data || [];
  },

  // --------------------------------------------------------------------------
  // Supplier (Seller) Authentication & Management
  // --------------------------------------------------------------------------
  loginSupplier: async (mobile) => {
    const cleanMobile = (mobile || '').trim();
    if (!cleanMobile) throw new Error('Please enter registered mobile number');

    const res = await fetchApi('/suppliers/login', {
      method: 'POST',
      body: JSON.stringify({ mobile: cleanMobile })
    });

    if (!res || !res.data) {
      throw new Error(res?.message || 'Supplier login failed. Check mobile number or sign up.');
    }

    return {
      ...res.data,
      role: 'SUPPLIER',
      userType: 'SUPPLIER'
    };
  },

  createSupplier: async (supplierData) => {
    const res = await fetchApi('/suppliers', {
      method: 'POST',
      body: JSON.stringify(supplierData)
    });

    if (!res || !res.data) {
      throw new Error(res?.message || 'Supplier creation failed.');
    }

    return {
      ...res.data,
      role: 'SUPPLIER',
      userType: 'SUPPLIER'
    };
  },

  getSupplierById: async (id) => {
    const res = await safeFetch(`/suppliers/${id}`);
    return res?.data || null;
  },

  getAllSuppliers: async () => {
    const res = await safeFetch('/suppliers');
    return res?.data || [];
  },

  // --------------------------------------------------------------------------
  // Customer Cart
  // --------------------------------------------------------------------------
  getCart: async (customerId) => {
    if (!customerId) return null;
    const res = await safeFetch(`/customers/${customerId}/cart`);
    return res?.data || null;
  },

  addToCartApi: async (customerId, productVariantId, quantity) => {
    if (!customerId || !productVariantId) return null;
    const res = await safeFetch(`/customers/${customerId}/cart/items`, {
      method: 'POST',
      body: JSON.stringify({ productVariantId, quantity })
    });
    return res?.data || null;
  },

  updateCartItemApi: async (customerId, variantId, quantity) => {
    if (!customerId || !variantId) return null;
    const res = await safeFetch(`/customers/${customerId}/cart/items/${variantId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity })
    });
    return res?.data || null;
  },

  removeCartItemApi: async (customerId, variantId) => {
    if (!customerId || !variantId) return null;
    const res = await safeFetch(`/customers/${customerId}/cart/items/${variantId}`, {
      method: 'DELETE'
    });
    return res?.data || null;
  },

  clearCartApi: async (customerId) => {
    if (!customerId) return null;
    const res = await safeFetch(`/customers/${customerId}/cart`, {
      method: 'DELETE'
    });
    return res?.data || null;
  },

  // --------------------------------------------------------------------------
  // Customer Credit Ledger
  // --------------------------------------------------------------------------
  getCustomerBalance: async (customerId) => {
    if (!customerId) return null;
    const res = await safeFetch(`/ledger/customer/${customerId}/balance`);
    return res?.data || null;
  },

  getCustomerLedger: async (customerId) => {
    if (!customerId) return [];
    const res = await safeFetch(`/ledger/customer/${customerId}`);
    return res?.data || [];
  },

  // --------------------------------------------------------------------------
  // Sales Orders (Wholesale Orders)
  // --------------------------------------------------------------------------
  getAllOrders: async () => {
    const res = await safeFetch('/sales/orders');
    const list = res?.data || [];

    return list.map(o => ({
      id: o.orderNumber || `SO-${o.id}`,
      orderId: o.id,
      orderDate: o.orderDate ? String(o.orderDate) : (o.createdAt ? String(o.createdAt).split('T')[0] : 'Recent'),
      deliveryDate: o.requiredDelivery ? String(o.requiredDelivery) : 'Scheduled Window',
      customerName: o.customerName || `B2B Customer #${o.customerId}`,
      customerId: o.customerId,
      gstInvoiceNo: `INV-26-${o.id}`,
      paymentStatus: o.status === 'Confirmed' ? 'Credit Approved' : (o.status || 'Pending'),
      itemsCount: (o.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 1), 0),
      totalAmount: Number(o.totalAmount || o.subtotal || 0),
      status: o.status || 'Processing',
      deliveryPartnerId: o.deliveryPartnerId || null,
      deliveryPartnerName: o.deliveryPartnerName || null,
      deliveryAssignmentStatus: o.deliveryAssignmentStatus || null,
      deliveryRejectionReason: o.deliveryRejectionReason || null,
      items: (o.items || []).map(i => ({
        name: i.variantName || i.sku || `Product #${i.productVariantId}`,
        qty: Number(i.quantity) || 1,
        unitPrice: Number(i.unitPrice) || 0
      }))
    }));
  },

  getCustomerOrders: async (customerId) => {
    if (!customerId) return [];
    const res = await safeFetch(`/sales/orders/customer/${customerId}`);
    const list = res?.data || [];

    return list.map(o => ({
      id: o.orderNumber || `SO-${o.id}`,
      orderId: o.id,
      orderDate: o.orderDate ? String(o.orderDate) : (o.createdAt ? String(o.createdAt).split('T')[0] : 'Recent'),
      deliveryDate: o.requiredDelivery ? String(o.requiredDelivery) : 'Scheduled Window',
      customerName: o.customerName || `Customer #${o.customerId}`,
      customerId: o.customerId,
      gstInvoiceNo: `INV-26-${o.id}`,
      paymentStatus: o.status === 'Confirmed' ? 'Credit Approved' : (o.status || 'Pending'),
      itemsCount: (o.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 1), 0),
      totalAmount: Number(o.totalAmount || o.subtotal || 0),
      status: o.status || 'Processing',
      deliveryPartnerId: o.deliveryPartnerId || null,
      deliveryPartnerName: o.deliveryPartnerName || null,
      deliveryAssignmentStatus: o.deliveryAssignmentStatus || null,
      deliveryRejectionReason: o.deliveryRejectionReason || null,
      items: (o.items || []).map(i => ({
        name: i.variantName || i.sku || `Product #${i.productVariantId}`,
        qty: Number(i.quantity) || 1,
        unitPrice: Number(i.unitPrice) || 0
      }))
    }));
  },

  createOrder: async (orderRequest) => {
    const res = await fetchApi('/sales/orders', {
      method: 'POST',
      body: JSON.stringify(orderRequest)
    });

    if (!res || !res.data) {
      throw new Error(res?.message || 'Failed to place order.');
    }

    const o = res.data;
    return {
      id: o.orderNumber || `SO-${o.id}`,
      orderId: o.id,
      orderDate: o.orderDate ? String(o.orderDate) : new Date().toISOString().split('T')[0],
      deliveryDate: o.requiredDelivery ? String(o.requiredDelivery) : new Date(Date.now() + 86400000).toISOString().split('T')[0],
      customerName: o.customerName || 'Wholesale Client',
      gstInvoiceNo: `INV-26-${o.id}`,
      paymentStatus: 'Credit (15 Days Net)',
      itemsCount: (o.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 1), 0),
      totalAmount: Number(o.totalAmount || o.subtotal || 0),
      status: o.status || 'Processing',
      items: (o.items || []).map(i => ({
        name: i.variantName || i.sku || `Product Variant #${i.productVariantId}`,
        qty: Number(i.quantity) || 1,
        unitPrice: Number(i.unitPrice) || 0
      }))
    };
  },

  updateOrderStatus: async (orderId, status) => {
    const res = await fetchApi(`/sales/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    return res?.data;
  },

  // --------------------------------------------------------------------------
  // Procurement Purchase Orders (Suppliers)
  // --------------------------------------------------------------------------
  getAllPurchaseOrders: async () => {
    const res = await safeFetch('/procurement/orders');
    return res?.data || [];
  },

  getSupplierPurchaseOrders: async (supplierId) => {
    if (!supplierId) return [];
    const res = await safeFetch(`/procurement/orders/supplier/${supplierId}`);
    const list = res?.data || [];

    return list.map(po => ({
      id: po.poNumber || `PO-${po.id}`,
      orderId: po.id,
      orderDate: po.orderDate ? String(po.orderDate) : 'Recent',
      deliveryDate: po.expectedDeliveryDate ? String(po.expectedDeliveryDate) : 'Pending Delivery',
      customerName: po.supplierName || `Supplier #${po.supplierId}`,
      gstInvoiceNo: `PO-REF-${po.id}`,
      paymentStatus: po.status === 'Received' ? 'Goods Received' : (po.status || 'Active'),
      itemsCount: (po.items || []).reduce((sum, i) => sum + (Number(i.quantityOrdered) || 1), 0),
      totalAmount: Number(po.totalAmount || 0),
      status: po.status || 'Pending',
      items: (po.items || []).map(i => ({
        name: i.variantName || `Item #${i.productVariantId}`,
        qty: Number(i.quantityOrdered) || 1,
        unitPrice: Number(i.unitPrice) || 0
      }))
    }));
  },

  // --------------------------------------------------------------------------
  // Inventory
  // --------------------------------------------------------------------------
  getInventory: async () => {
    const res = await safeFetch('/inventory');
    return res?.data || [];
  },

  adjustInventory: async (adjustmentRequest) => {
    const res = await fetchApi('/inventory/adjust', {
      method: 'PATCH',
      body: JSON.stringify(adjustmentRequest)
    });
    return res?.data;
  },

  // --------------------------------------------------------------------------
  // Delivery Partner Authentication, Assignment & Fulfillment
  // --------------------------------------------------------------------------
  assignDeliveryPartner: async (orderId, deliveryPartnerId) => {
    const res = await fetchApi(`/sales/orders/${orderId}/assign-delivery`, {
      method: 'PATCH',
      body: JSON.stringify({ deliveryPartnerId: deliveryPartnerId || null })
    });
    return res?.data;
  },

  getAllDeliveryPartners: async () => {
    const res = await safeFetch('/delivery-partners');
    return res?.data || [];
  },

  registerDeliveryPartner: async (partnerData) => {
    const res = await fetchApi('/delivery-partners', {
      method: 'POST',
      body: JSON.stringify(partnerData)
    });
    if (!res || !res.data) {
      throw new Error(res?.message || 'Delivery partner registration failed.');
    }
    return {
      ...res.data,
      role: 'DELIVERY_PARTNER',
      userType: 'DELIVERY_PARTNER'
    };
  },

  loginDeliveryPartner: async (mobile, password) => {
    const cleanMobile = (mobile || '').trim();
    if (!cleanMobile) throw new Error('Please enter registered mobile number');
    if (!password) throw new Error('Please enter your password');

    const res = await fetchApi('/delivery-partners/login', {
      method: 'POST',
      body: JSON.stringify({ mobile: cleanMobile, password })
    });
    if (!res || !res.data) {
      throw new Error(res?.message || 'Delivery partner login failed.');
    }
    return {
      ...res.data,
      role: 'DELIVERY_PARTNER',
      userType: 'DELIVERY_PARTNER'
    };
  },

  getDeliveryPartnerOrders: async (partnerId, { status, assignmentStatus } = {}) => {
    if (!partnerId) return [];
    const params = new URLSearchParams();
    if (status && status !== 'All') params.append('status', status);
    if (assignmentStatus && assignmentStatus !== 'All') params.append('assignmentStatus', assignmentStatus);
    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await safeFetch(`/delivery-partners/${partnerId}/orders${qs}`);
    const list = res?.data || [];
    return list.map(o => ({
      id: o.orderNumber || `SO-${o.id}`,
      orderId: o.id,
      orderDate: o.orderDate ? String(o.orderDate) : (o.createdAt ? String(o.createdAt).split('T')[0] : 'Recent'),
      deliveryDate: o.requiredDelivery ? String(o.requiredDelivery) : 'Scheduled Window',
      customerName: o.customerName || `B2B Customer #${o.customerId}`,
      customerId: o.customerId,
      gstInvoiceNo: `INV-26-${o.id}`,
      paymentStatus: o.status === 'Confirmed' ? 'Credit Approved' : (o.status || 'Pending'),
      itemsCount: (o.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 1), 0),
      totalAmount: Number(o.totalAmount || o.subtotal || 0),
      status: o.status || 'Processing',
      deliveryPartnerId: o.deliveryPartnerId || null,
      deliveryPartnerName: o.deliveryPartnerName || null,
      deliveryAssignmentStatus: o.deliveryAssignmentStatus || null,
      deliveryRejectionReason: o.deliveryRejectionReason || null,
      items: (o.items || []).map(i => ({
        name: i.variantName || i.sku || `Product #${i.productVariantId}`,
        qty: Number(i.quantity) || 1,
        unitPrice: Number(i.unitPrice) || 0
      }))
    }));
  },

  getDeliveryPartnerDeliveredOrders: async (partnerId) => {
    if (!partnerId) return [];
    const res = await safeFetch(`/delivery-partners/${partnerId}/orders/delivered`);
    return res?.data || [];
  },

  acceptDeliveryOrder: async (partnerId, orderId) => {
    const res = await fetchApi(`/delivery-partners/${partnerId}/orders/${orderId}/accept`, {
      method: 'PATCH'
    });
    return res?.data;
  },

  rejectDeliveryOrder: async (partnerId, orderId, reason) => {
    const res = await fetchApi(`/delivery-partners/${partnerId}/orders/${orderId}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ reason: reason || '' })
    });
    return res?.data;
  },

  updateDeliveryOrderStatus: async (partnerId, orderId, status) => {
    const res = await fetchApi(`/delivery-partners/${partnerId}/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    return res?.data;
  }
};
