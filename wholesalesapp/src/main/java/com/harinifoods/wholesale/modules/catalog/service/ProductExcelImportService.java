package com.harinifoods.wholesale.modules.catalog.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

import org.apache.poi.ss.usermodel.BorderStyle;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.CellValue;
import org.apache.poi.ss.usermodel.DataFormat;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.FormulaEvaluator;
import org.apache.poi.ss.usermodel.HorizontalAlignment;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.harinifoods.wholesale.common.exception.BadRequestException;
import com.harinifoods.wholesale.modules.catalog.dto.ProductImportResultDto;
import com.harinifoods.wholesale.modules.catalog.model.Category;
import com.harinifoods.wholesale.modules.catalog.model.Product;
import com.harinifoods.wholesale.modules.catalog.model.ProductImage;
import com.harinifoods.wholesale.modules.catalog.model.ProductVariant;
import com.harinifoods.wholesale.modules.catalog.model.Unit;
import com.harinifoods.wholesale.modules.catalog.repo.CategoryRepository;
import com.harinifoods.wholesale.modules.catalog.repo.ProductRepository;
import com.harinifoods.wholesale.modules.catalog.repo.ProductVariantRepository;
import com.harinifoods.wholesale.modules.catalog.repo.UnitRepository;
import com.harinifoods.wholesale.modules.inventory.model.Inventory;
import com.harinifoods.wholesale.modules.inventory.model.Warehouse;
import com.harinifoods.wholesale.modules.inventory.repo.InventoryRepository;
import com.harinifoods.wholesale.modules.inventory.repo.WarehouseRepository;
import com.harinifoods.wholesale.modules.pricing.model.PriceList;
import com.harinifoods.wholesale.modules.pricing.model.ProductPrice;
import com.harinifoods.wholesale.modules.pricing.repo.PriceListRepository;
import com.harinifoods.wholesale.modules.pricing.repo.ProductPriceRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductExcelImportService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final UnitRepository unitRepository;
    private final PriceListRepository priceListRepository;
    private final ProductPriceRepository productPriceRepository;
    private final InventoryRepository inventoryRepository;
    private final WarehouseRepository warehouseRepository;

    private static final String DEFAULT_PRODUCT_IMAGE =
            "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=80";

    private record PriceListSeedRow(
            String category,
            String productName,
            String variantName,
            double packSize,
            String unit,
            String pricingBasis,
            double rate,
            int initialStock
    ) {}

    /**
     * Exact Harini Foods Price List extracted from the official price list poster:
     * 5 categories, 59 distinct products, 70 variants.
     */
    public static List<PriceListSeedRow> getOfficialPriceListRows() {
        return List.of(
                // 1. RICE & BASMATI (15 rows — all PER_UNIT per kg)
                new PriceListSeedRow("Rice & Basmati", "Maadije Hmt Rice", "26 kg Bag", 26, "KG", "PER_UNIT", 75.87, 100),
                new PriceListSeedRow("Rice & Basmati", "RRI Hmt Rice Dada Ragi", "26 kg Bag", 26, "KG", "PER_UNIT", 76.37, 100),
                new PriceListSeedRow("Rice & Basmati", "Mahendra Cow Hmt Rice", "26 kg Bag", 26, "KG", "PER_UNIT", 79.97, 100),
                new PriceListSeedRow("Rice & Basmati", "Vaishnavi Supreme Hmt Rice", "26 kg Bag", 26, "KG", "PER_UNIT", 78.83, 100),
                new PriceListSeedRow("Rice & Basmati", "Vaishnavi Green Hmt Rice", "26 kg Bag", 26, "KG", "PER_UNIT", 75.60, 100),
                new PriceListSeedRow("Rice & Basmati", "Dhanya Sri Hmt Rice", "26 kg Bag", 26, "KG", "PER_UNIT", 82.02, 100),
                new PriceListSeedRow("Rice & Basmati", "Sri RK Old HMT Rice (P/rk bag)", "26 kg Bag", 26, "KG", "PER_UNIT", 92.60, 100),
                new PriceListSeedRow("Rice & Basmati", "VGR Gold Masoori Rice", "26 kg Bag", 26, "KG", "PER_UNIT", 88.64, 100),
                new PriceListSeedRow("Rice & Basmati", "SST Classic Super Fine Sona Masoori Rice", "26 kg Bag", 26, "KG", "PER_UNIT", 86.60, 100),
                new PriceListSeedRow("Rice & Basmati", "Tomato Gold Broken Rice", "26 kg Bag", 26, "KG", "PER_UNIT", 74.10, 100),
                new PriceListSeedRow("Rice & Basmati", "Rasam Ganja Sona Masoori Rice", "25 kg Bag", 25, "KG", "PER_UNIT", 75.33, 100),
                new PriceListSeedRow("Rice & Basmati", "Aruida Premium XXXL Basmati Rice", "30 kg Bag", 30, "KG", "PER_UNIT", 129.60, 100),
                new PriceListSeedRow("Rice & Basmati", "Queen of Punjab Basmati Rice", "30 kg Bag", 30, "KG", "PER_UNIT", 97.87, 100),
                new PriceListSeedRow("Rice & Basmati", "Indian Magic Select Basmati Rice", "30 kg Bag", 30, "KG", "PER_UNIT", 100.10, 100),
                new PriceListSeedRow("Rice & Basmati", "Mughal Basmati Ultimate Classic XXXL Basmati", "26 kg Bag", 26, "KG", "PER_UNIT", 103.85, 100),

                // 2. GRAINS & PULSES (12 rows — all PER_UNIT per kg)
                new PriceListSeedRow("Grains & Pulses", "Shreya Gold Toor Dal", "50 kg Bag", 50, "KG", "PER_UNIT", 144.60, 100),
                new PriceListSeedRow("Grains & Pulses", "Silver Coin Fried Gram Dall", "35 kg Bag", 35, "KG", "PER_UNIT", 117.57, 100),
                new PriceListSeedRow("Grains & Pulses", "Platinum Chana Dal", "50 kg Bag", 50, "KG", "PER_UNIT", 96.70, 100),
                new PriceListSeedRow("Grains & Pulses", "24 CARAT Gold Masoor Dal", "50 kg Bag", 50, "KG", "PER_UNIT", 76.72, 100),
                new PriceListSeedRow("Grains & Pulses", "Ruby Moong Dal", "50 kg Bag", 50, "KG", "PER_UNIT", 112.02, 100),
                new PriceListSeedRow("Grains & Pulses", "Balaji Urad Gota", "50 kg Bag", 50, "KG", "PER_UNIT", 125.52, 100),
                new PriceListSeedRow("Grains & Pulses", "Double Horse Urad Gota", "1 kg (Pack of 25 Pcs)", 25, "KG", "PER_UNIT", 159.92, 100),
                new PriceListSeedRow("Grains & Pulses", "Double Horse Urad Gota", "50 kg Bag", 50, "KG", "PER_UNIT", 149.34, 100),
                new PriceListSeedRow("Grains & Pulses", "Vijayalakshmi Urad Gota", "1 kg (Pack of 30 Pcs)", 30, "KG", "PER_UNIT", 154.76, 100),
                new PriceListSeedRow("Grains & Pulses", "Vijayalakshmi Deor Urad Gota", "50 kg Bag", 50, "KG", "PER_UNIT", 145.72, 100),
                new PriceListSeedRow("Grains & Pulses", "Double Diamond Premium Sharbati Wheat", "50 kg Bag", 50, "KG", "PER_UNIT", 44.66, 100),
                new PriceListSeedRow("Grains & Pulses", "Triple Horse White Peas (Jeen Bhavani & Goyal)", "50 kg Bag", 50, "KG", "PER_UNIT", 56.52, 100),

                // 3. OILS (12 rows — pouches PER_UNIT per ltr/pouch, jars & tins PER_PACK full pack/tin price)
                new PriceListSeedRow("Oils", "Freedom Sunflower Oil", "1 Ltr (Pack of 16 Pcs)", 16, "L", "PER_UNIT", 168.60, 100),
                new PriceListSeedRow("Oils", "Freedom Sunflower Oil", "1 Ltr (Pack of 4 Jars)", 4, "L", "PER_PACK", 878.25, 100),
                new PriceListSeedRow("Oils", "Freedom Sunflower Oil", "15 Ltr Tin", 15, "L", "PER_PACK", 2478.00, 100),
                new PriceListSeedRow("Oils", "Freedom Sunflower Oil", "15 kg Tin", 15, "KG", "PER_PACK", 2701.00, 100),
                new PriceListSeedRow("Oils", "Gold Drop Sunflower Oil", "1 Ltr (Pack of 16 Pcs)", 16, "L", "PER_UNIT", 166.54, 100),
                new PriceListSeedRow("Oils", "Gold Drop Sunflower Oil", "1 Ltr (Pack of 4 Jars)", 4, "L", "PER_PACK", 868.25, 100),
                new PriceListSeedRow("Oils", "Gold Drop Sunflower Oil", "15 Ltr Tin", 15, "L", "PER_PACK", 2449.00, 100),
                new PriceListSeedRow("Oils", "Gold Drop Sunflower Oil", "15 kg Tin", 15, "KG", "PER_PACK", 2671.00, 100),
                new PriceListSeedRow("Oils", "Rajni Gold Palm Oil", "1 Ltr (Pack of 16 Pcs)", 16, "L", "PER_UNIT", 156.86, 100),
                new PriceListSeedRow("Oils", "Ruchi Gold Palm Oil", "1 Ltr (900ml) Pack of 10 Pcs", 10, "L", "PER_UNIT", 136.70, 100),
                new PriceListSeedRow("Oils", "Ruchi Gold Palm Oil", "15 kg Tin", 15, "KG", "PER_PACK", 2387.00, 100),
                new PriceListSeedRow("Oils", "Raag Gold Palm Oil", "15 kg Tin", 15, "KG", "PER_PACK", 2357.00, 100),

                // 4. ATTA, BESAN & MAIDA (20 rows — all PER_UNIT per kg)
                new PriceListSeedRow("Atta, Besan & Maida", "Aashirvaad Shudh Chakki Atta", "5 kg Bag", 5, "KG", "PER_UNIT", 54.14, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Aashirvaad Shudh Chakki Atta", "10 kg Bag", 10, "KG", "PER_UNIT", 55.68, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Aashirvaad Superiority MP Atta", "10 kg Bag", 10, "KG", "PER_UNIT", 65.41, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Balaji Idly Rawa Original", "50 kg Bag", 50, "KG", "PER_UNIT", 38.10, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Farm Gold Chakki Atta", "26 kg Bag", 26, "KG", "PER_UNIT", 37.33, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Indore Gold Chakki Atta", "26 kg Bag", 26, "KG", "PER_UNIT", 36.52, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Sri Lothila Idly Rawa", "25 kg Bag", 25, "KG", "PER_UNIT", 43.29, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Sri Lothila Idly Rawa", "50 kg Bag", 50, "KG", "PER_UNIT", 42.54, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Srilalitha Idly Rawa", "1 kg (Pack of 25 Pcs)", 25, "KG", "PER_UNIT", 55.66, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Shivtara Whole Wheat Chakki Atta", "50 kg Bag", 50, "KG", "PER_UNIT", 37.60, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Shivtara Refined Wheat Flour Maida", "30 kg Bag", 30, "KG", "PER_UNIT", 38.77, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Shivtara Premium Gold Maida", "50 kg Bag", 50, "KG", "PER_UNIT", 41.20, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Shivtara Sooji Rava", "30 kg Bag", 30, "KG", "PER_UNIT", 41.13, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Shivtara Wheat Flour R - Atta", "30 kg Bag", 30, "KG", "PER_UNIT", 38.77, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Shalimar Refined Wheat Flour Maida", "50 kg Bag", 50, "KG", "PER_UNIT", 43.96, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Shalimar Whole Wheat Flour Chakki Atta", "50 kg Bag", 50, "KG", "PER_UNIT", 40.92, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Shalimar Wheat Flour Paratta", "50 kg Bag", 50, "KG", "PER_UNIT", 40.92, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Shalimar Sunflower Suji", "50 kg Bag", 50, "KG", "PER_UNIT", 72.87, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Shalimar A1 Besan", "30 kg Bag", 30, "KG", "PER_UNIT", 77.40, 100),
                new PriceListSeedRow("Atta, Besan & Maida", "Gokul Grandall Flour Besan", "35 kg Bag", 35, "KG", "PER_UNIT", 98.03, 100),

                // 5. SPICES & DRYFRUITS (11 rows — all PER_PACK exact pack price)
                new PriceListSeedRow("Spices & Dryfruits", "Swastik Chilli Powder", "100 gm Pack", 100, "GM", "PER_PACK", 40.01, 100),
                new PriceListSeedRow("Spices & Dryfruits", "Swastik Chilli Powder", "500 gm Pack", 500, "GM", "PER_PACK", 193.30, 100),
                new PriceListSeedRow("Spices & Dryfruits", "Cashew Kaju Sabji (W320)", "1 kg Pack", 1, "KG", "PER_PACK", 870.60, 100),
                new PriceListSeedRow("Spices & Dryfruits", "California Almonds", "1 kg Pack", 1, "KG", "PER_PACK", 1212.60, 100),
                new PriceListSeedRow("Spices & Dryfruits", "Lion Deseeded Dates (Buy 1 Get 1 Free)", "500 gm Pack", 500, "GM", "PER_PACK", 155.30, 100),
                new PriceListSeedRow("Spices & Dryfruits", "Lion Seeded Dates (Buy 1 Get 1 Free)", "500 gm Pack", 500, "GM", "PER_PACK", 223.30, 100),
                new PriceListSeedRow("Spices & Dryfruits", "Raisins (Kishmish) Yellow", "1 kg Pack", 1, "KG", "PER_PACK", 477.60, 100),
                new PriceListSeedRow("Spices & Dryfruits", "Raisins (Kishmish) Green", "1 kg Pack", 1, "KG", "PER_PACK", 466.60, 100),
                new PriceListSeedRow("Spices & Dryfruits", "Jeera Seeds Cumin Whole Sabit", "1 kg Pack", 1, "KG", "PER_PACK", 373.60, 100),
                new PriceListSeedRow("Spices & Dryfruits", "Clove Lavanga Whole Sabit", "1 kg Pack", 1, "KG", "PER_PACK", 1344.60, 100),
                new PriceListSeedRow("Spices & Dryfruits", "Dry Chillies Dry Sabit Mirch", "5 kg Bag", 5, "KG", "PER_PACK", 1347.60, 100)
        );
    }

    /**
     * Generates a formatted Excel (.xlsx) workbook with live formulas calculating
     * Variant Price (INR) from Pack Size and Rate when Pricing Basis is PER_UNIT.
     */
    public static byte[] buildOfficialPriceListExcelBytes() throws IOException {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Harini Foods Price List");

            // Header style
            CellStyle headerStyle = workbook.createCellStyle();
            headerStyle.setFillForegroundColor(IndexedColors.ROYAL_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerFont.setFontHeightInPoints((short) 11);
            headerStyle.setFont(headerFont);
            headerStyle.setAlignment(HorizontalAlignment.CENTER);
            headerStyle.setBorderBottom(BorderStyle.THIN);

            // Currency style
            DataFormat dataFormat = workbook.createDataFormat();
            CellStyle currencyStyle = workbook.createCellStyle();
            currencyStyle.setDataFormat(dataFormat.getFormat("#,##0.00"));

            CellStyle boldCurrencyStyle = workbook.createCellStyle();
            boldCurrencyStyle.setDataFormat(dataFormat.getFormat("#,##0.00"));
            Font boldFont = workbook.createFont();
            boldFont.setBold(true);
            boldCurrencyStyle.setFont(boldFont);

            String[] headers = {
                    "Category",
                    "Product Name",
                    "Variant Name",
                    "Pack Size",
                    "Unit",
                    "Pricing Basis",
                    "Rate (Per Kg/Ltr/Pack)",
                    "Variant Price (INR)",
                    "MRP (INR)",
                    "Initial Stock"
            };

            Row headerRow = sheet.createRow(0);
            for (int c = 0; c < headers.length; c++) {
                Cell cell = headerRow.createCell(c);
                cell.setCellValue(headers[c]);
                cell.setCellStyle(headerStyle);
            }

            List<PriceListSeedRow> rows = getOfficialPriceListRows();
            int rowIdx = 1;
            for (PriceListSeedRow item : rows) {
                Row row = sheet.createRow(rowIdx);
                int excelRowNum = rowIdx + 1;

                row.createCell(0).setCellValue(item.category());
                row.createCell(1).setCellValue(item.productName());
                row.createCell(2).setCellValue(item.variantName());
                row.createCell(3).setCellValue(item.packSize());
                row.createCell(4).setCellValue(item.unit());
                row.createCell(5).setCellValue(item.pricingBasis());

                Cell rateCell = row.createCell(6);
                rateCell.setCellValue(item.rate());
                rateCell.setCellStyle(currencyStyle);

                // Live Excel formula: PER_UNIT => Pack Size * Rate, PER_PACK => Rate
                Cell variantPriceCell = row.createCell(7);
                variantPriceCell.setCellFormula(
                        String.format("IF(F%d=\"PER_UNIT\",ROUND(D%d*G%d,2),ROUND(G%d,2))",
                                excelRowNum, excelRowNum, excelRowNum, excelRowNum)
                );
                variantPriceCell.setCellStyle(boldCurrencyStyle);

                // Optional MRP (left 0 by default; admin can fill if desired)
                Cell mrpCell = row.createCell(8);
                mrpCell.setCellValue(0);
                mrpCell.setCellStyle(currencyStyle);

                row.createCell(9).setCellValue(item.initialStock());
                rowIdx++;
            }

            // Evaluate formulas so cached values are stored in the .xlsx for immediate display
            workbook.getCreationHelper().createFormulaEvaluator().evaluateAll();

            // Freeze header row and auto-size columns
            sheet.createFreezePane(0, 1);
            int[] colWidths = {22, 42, 28, 12, 8, 15, 22, 20, 14, 14};
            for (int c = 0; c < colWidths.length; c++) {
                sheet.setColumnWidth(c, colWidths[c] * 256);
            }

            workbook.write(out);
            return out.toByteArray();
        }
    }

    @Transactional
    public ProductImportResultDto importFromExcel(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select an Excel (.xlsx) file to upload.");
        }

        PriceList defaultPriceList = priceListRepository.findByIsDefaultTrueAndStatus("Active")
                .orElseGet(() -> {
                    PriceList pl = PriceList.builder()
                            .name("Standard B2B Wholesale Rate")
                            .description("Default wholesale price list")
                            .isDefault(true)
                            .status("Active")
                            .build();
                    return priceListRepository.save(pl);
                });

        Warehouse defaultWarehouse = warehouseRepository.findAll().stream().findFirst().orElse(null);

        int rowsProcessed = 0;
        int productsCreated = 0;
        int productsUpdated = 0;
        int variantsCreated = 0;
        int variantsUpdated = 0;
        List<String> errors = new ArrayList<>();

        Map<String, Product> productCache = new HashMap<>();

        try (InputStream is = file.getInputStream();
             Workbook workbook = WorkbookFactory.create(is)) {

            FormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();
            Sheet sheet = workbook.getSheetAt(0);
            if (sheet == null || sheet.getPhysicalNumberOfRows() < 2) {
                throw new BadRequestException("Excel sheet is empty or missing data rows.");
            }

            Row headerRow = sheet.getRow(0);
            Map<String, Integer> colMap = buildHeaderMap(headerRow, evaluator);

            int catCol = findCol(colMap, "category");
            int prodCol = findCol(colMap, "product name", "product");
            int varCol = findCol(colMap, "variant name", "variant", "bag size", "pack");
            int packSizeCol = findCol(colMap, "pack size", "quantity", "qty", "size");
            int unitCol = findCol(colMap, "unit", "uom");
            int basisCol = findCol(colMap, "pricing basis", "basis", "price type");
            int rateCol = findCol(colMap, "rate (per kg/ltr/pack)", "rate", "price per kg", "price per ltr", "unit rate");
            int variantPriceCol = findCol(colMap, "variant price (inr)", "variant price", "total price", "price", "base price");
            int mrpCol = findCol(colMap, "mrp (inr)", "mrp");
            int stockCol = findCol(colMap, "initial stock", "stock", "available qty");
            int descCol = findCol(colMap, "description", "notes");

            if (catCol < 0 || prodCol < 0 || varCol < 0 || (variantPriceCol < 0 && rateCol < 0)) {
                throw new BadRequestException(
                        "Missing required columns. Expected at least: Category, Product Name, Variant Name, and Variant Price (INR) (or Rate).");
            }

            for (int r = 1; r <= sheet.getLastRowNum(); r++) {
                Row row = sheet.getRow(r);
                if (row == null || isRowBlank(row, evaluator)) {
                    continue;
                }

                int excelRow = r + 1;
                try {
                    String categoryName = getString(row, catCol, evaluator);
                    String productName = getString(row, prodCol, evaluator);
                    String variantName = getString(row, varCol, evaluator);

                    if (categoryName.isBlank() || productName.isBlank() || variantName.isBlank()) {
                        errors.add("Row " + excelRow + ": Category, Product Name, and Variant Name are required.");
                        continue;
                    }

                    Category category = categoryRepository.findFirstByNameIgnoreCase(categoryName)
                            .orElseThrow(() -> new BadRequestException("Category not found: '" + categoryName + "'"));

                    BigDecimal packSize = getDecimal(row, packSizeCol, evaluator);
                    if (packSize == null || packSize.compareTo(BigDecimal.ZERO) <= 0) {
                        packSize = BigDecimal.ONE;
                    }

                    String unitCode = getString(row, unitCol, evaluator);
                    Unit unit = resolveUnit(unitCode);

                    BigDecimal variantPrice = getDecimal(row, variantPriceCol, evaluator);
                    BigDecimal rate = getDecimal(row, rateCol, evaluator);
                    String pricingBasis = getString(row, basisCol, evaluator).toUpperCase(Locale.ROOT);

                    if (variantPrice == null || variantPrice.compareTo(BigDecimal.ZERO) <= 0) {
                        if (rate != null && rate.compareTo(BigDecimal.ZERO) > 0) {
                            variantPrice = "PER_UNIT".equals(pricingBasis)
                                    ? rate.multiply(packSize)
                                    : rate;
                        }
                    }

                    if (variantPrice == null || variantPrice.compareTo(BigDecimal.ZERO) <= 0) {
                        errors.add("Row " + excelRow + ": Valid Variant Price or Rate is required.");
                        continue;
                    }
                    variantPrice = variantPrice.setScale(2, RoundingMode.HALF_UP);

                    BigDecimal mrp = getDecimal(row, mrpCol, evaluator);
                    if (mrp != null && mrp.compareTo(BigDecimal.ZERO) <= 0) {
                        mrp = null;
                    }

                    BigDecimal initialStock = getDecimal(row, stockCol, evaluator);
                    String description = getString(row, descCol, evaluator);

                    // 1. Find or create Product (grouped strictly by Category + Product Name)
                    String prodCacheKey = category.getId() + "::" + productName.toLowerCase(Locale.ROOT);
                    Product product = productCache.get(prodCacheKey);
                    if (product == null) {
                        Optional<Product> existingProdOpt =
                                productRepository.findFirstByCategoryIdAndNameIgnoreCase(category.getId(), productName);
                        if (existingProdOpt.isPresent()) {
                            product = existingProdOpt.get();
                            if (!description.isBlank()) {
                                product.setDescription(description);
                                product = productRepository.save(product);
                            }
                            productsUpdated++;
                        } else {
                            String code = buildProductCode(productName);
                            product = Product.builder()
                                    .name(productName)
                                    .productCode(code)
                                    .description(!description.isBlank() ? description : productName)
                                    .category(category)
                                    .gstRate(BigDecimal.ZERO)
                                    .status("Active")
                                    .build();

                            String imageUrl = (category.getImageUrl() != null && !category.getImageUrl().isBlank())
                                    ? category.getImageUrl()
                                    : DEFAULT_PRODUCT_IMAGE;
                            ProductImage img = ProductImage.builder()
                                    .product(product)
                                    .imageUrl(imageUrl)
                                    .imageType("PRIMARY")
                                    .isPrimary(true)
                                    .sortOrder(1)
                                    .build();
                            product.getImages().add(img);

                            product = productRepository.save(product);
                            productsCreated++;
                        }
                        productCache.put(prodCacheKey, product);
                    }

                    // 2. Find or create ProductVariant
                    Optional<ProductVariant> existingVarOpt =
                            productVariantRepository.findFirstByProductIdAndVariantNameIgnoreCase(product.getId(), variantName);

                    ProductVariant variant;
                    if (existingVarOpt.isPresent()) {
                        variant = existingVarOpt.get();
                        variant.setPackSize(packSize);
                        if (unit != null) {
                            variant.setUnit(unit);
                        }
                        variant.setMrp(mrp);
                        variant.setStatus("Active");
                        variant = productVariantRepository.save(variant);
                        variantsUpdated++;
                    } else {
                        String sku = buildSku(product.getId(), variantName);
                        variant = ProductVariant.builder()
                                .product(product)
                                .unit(unit)
                                .sku(sku)
                                .variantName(variantName)
                                .packSize(packSize)
                                .mrp(mrp)
                                .status("Active")
                                .build();
                        variant = productVariantRepository.save(variant);
                        variantsCreated++;
                    }

                    // 3. Upsert base ProductPrice (minQuantity = 1)
                    List<ProductPrice> existingPrices =
                            productPriceRepository.findActiveTiersByVariantId(variant.getId());
                    Optional<ProductPrice> basePriceOpt = existingPrices.stream()
                            .filter(pp -> pp.getMinQuantity() != null && pp.getMinQuantity().compareTo(BigDecimal.ONE) <= 0)
                            .findFirst();

                    if (basePriceOpt.isPresent()) {
                        ProductPrice pp = basePriceOpt.get();
                        pp.setPrice(variantPrice);
                        productPriceRepository.save(pp);
                    } else {
                        ProductPrice pp = ProductPrice.builder()
                                .productVariant(variant)
                                .priceList(defaultPriceList)
                                .minQuantity(BigDecimal.ONE)
                                .price(variantPrice)
                                .status("Active")
                                .build();
                        productPriceRepository.save(pp);
                    }

                    // 4. Upsert initial inventory on default warehouse
                    if (defaultWarehouse != null && initialStock != null && initialStock.compareTo(BigDecimal.ZERO) >= 0) {
                        Optional<Inventory> invOpt = inventoryRepository
                                .findByWarehouseIdAndProductVariantId(defaultWarehouse.getId(), variant.getId());
                        if (invOpt.isPresent()) {
                            Inventory inv = invOpt.get();
                            inv.setAvailableQty(initialStock);
                            inv.setUpdatedAt(LocalDateTime.now());
                            inventoryRepository.save(inv);
                        } else {
                            Inventory inv = Inventory.builder()
                                    .warehouse(defaultWarehouse)
                                    .productVariant(variant)
                                    .availableQty(initialStock)
                                    .reservedQty(BigDecimal.ZERO)
                                    .damagedQty(BigDecimal.ZERO)
                                    .reorderLevel(BigDecimal.valueOf(20))
                                    .updatedAt(LocalDateTime.now())
                                    .build();
                            inventoryRepository.save(inv);
                        }
                    }

                    rowsProcessed++;
                } catch (Exception rowEx) {
                    errors.add("Row " + excelRow + ": " + rowEx.getMessage());
                    log.warn("[ExcelImport] Row {} failed: {}", excelRow, rowEx.getMessage());
                }
            }

            return ProductImportResultDto.builder()
                    .rowsProcessed(rowsProcessed)
                    .productsCreated(productsCreated)
                    .productsUpdated(productsUpdated)
                    .variantsCreated(variantsCreated)
                    .variantsUpdated(variantsUpdated)
                    .errors(errors)
                    .build();

        } catch (BadRequestException bre) {
            throw bre;
        } catch (Exception ex) {
            throw new BadRequestException("Failed to read Excel file: " + ex.getMessage());
        }
    }

    private Unit resolveUnit(String unitCode) {
        if (unitCode == null || unitCode.isBlank()) {
            return unitRepository.findByShortNameIgnoreCase("KG").orElse(null);
        }
        String clean = unitCode.trim();
        if ("LTR".equalsIgnoreCase(clean) || "LITER".equalsIgnoreCase(clean) || "LITERS".equalsIgnoreCase(clean)) {
            clean = "L";
        } else if ("G".equalsIgnoreCase(clean) || "GMS".equalsIgnoreCase(clean) || "GRAM".equalsIgnoreCase(clean)) {
            clean = "GM";
        } else if ("KGS".equalsIgnoreCase(clean) || "KILOGRAM".equalsIgnoreCase(clean)) {
            clean = "KG";
        }
        final String normalized = clean;
        return unitRepository.findByShortNameIgnoreCase(normalized)
                .or(() -> unitRepository.findByNameIgnoreCase(normalized))
                .orElse(null);
    }

    private String buildProductCode(String productName) {
        String slug = productName.replaceAll("[^A-Za-z0-9]+", "").toUpperCase(Locale.ROOT);
        if (slug.length() > 8) {
            slug = slug.substring(0, 8);
        }
        return "PRD-" + slug + "-" + (System.nanoTime() % 10000);
    }

    private String buildSku(Long productId, String variantName) {
        String slug = variantName.replaceAll("[^A-Za-z0-9]+", "").toUpperCase(Locale.ROOT);
        if (slug.length() > 10) {
            slug = slug.substring(0, 10);
        }
        return "SKU-" + productId + "-" + slug + "-" + (System.nanoTime() % 1000);
    }

    private Map<String, Integer> buildHeaderMap(Row headerRow, FormulaEvaluator evaluator) {
        Map<String, Integer> map = new HashMap<>();
        if (headerRow == null) return map;
        for (int c = 0; c < headerRow.getLastCellNum(); c++) {
            String text = getString(headerRow, c, evaluator).toLowerCase(Locale.ROOT).trim();
            if (!text.isBlank()) {
                map.put(text, c);
            }
        }
        return map;
    }

    private int findCol(Map<String, Integer> colMap, String... candidates) {
        for (String cand : candidates) {
            Integer idx = colMap.get(cand.toLowerCase(Locale.ROOT));
            if (idx != null) return idx;
        }
        return -1;
    }

    private boolean isRowBlank(Row row, FormulaEvaluator evaluator) {
        for (int c = 0; c < row.getLastCellNum(); c++) {
            if (!getString(row, c, evaluator).isBlank()) {
                return false;
            }
        }
        return true;
    }

    private String getString(Row row, int colIdx, FormulaEvaluator evaluator) {
        if (colIdx < 0) return "";
        Cell cell = row.getCell(colIdx);
        if (cell == null) return "";
        CellType type = cell.getCellType();
        if (type == CellType.FORMULA) {
            CellValue val = evaluator.evaluate(cell);
            if (val == null) return "";
            return switch (val.getCellType()) {
                case STRING -> val.getStringValue().trim();
                case NUMERIC -> BigDecimal.valueOf(val.getNumberValue()).stripTrailingZeros().toPlainString();
                case BOOLEAN -> String.valueOf(val.getBooleanValue());
                default -> "";
            };
        }
        return switch (type) {
            case STRING -> cell.getStringCellValue().trim();
            case NUMERIC -> BigDecimal.valueOf(cell.getNumericCellValue()).stripTrailingZeros().toPlainString();
            case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
            default -> "";
        };
    }

    private BigDecimal getDecimal(Row row, int colIdx, FormulaEvaluator evaluator) {
        if (colIdx < 0) return null;
        Cell cell = row.getCell(colIdx);
        if (cell == null) return null;
        CellType type = cell.getCellType();
        if (type == CellType.FORMULA) {
            CellValue val = evaluator.evaluate(cell);
            if (val == null) return null;
            if (val.getCellType() == CellType.NUMERIC) {
                return BigDecimal.valueOf(val.getNumberValue());
            }
            if (val.getCellType() == CellType.STRING) {
                return parseDecimalString(val.getStringValue());
            }
            return null;
        }
        if (type == CellType.NUMERIC) {
            return BigDecimal.valueOf(cell.getNumericCellValue());
        }
        if (type == CellType.STRING) {
            return parseDecimalString(cell.getStringCellValue());
        }
        return null;
    }

    private BigDecimal parseDecimalString(String raw) {
        if (raw == null) return null;
        String cleaned = raw.replaceAll("[₹,\\s]", "").trim();
        if (cleaned.isBlank()) return null;
        try {
            return new BigDecimal(cleaned);
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    public static void main(String[] args) throws IOException {
        String outPath = args.length > 0 ? args[0] : "../Harini_Foods_Price_List.xlsx";
        byte[] bytes = buildOfficialPriceListExcelBytes();
        Files.write(Path.of(outPath), bytes);
        System.out.println("Generated Excel: " + Path.of(outPath).toAbsolutePath() + " (" + bytes.length + " bytes)");
    }
}
