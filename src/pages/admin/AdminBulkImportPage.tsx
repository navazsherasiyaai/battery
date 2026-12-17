import React, { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useAuth, usePermissions } from '@/src/rbac/hooks';
import { MOCK_WAREHOUSES } from '@/src/data/categoriesAndBrands';
import { CategorySlug, Product, ProductStatus } from '@/src/types';
import { formatDate, formatINR, generateId, slugify } from '@/src/utils/formatters';

interface RawRow {
  [key: string]: string | number | undefined;
}

interface ParsedValidationRow {
  rowIndex: number;
  raw: RawRow;
  valid: boolean;
  errors: string[];
  product?: Product;
}

const TARGET_FIELDS = [
  { key: 'sku', label: 'SKU *' },
  { key: 'name', label: 'Product Name *' },
  { key: 'brandName', label: 'Brand Name *' },
  { key: 'categorySlug', label: 'Category Slug *' },
  { key: 'mrp', label: 'MRP (INR) *' },
  { key: 'sellingPrice', label: 'Selling Price (INR) *' },
  { key: 'exchangeDiscount', label: 'Exchange Discount (INR)' },
  { key: 'capacityAh', label: 'Capacity Ah *' },
  { key: 'voltage', label: 'Voltage *' },
  { key: 'totalWarrantyMonths', label: 'Total Warranty Months' },
  { key: 'stock', label: 'Stock Quantity' },
  { key: 'status', label: 'Status (published/draft)' },
];

const SAMPLE_ROWS = [
  {
    sku: 'AMR-DIN65-NEW',
    name: 'Amaron Flo DIN65 65Ah European Car Battery',
    brandName: 'Amaron',
    categorySlug: 'car-batteries',
    mrp: 9400,
    sellingPrice: 7850,
    exchangeDiscount: 1250,
    capacityAh: 65,
    voltage: 12,
    totalWarrantyMonths: 55,
    stock: 28,
    status: 'published',
  },
  {
    sku: 'LUM-RC25000-NEW',
    name: 'Luminous Red Charge RC25000 200Ah Tall Tubular',
    brandName: 'Luminous',
    categorySlug: 'inverter-batteries',
    mrp: 20500,
    sellingPrice: 16900,
    exchangeDiscount: 3600,
    capacityAh: 200,
    voltage: 12,
    totalWarrantyMonths: 48,
    stock: 19,
    status: 'published',
  },
];

