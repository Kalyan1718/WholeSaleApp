/**
 * Extracts a canonical base product name by stripping trailing pack size,
 * weight/volume, and packaging descriptors (e.g. "5 kg", "15 Ltr Tin",
 * "1 Ltr (Pack of 16 Pcs)", "(1 kg Pack)") so sibling variant records
 * can be merged into a single product card.
 */
export function extractBaseProductName(rawName = '') {
  let name = String(rawName || '').trim();
  if (!name) return '';

  const trailingPatterns = [
    // Parenthesized pack/size/unit info e.g. "(Wholesale 26 kg Bag)", "(1 L Pouch)", "(Pack of 16 Pcs)", "(900ml)"
    /\s*\((?:wholesale\s+)?(?:\d+(?:\.\d+)?\s*(?:kg|kgs|gm|gms|g|ml|l|ltr|ltrs|liter|liters|pcs|pc)\b[^)]*|pack\s+of\s+\d+[^)]*)\)\s*$/i,
    // Trailing "Pack of N Pcs/Jars/Units"
    /\s+pack\s+of\s+\d+(?:\s*(?:pcs|pc|jars|jar|packs|pack|units|unit))?\s*$/i,
    // Trailing "<num> <unit> [container]" e.g. "15 Ltr Tin", "50 kg Bag", "100 gm", "1 Ltr"
    /\s+\d+(?:\.\d+)?\s*(?:kg|kgs|gm|gms|g|ml|l|ltr|ltrs|liter|liters)\b(?:\s*(?:bag|bags|tin|tins|pack|packs|pouch|pouches|jar|jars|box|boxes|sack|sacks|bottle|bottles))?\s*$/i,
  ];

  let changed = true;
  while (changed) {
    changed = false;
    for (const re of trailingPatterns) {
      const next = name.replace(re, '').trim();
      if (next && next !== name) {
        name = next;
        changed = true;
      }
    }
  }

  name = name.replace(/[\s\-–—]+$/, '').trim();
  return name || String(rawName || '').trim();
}

/**
 * Normalizes a variant object so every variant carries its own pricing,
 * unit, and label metadata even after merging sibling product records.
 */
function normalizeVariant(v, sourceProduct) {
  const basePrice = v?.basePrice != null ? Number(v.basePrice) : Number(sourceProduct.price || 0);
  const mrp = v?.mrp != null ? Number(v.mrp) : Number(sourceProduct.mrp || 0);
  const unitName = v?.unitName || sourceProduct.unitName || 'kg';
  const unitSymbol = v?.unitSymbol || sourceProduct.unit || unitName;
  const variantName =
    v?.variantName ||
    (v?.packSize ? `${v.packSize} ${unitSymbol}`.trim() : sourceProduct.packSize || sourceProduct.unit || '1 Unit');
  const availableQty =
    v?.availableQty != null
      ? Number(v.availableQty)
      : sourceProduct?.availableQty != null
        ? Number(sourceProduct.availableQty)
        : null;

  return {
    ...v,
    id: v?.id ?? sourceProduct.variantId ?? sourceProduct.id,
    sku: v?.sku || sourceProduct.sku || null,
    variantName,
    unitName,
    unitSymbol,
    basePrice,
    mrp,
    availableQty,
    tiers: Array.isArray(v?.tiers) ? v.tiers : (sourceProduct.tiers || []),
    sourceProductId: sourceProduct.id,
  };
}

/**
 * Groups product entries that share the same category and base product name
 * into a single product card with all variants combined.
 */
export function groupProductVariants(products = []) {
  if (!Array.isArray(products) || products.length === 0) return [];

  const groups = new Map();

  for (const product of products) {
    const baseName = extractBaseProductName(product.name);
    const key = `${product.categoryId ?? 'none'}::${baseName.toLowerCase()}`;

    const rawVariants =
      Array.isArray(product.variants) && product.variants.length > 0
        ? product.variants.map((v) => normalizeVariant(v, product))
        : [
            normalizeVariant(
              {
                id: product.variantId || product.id,
                variantName: product.packSize || product.unit || '1 Unit',
                basePrice: product.price,
                mrp: product.mrp,
                unitName: product.unitName,
                unitSymbol: product.unit,
                availableQty: product.availableQty,
                tiers: product.tiers || [],
              },
              product
            ),
          ];

    if (!groups.has(key)) {
      groups.set(key, {
        baseName,
        primary: product,
        productIds: [product.id],
        variants: [...rawVariants],
      });
    } else {
      const group = groups.get(key);
      group.productIds.push(product.id);
      for (const nv of rawVariants) {
        const exists = group.variants.some((ev) => ev.id === nv.id);
        if (!exists) {
          group.variants.push(nv);
        }
      }
    }
  }

  return Array.from(groups.values()).map((group) => {
    const isMerged = group.productIds.length > 1;
    // Sort variants by basePrice ascending so smaller/lower-cost units appear first
    const sortedVariants = [...group.variants].sort(
      (a, b) => (Number(a.basePrice) || 0) - (Number(b.basePrice) || 0)
    );
    const firstVar = sortedVariants[0];
    const basePrice = firstVar ? Number(firstVar.basePrice || 0) : group.primary.price;
    const mrpPrice = firstVar ? Number(firstVar.mrp || 0) : group.primary.mrp;

    const firstTiers =
      firstVar?.tiers && firstVar.tiers.length > 0
        ? firstVar.tiers.map((t) => {
            const tierP = Number(
              t.price != null ? t.price : t.tierPrice != null ? t.tierPrice : basePrice
            );
            return {
              minQty: Number(t.minQty ?? t.minQuantity),
              maxQty:
                (t.maxQty ?? t.maxQuantity) != null
                  ? Number(t.maxQty ?? t.maxQuantity)
                  : null,
              price: tierP,
              savingsText: `Save ₹${Math.max(0, basePrice - tierP).toFixed(2)}/unit`,
            };
          })
        : group.primary.tiers || [];

    const highlightTier =
      firstTiers.length > 1
        ? `${firstTiers[1].minQty}+ units @ ₹${firstTiers[1].price.toFixed(2)}`
        : null;

    return {
      ...group.primary,
      name: isMerged ? group.baseName : group.primary.name,
      sku: firstVar?.sku || group.primary.sku,
      price: basePrice,
      mrp: mrpPrice,
      unit: firstVar?.variantName || group.primary.unit,
      unitName: firstVar?.unitName || group.primary.unitName,
      variantId: firstVar?.id || group.primary.variantId,
      availableQty: firstVar?.availableQty ?? group.primary.availableQty ?? null,
      variants: sortedVariants,
      tiers: firstTiers,
      highlightTier,
      groupedProductIds: group.productIds,
    };
  });
}