export const AdminBulkImportPage: React.FC = () => {
  const products = useCatalogueStore((s) => s.products);
  const categories = useCatalogueStore((s) => s.categories);
  const brands = useCatalogueStore((s) => s.brands);
  const importHistory = useCatalogueStore((s) => s.importHistory);
  const bulkImportProducts = useCatalogueStore((s) => s.bulkImportProducts);

  const { currentUser, currentRole } = useAuth();
  const { hasAnyPermission } = usePermissions();
  const actorName = currentUser?.fullName || currentRole?.name || 'Admin';
  const actorRoleCode = currentRole?.code || 'admin';

  const canImport = hasAnyPermission(['products.import', 'products.bulk_import.import']);
  const canExport = hasAnyPermission(['products.export', 'products.bulk_import.export']);
  const canDownloadTemplates = hasAnyPermission([
    'products.bulk_import.download',
    'products.import',
    'products.bulk_import.import',
  ]);

  const [fileName, setFileName] = useState<string>('');
  const [fileType, setFileType] = useState<'CSV' | 'XLSX'>('XLSX');
  const [rawHeaders, setRawHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<RawRow[]>([]);
  const [columnMap, setColumnMap] = useState<Record<string, string>>({});
  const [importMode, setImportMode] = useState<'create_only' | 'update_by_sku' | 'skip_duplicates'>(
    'update_by_sku'
  );
  const [lastSummary, setLastSummary] = useState<{
    created: number;
    updated: number;
    skipped: number;
    failed: number;
  } | null>(null);

  const downloadSampleXlsx = () => {
    const ws = XLSX.utils.json_to_sheet(SAMPLE_ROWS);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'BatteryCatalogue');
    XLSX.writeFile(wb, 'Voltora-Bulk-Battery-Template.xlsx');
    toast.success('Downloaded sample XLSX template.');
  };

  const downloadSampleCsv = () => {
    const csv = Papa.unparse(SAMPLE_ROWS);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Voltora-Bulk-Battery-Template.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Downloaded sample CSV template.');
  };

  const exportFullCatalogue = (format: 'csv' | 'xlsx') => {
    const exportData = products.map((p) => ({
      sku: p.sku,
      name: p.name,
      brandName: p.brandName,
      categorySlug: p.categorySlug,
      subcategory: p.subcategory,
      mrp: p.mrp,
      sellingPrice: p.sellingPrice,
      exchangeDiscount: p.exchangeDiscount,
      priceWithExchange: p.priceWithExchange,
      capacityAh: p.capacityAh,
      voltage: p.voltage,
      totalWarrantyMonths: p.totalWarrantyMonths,
      stock: p.stock,
      warehouse: p.warehouse,
      status: p.status,
    }));

    if (format === 'xlsx') {
      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'FullCatalogue');
      XLSX.writeFile(wb, 'Voltora-Full-Catalogue.xlsx');
      toast.success(`Exported ${exportData.length} products as XLSX.`);
    } else {
      const csv = Papa.unparse(exportData);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Voltora-Full-Catalogue.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${exportData.length} products as CSV.`);
    }
  };

  const ingestParsedRows = (rows: RawRow[], name: string, type: 'CSV' | 'XLSX') => {
    if (!rows.length) {
      toast.error('No data rows detected in the uploaded file.');
      return;
    }
    const headers = Object.keys(rows[0]);
    const autoMap: Record<string, string> = {};
    TARGET_FIELDS.forEach((f) => {
      const match = headers.find(
        (h) => h.toLowerCase().replace(/[^a-z0-9]/g, '') === f.key.toLowerCase()
      );
      if (match) autoMap[f.key] = match;
    });

    setFileName(name);
    setFileType(type);
    setRawHeaders(headers);
    setRawRows(rows);
    setColumnMap(autoMap);
    setLastSummary(null);
    toast.success(`Parsed ${rows.length} rows from ${name}`);
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.csv')) {
      Papa.parse<RawRow>(file, {
        header: true,
        skipEmptyLines: true,
        complete: (res) => ingestParsedRows(res.data, file.name, 'CSV'),
        error: () => toast.error('Failed to parse CSV file.'),
      });
    } else if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = e.target?.result;
        if (!data) return;
        const wb = XLSX.read(data, { type: 'array' });
        const sheetName = wb.SheetNames[0];
        const json = XLSX.utils.sheet_to_json<RawRow>(wb.Sheets[sheetName]);
        ingestParsedRows(json, file.name, 'XLSX');
      };
      reader.readAsArrayBuffer(file);
    } else {
      toast.error('Please upload a .xlsx, .xls, or .csv file.');
    }
  };

  const validatedRows: ParsedValidationRow[] = useMemo(() => {
    const seenSkus = new Set<string>();
    const existingSkus = new Set(products.map((p) => p.sku.toLowerCase()));
    const validCatSlugs = new Set(categories.map((c) => c.slug));

    return rawRows.map((raw, idx) => {
      const getVal = (field: string) => {
        const mappedCol = columnMap[field] || field;
        return raw[mappedCol];
      };

      const errs: string[] = [];
      const sku = String(getVal('sku') || '').trim().toUpperCase();
      const name = String(getVal('name') || '').trim();
      const brandName = String(getVal('brandName') || '').trim();
      const catSlugRaw = String(getVal('categorySlug') || '').trim() as CategorySlug;
      const mrp = Number(getVal('mrp'));
      const sellingPrice = Number(getVal('sellingPrice'));
      const exchangeDiscount = Number(getVal('exchangeDiscount') || 0);
      const capacityAh = Number(getVal('capacityAh'));
      const voltage = Number(getVal('voltage') || 12);
      const totalWarrantyMonths = Number(getVal('totalWarrantyMonths') || 36);
      const stock = Number(getVal('stock') ?? 20);
      const statusRaw = String(getVal('status') || 'published').trim().toLowerCase() as ProductStatus;

      if (!sku) errs.push('Missing SKU');
      if (!name || name.length < 3) errs.push('Missing/short Product Name');
      if (!validCatSlugs.has(catSlugRaw)) errs.push(`Invalid categorySlug "${catSlugRaw}"`);
      if (!Number.isFinite(mrp) || mrp <= 0) errs.push('Invalid MRP');
      if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) errs.push('Invalid Selling Price');
      if (sellingPrice > mrp) errs.push('Selling Price exceeds MRP');
      if (!Number.isFinite(capacityAh) || capacityAh <= 0) errs.push('Invalid Capacity Ah');

      if (sku) {
        if (seenSkus.has(sku.toLowerCase())) {
          errs.push('Duplicate SKU within uploaded sheet');
        }
        seenSkus.add(sku.toLowerCase());
        if (importMode === 'create_only' && existingSkus.has(sku.toLowerCase())) {
          errs.push('SKU already exists (Create Only mode)');
        }
      }

      if (errs.length > 0) {
        return { rowIndex: idx + 2, raw, valid: false, errors: errs };
      }

      const matchedBrand =
        brands.find((b) => b.name.toLowerCase() === brandName.toLowerCase()) || brands[0];
      const matchedCat = categories.find((c) => c.slug === catSlugRaw) || categories[0];
      const finalStatus: ProductStatus =
        statusRaw === 'draft' || statusRaw === 'pending_review' || statusRaw === 'archived'
          ? statusRaw
          : 'published';

      const product: Product = {
        id: generateId('prod').toLowerCase(),
        name,
        slug: `${slugify(name)}-${sku.toLowerCase()}`,
        sku,
        barcode: `890${Math.floor(1000000000 + Math.random() * 8999999999)}`,
        brandId: matchedBrand.id,
        brandName: matchedBrand.name,
        categoryId: matchedCat.id,
        categorySlug: matchedCat.slug,
        categoryName: matchedCat.name,
        subcategory: matchedCat.subcategories[0] || 'Standard',
        productType: 'Battery Unit',
        modelNumber: sku,
        manufacturer: `${matchedBrand.name} Energy Systems`,
        countryOfOrigin: 'India',
        shortDescription: `${matchedBrand.name} ${capacityAh}Ah ${voltage}V ${matchedCat.shortName} battery with ${totalWarrantyMonths} months warranty.`,
        fullDescription: `Bulk imported ${matchedBrand.name} ${name} rated at ${capacityAh}Ah ${voltage}V with ${totalWarrantyMonths} months warranty coverage and pan-India hub fulfillment.`,
        mrp,
        sellingPrice,
        costPrice: Math.round(sellingPrice * 0.78),
        exchangeDiscount,
        priceWithExchange: Math.max(500, sellingPrice - exchangeDiscount),
        priceWithoutExchange: sellingPrice,
        gstPercentage: 28,
        hsnCode: '85071000',
        installationCharge: 0,
        deliveryCharge: 0,
        capacityAh,
        voltage,
        batteryTechnology:
          matchedCat.slug === 'inverter-batteries' || matchedCat.slug === 'solar-batteries'
            ? 'Tall Tubular'
            : matchedCat.slug === 'ev-batteries'
              ? 'LiFePO4'
              : 'AGM VRLA',
        batteryType: matchedCat.name,
        terminalPosition: 'Left Positive',
        polarity: 'Standard',
        dimensions: { length: 260, width: 173, height: 225 },
        weightKg: Number((capacityAh * 0.28).toFixed(1)),
        maintenanceType: 'Zero / Low Maintenance',
        applicationType: matchedCat.shortName,
        totalWarrantyMonths,
        freeReplacementMonths: Math.round(totalWarrantyMonths / 2),
        proRataMonths: Math.round(totalWarrantyMonths / 2),
        warrantyProvider: `${matchedBrand.name} + Bombay Batteries Digital Warranty`,
        warrantyTerms: 'Standard manufacturer free replacement and pro-rata terms apply.',
        stock,
        minStock: 8,
        warehouse: MOCK_WAREHOUSES[0].name,
        stockStatus: stock <= 0 ? 'out_of_stock' : stock <= 8 ? 'low_stock' : 'in_stock',
        locationStock: {
          Ahmedabad: Math.ceil(stock * 0.25),
          Mumbai: Math.ceil(stock * 0.3),
          Delhi: Math.ceil(stock * 0.25),
          Bengaluru: Math.max(0, stock - Math.ceil(stock * 0.8)),
        },
        compatibleVehicles: [],
        featuredImage: '',
        galleryImages: [],
        imageAlt: `${matchedBrand.name} ${name}`,
        metaTitle: `${name} | Bombay Batteries`,
        metaDescription: `Buy ${name} online with doorstep installation and old battery exchange.`,
        seoKeywords: `${matchedBrand.name}, ${matchedCat.name}, ${capacityAh}Ah`,
        canonicalUrl: `/product/${slugify(name)}-${sku.toLowerCase()}`,
        ogTitle: name,
        ogDescription: `Genuine ${matchedBrand.name} ${capacityAh}Ah battery.`,
        status: finalStatus,
        isFeatured: false,
        isBestSeller: false,
        isNewArrival: true,
        exchangeAvailable: exchangeDiscount > 0,
        installationAvailable: true,
        rating: 4.7,
        reviewCount: 0,
        salesCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      return { rowIndex: idx + 2, raw, valid: true, errors: [], product };
    });
  }, [rawRows, columnMap, products, categories, brands, importMode]);

  const validCount = validatedRows.filter((r) => r.valid).length;
  const invalidCount = validatedRows.filter((r) => !r.valid).length;

  const downloadErrorReport = () => {
    const failed = validatedRows.filter((r) => !r.valid);
    if (!failed.length) return;
    const csv = Papa.unparse(
      failed.map((f) => ({
        Row: f.rowIndex,
        Errors: f.errors.join('; '),
        ...f.raw,
      }))
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Import-Error-Report-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRunImport = () => {
    const validProducts = validatedRows
      .filter((r): r is ParsedValidationRow & { product: Product } => r.valid && Boolean(r.product))
      .map((r) => r.product);

    if (!validProducts.length) {
      toast.error('No valid rows available to import.');
      return;
    }

    const res = bulkImportProducts(validProducts, importMode, {
      fileName: fileName || 'manual-upload',
      fileType,
      failedCount: invalidCount,
      importedBy: actorName,
      actorRole: actorRoleCode,
    });

    setLastSummary({ ...res, failed: invalidCount });
    toast.success(
      `Import completed: ${res.created} created, ${res.updated} updated, ${res.skipped} skipped.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Bulk Excel (.xlsx) & CSV Catalogue Import / Export
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Client-side spreadsheet parsing, column mapping, SKU validation, and instant storefront sync.
          </p>
        </div>
        {canExport && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => exportFullCatalogue('csv')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-4 h-4" /> Export Full CSV
            </button>
            <button
              type="button"
              onClick={() => exportFullCatalogue('xlsx')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-dark text-white text-xs font-semibold hover:bg-slate-800"
            >
              <FileSpreadsheet className="w-4 h-4 text-brand-lime" /> Export Full XLSX
            </button>
          </div>
        )}
      </div>

      {/* Step 1: Templates & Upload */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">1. Sample Templates & Mode</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Use pre-formatted templates with valid category slugs (
            <span className="font-mono">car-batteries</span>,{' '}
            <span className="font-mono">inverter-batteries</span>,{' '}
            <span className="font-mono">solar-batteries</span>, etc.) and pricing columns.
          </p>
          {canDownloadTemplates ? (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={downloadSampleXlsx}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                Download Sample Excel (.xlsx)
              </button>
              <button
                type="button"
                onClick={downloadSampleCsv}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Download className="w-4 h-4 text-brand-600" />
                Download Sample CSV (.csv)
              </button>
            </div>
          ) : (
            <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
              Template downloads are restricted for your role.
            </div>
          )}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Duplicate / SKU Collision Mode
            </label>
            <select
              value={importMode}
              onChange={(e) => setImportMode(e.target.value as typeof importMode)}
              disabled={!canImport}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
            >
              <option value="update_by_sku">Update Existing by SKU + Create New</option>
              <option value="create_only">Create New Only (Error on Existing SKU)</option>
              <option value="skip_duplicates">Skip Existing SKUs</option>
            </select>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <h2 className="text-sm font-bold text-slate-900">2. Upload Excel (.xlsx) or CSV File</h2>
          {canImport ? (
            <>
              <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-8 bg-slate-50 hover:bg-slate-100/80 cursor-pointer text-center">
                <Upload className="w-8 h-8 text-brand-600 mb-2" />
                <div className="text-sm font-bold text-slate-900">
                  {fileName
                    ? `Loaded: ${fileName} (${rawRows.length} rows)`
                    : 'Choose .xlsx or .csv file to parse'}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Parsed completely inside your browser using SheetJS & PapaParse.
                </div>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                  className="hidden"
                />
              </label>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-500">
                  Tip: Try downloading the sample XLSX above and re-uploading it to test live validation.
                </span>
                <button
                  type="button"
                  onClick={() => ingestParsedRows(SAMPLE_ROWS, 'Voltora-Demo-Batch.xlsx', 'XLSX')}
                  className="text-brand-600 font-semibold hover:underline"
                >
                  Load Sample Batch into Preview
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center border border-slate-200 rounded-xl p-8 bg-slate-50 text-center text-xs text-slate-600">
              Your assigned role has read-only access to Bulk Import history and exports. Batch upload and execution require the <span className="font-mono font-semibold text-slate-800">products.bulk_import.import</span> permission.
            </div>
          )}
        </div>
      </div>

      {/* Column Mapper + Validation Preview */}
      {rawRows.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                3. Column Mapping & Validation Preview
              </h2>
              <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                <span className="text-emerald-700 font-semibold">{validCount} valid rows</span> ·{' '}
                <span className="text-red-600 font-semibold">{invalidCount} invalid rows</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {invalidCount > 0 && (
                <button
                  type="button"
                  onClick={downloadErrorReport}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-300 bg-red-50 text-xs font-semibold text-red-700"
                >
                  <AlertTriangle className="w-4 h-4" /> Download Error Report CSV
                </button>
              )}
              {canImport && (
                <button
                  type="button"
                  onClick={handleRunImport}
                  disabled={validCount === 0}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-brand-dark text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-40"
                >
                  <CheckCircle2 className="w-4 h-4 text-brand-lime" />
                  Import {validCount} Valid Product(s)
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {TARGET_FIELDS.map((field) => (
              <div key={field.key}>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {field.label}
                </label>
                <select
                  value={columnMap[field.key] || ''}
                  onChange={(e) =>
                    setColumnMap((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                >
                  <option value="">-- Unmapped --</option>
                  {rawHeaders.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {lastSummary && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-3">
              <div>
                <strong>Import Executed Successfully:</strong> {lastSummary.created} created ·{' '}
                {lastSummary.updated} updated · {lastSummary.skipped} skipped ·{' '}
                {lastSummary.failed} failed validation.
              </div>
            </div>
          )}

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-4 py-2.5">Row</th>
                  <th className="px-4 py-2.5">Validation</th>
                  <th className="px-4 py-2.5">SKU</th>
                  <th className="px-4 py-2.5">Product Name</th>
                  <th className="px-4 py-2.5">Category</th>
                  <th className="px-4 py-2.5">Price / MRP</th>
                  <th className="px-4 py-2.5">Specs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {validatedRows.slice(0, 25).map((row) => (
                  <tr key={row.rowIndex} className={row.valid ? '' : 'bg-red-50/50'}>
                    <td data-label="Row" className="px-4 py-2.5 font-mono">{row.rowIndex}</td>
                    <td data-label="Validation" className="px-4 py-2.5">
                      {row.valid ? (
                        <span className="text-emerald-700 font-semibold">Valid</span>
                      ) : (
                        <span className="text-red-600 font-semibold">{row.errors.join(', ')}</span>
                      )}
                    </td>
                    <td data-label="SKU" className="px-4 py-2.5 font-mono">
                      {row.product?.sku || String(row.raw[columnMap.sku || 'sku'] || '-')}
                    </td>
                    <td data-label="Product Name" className="px-4 py-2.5 font-medium">
                      {row.product?.name || String(row.raw[columnMap.name || 'name'] || '-')}
                    </td>
                    <td data-label="Category" className="px-4 py-2.5">{row.product?.categorySlug || '-'}</td>
                    <td data-label="Price / MRP" className="px-4 py-2.5">
                      {row.product
                        ? `${formatINR(row.product.sellingPrice)} / ${formatINR(row.product.mrp)}`
                        : '-'}
                    </td>
                    <td data-label="Specs" className="px-4 py-2.5">
                      {row.product ? `${row.product.capacityAh}Ah · ${row.product.voltage}V` : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Import History */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Import Batch History</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-2.5">File Name</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5">Mode</th>
                <th className="px-4 py-2.5">Success / Total</th>
                <th className="px-4 py-2.5">Failed</th>
                <th className="px-4 py-2.5">Imported By</th>
                <th className="px-4 py-2.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {importHistory.map((h) => (
                <tr key={h.id}>
                  <td data-label="File Name" className="px-4 py-2.5 font-semibold text-slate-900">{h.fileName}</td>
                  <td data-label="Type" className="px-4 py-2.5 font-mono">{h.fileType}</td>
                  <td data-label="Mode" className="px-4 py-2.5">{h.mode.replace(/_/g, ' ')}</td>
                  <td data-label="Success / Total" className="px-4 py-2.5 text-emerald-700 font-semibold">
                    {h.successCount} / {h.totalRows}
                  </td>
                  <td data-label="Failed" className="px-4 py-2.5 text-red-600">{h.failedCount}</td>
                  <td data-label="Imported By" className="px-4 py-2.5">{h.importedBy}</td>
                  <td data-label="Date" className="px-4 py-2.5 text-slate-500">{formatDate(h.timestamp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
