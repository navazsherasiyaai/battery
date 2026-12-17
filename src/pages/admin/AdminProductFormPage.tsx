import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Eye,
  FileText,
  ImagePlus,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { productFormSchema, ProductFormValues } from '@/src/schemas';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useAuth, usePermissions } from '@/src/rbac/hooks';
import { MOCK_WAREHOUSES } from '@/src/data/categoriesAndBrands';
import {
  CategorySlug,
  FuelType,
  ProductStatus,
  VehicleCompatibilityEntry,
  VehicleType,
} from '@/src/types';
import { calculateDiscountPct, formatINR, slugify } from '@/src/utils/formatters';
import { BatteryArtwork } from '@/src/components/common/BatteryArtwork';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';

export const AdminProductFormPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();

  const products = useCatalogueStore((s) => s.products);
  const categories = useCatalogueStore((s) => s.categories);
  const brands = useCatalogueStore((s) => s.brands);
  const vehicleManufacturers = useCatalogueStore((s) => s.vehicleManufacturers);
  const vehicleModels = useCatalogueStore((s) => s.vehicleModels);
  const addProduct = useCatalogueStore((s) => s.addProduct);
  const updateProduct = useCatalogueStore((s) => s.updateProduct);
  const duplicateProduct = useCatalogueStore((s) => s.duplicateProduct);
  const setProductStatus = useCatalogueStore((s) => s.setProductStatus);

  const { currentUser, currentRole } = useAuth();
  const { hasAnyPermission } = usePermissions();
  const actorName = currentUser?.fullName || currentRole?.name || 'Admin';
  const actorRoleCode = currentRole?.code || 'admin';

  const existing = id ? products.find((p) => p.id === id) : undefined;
  const isEdit = Boolean(existing);
  const [options, setOptions] = useState(existing?.options ?? []);

  const canSave = isEdit
    ? hasAnyPermission(['products.edit', 'products.editor.edit'])
    : hasAnyPermission(['products.create', 'products.editor.create']);
  const canPublish = hasAnyPermission(['products.publish', 'products.editor.publish']);
  const canDuplicate = hasAnyPermission(['products.duplicate', 'products.list.duplicate']);
  const canArchive = hasAnyPermission(['products.edit', 'products.editor.edit']);
  const canEditCompat = hasAnyPermission([
    'vehicles.create',
    'vehicles.fitment_mapping.create',
    'products.edit',
    'products.editor.edit',
    'products.create',
    'products.editor.create',
  ]);

  const [compatList, setCompatList] = useState<VehicleCompatibilityEntry[]>(
    existing?.compatibleVehicles || []
  );
  const [newCompat, setNewCompat] = useState<VehicleCompatibilityEntry>({
    vehicleType: 'Car',
    manufacturer: vehicleManufacturers[0]?.name || 'Maruti Suzuki',
    model: 'Swift',
    yearFrom: 2018,
    yearTo: 2026,
    fuelType: 'Petrol',
    variant: 'All Variants',
  });

  const [locationStock, setLocationStock] = useState<Record<string, number>>(
    existing?.locationStock || {
      Ahmedabad: 15,
      Mumbai: 18,
      Delhi: 14,
      Bengaluru: 12,
    }
  );

  const [mediaPreviews, setMediaPreviews] = useState<string[]>(
    existing?.galleryImages?.filter(url => !url.startsWith('svg://')) ?? []
  );
  const [imageAlt, setImageAlt] = useState(existing?.imageAlt || '');
  const [videoUrl, setVideoUrl] = useState(existing?.videoUrl || '');
  const [specPdfName, setSpecPdfName] = useState(existing?.specPdfName || 'Product-Datasheet.pdf');
  const [warrantyDocName, setWarrantyDocName] = useState(
    existing?.warrantyDocName || 'Warranty-Card-Terms.pdf'
  );
  const [previewOpen, setPreviewOpen] = useState(false);
  const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false);

  const defaultBrand = brands[0];
  const defaultCategory = categories[0];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductFormValues>({
    // Zod v4 + @hookform/resolvers type bridge
    resolver: zodResolver(productFormSchema) as any,
    defaultValues: existing
      ? {
          name: existing.name,
          slug: existing.slug,
          sku: existing.sku,
          barcode: existing.barcode,
          brandId: existing.brandId,
          categorySlug: existing.categorySlug,
          subcategory: existing.subcategory,
          productType: existing.productType,
          modelNumber: existing.modelNumber,
          manufacturer: existing.manufacturer,
          countryOfOrigin: existing.countryOfOrigin,
          shortDescription: existing.shortDescription,
          fullDescription: existing.fullDescription,
          mrp: existing.mrp,
          sellingPrice: existing.sellingPrice,
          costPrice: existing.costPrice,
          exchangeDiscount: existing.exchangeDiscount,
          gstPercentage: existing.gstPercentage,
          hsnCode: existing.hsnCode,
          installationCharge: existing.installationCharge,
          deliveryCharge: existing.deliveryCharge,
          capacityAh: existing.capacityAh,
          voltage: existing.voltage,
          batteryTechnology: existing.batteryTechnology,
          batteryType: existing.batteryType,
          cca: existing.cca,
          reserveCapacity: existing.reserveCapacity,
          terminalPosition: existing.terminalPosition,
          polarity: existing.polarity,
          length: existing.dimensions.length,
          width: existing.dimensions.width,
          height: existing.dimensions.height,
          weightKg: existing.weightKg,
          maintenanceType: existing.maintenanceType,
          applicationType: existing.applicationType,
          backupHoursEstimate: existing.backupHoursEstimate || '',
          totalWarrantyMonths: existing.totalWarrantyMonths,
          freeReplacementMonths: existing.freeReplacementMonths,
          proRataMonths: existing.proRataMonths,
          warrantyProvider: existing.warrantyProvider,
          warrantyTerms: existing.warrantyTerms,
          stock: existing.stock,
          minStock: existing.minStock,
          warehouse: existing.warehouse,
          metaTitle: existing.metaTitle,
          metaDescription: existing.metaDescription,
          seoKeywords: existing.seoKeywords,
          canonicalUrl: existing.canonicalUrl,
          ogTitle: existing.ogTitle,
          ogDescription: existing.ogDescription,
          status: existing.status,
          isFeatured: existing.isFeatured,
          isBestSeller: existing.isBestSeller,
          isNewArrival: existing.isNewArrival,
          exchangeAvailable: existing.exchangeAvailable,
          installationAvailable: existing.installationAvailable,
        }
      : {
          name: '',
          slug: '',
          sku: `VLT-${Math.floor(1000 + Math.random() * 9000)}`,
          barcode: '8906000000001',
          brandId: defaultBrand?.id || 'brand-amaron',
          categorySlug: defaultCategory?.slug || 'car-batteries',
          subcategory: defaultCategory?.subcategories[0] || 'Hatchback & Sedan',
          productType: 'Starter Battery',
          modelNumber: 'DIN45-PRO',
          manufacturer: `${defaultBrand?.name || 'Amaron'} Energy Systems`,
          countryOfOrigin: 'India',
          shortDescription: '',
          fullDescription: '',
          mrp: 6800,
          sellingPrice: 5490,
          costPrice: 4350,
          exchangeDiscount: 950,
          gstPercentage: 28,
          hsnCode: '85071000',
          installationCharge: 0,
          deliveryCharge: 0,
          capacityAh: 45,
          voltage: 12,
          batteryTechnology: 'Silver Alloy SMF',
          batteryType: 'Zero Maintenance Automotive',
          cca: 380,
          reserveCapacity: 78,
          terminalPosition: 'Left Positive',
          polarity: 'DIN / Standard',
          length: 238,
          width: 129,
          height: 227,
          weightKg: 12.6,
          maintenanceType: 'Zero Maintenance Sealed',
          applicationType: 'Automotive Start & Stop',
          backupHoursEstimate: '',
          totalWarrantyMonths: 48,
          freeReplacementMonths: 24,
          proRataMonths: 24,
          warrantyProvider: 'Manufacturer + Bombay Batteries Digital Warranty',
          warrantyTerms: 'Free replacement for manufacturing defects within initial slab, followed by pro-rata credit.',
          stock: 35,
          minStock: 8,
          warehouse: MOCK_WAREHOUSES[0].name,
          metaTitle: '',
          metaDescription: '',
          seoKeywords: '',
          canonicalUrl: '',
          ogTitle: '',
          ogDescription: '',
          status: 'draft',
          isFeatured: false,
          isBestSeller: false,
          isNewArrival: true,
          exchangeAvailable: true,
          installationAvailable: true,
        },
  });

  const watchedName = watch('name');
  const watchedMrp = Number(watch('mrp') || 0);
  const watchedSelling = Number(watch('sellingPrice') || 0);
  const watchedCost = Number(watch('costPrice') || 0);
  const watchedExchange = Number(watch('exchangeDiscount') || 0);
  const watchedCategorySlug = watch('categorySlug') as CategorySlug;
  const watchedBrandId = watch('brandId');
  const watchedAh = Number(watch('capacityAh') || 0);
  const watchedVoltage = Number(watch('voltage') || 12);
  const watchedModel = watch('modelNumber');

  const selectedBrand = brands.find((b) => b.id === watchedBrandId) || brands[0];
  const selectedCategory =
    categories.find((c) => c.slug === watchedCategorySlug) || categories[0];

  const priceWithExchange = Math.max(500, watchedSelling - watchedExchange);
  const marginPct =
    watchedSelling > 0 ? Math.round(((watchedSelling - watchedCost) / watchedSelling) * 100) : 0;
  const discountPct = calculateDiscountPct(watchedMrp, watchedSelling);

  useEffect(() => {
    if (!isEdit && watchedName) {
      setValue('slug', slugify(watchedName));
    }
  }, [watchedName, isEdit, setValue]);

  const handleImageFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setMediaPreviews((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
    toast.success('Added local browser preview image(s).');
  };

  const moveMedia = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= mediaPreviews.length) return;
    const next = [...mediaPreviews];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    setMediaPreviews(next);
  };

  const handleAddCompat = () => {
    if (!newCompat.manufacturer || !newCompat.model) {
      toast.error('Select manufacturer and model.');
      return;
    }
    setCompatList((prev) => [...prev, { ...newCompat }]);
    toast.success(`Mapped ${newCompat.manufacturer} ${newCompat.model}`);
  };

  const onSubmitWithStatus = (overrideStatus?: ProductStatus) =>
    handleSubmit(
      (data) => {
        const finalStatus = overrideStatus ?? data.status;
        if (options.some(o => !o.label.trim() || o.price <= data.exchangeDiscount || o.price > data.mrp) ||
            new Set(options.map(o => o.label.trim().toLowerCase())).size !== options.length) {
          toast.error('Give each variant a unique name and a price above the exchange discount and within MRP.');
          return;
        }
        const brandObj = brands.find((b) => b.id === data.brandId) || brands[0];
        const catObj = categories.find((c) => c.slug === data.categorySlug) || categories[0];

        const payload = {
          name: data.name,
          options: options.map(o => ({ ...o, label: o.label.trim() })),
          slug: data.slug || slugify(data.name),
          sku: data.sku.toUpperCase(),
          barcode: data.barcode || '',
          brandId: brandObj.id,
          brandName: brandObj.name,
          categoryId: catObj.id,
          categorySlug: catObj.slug,
          categoryName: catObj.name,
          subcategory: data.subcategory,
          productType: data.productType,
          modelNumber: data.modelNumber,
          manufacturer: data.manufacturer,
          countryOfOrigin: data.countryOfOrigin,
          shortDescription: data.shortDescription,
          fullDescription: data.fullDescription,
          mrp: data.mrp,
          sellingPrice: data.sellingPrice,
          costPrice: data.costPrice,
          exchangeDiscount: data.exchangeDiscount,
          priceWithoutExchange: data.sellingPrice,
          priceWithExchange: Math.max(500, data.sellingPrice - data.exchangeDiscount),
          gstPercentage: data.gstPercentage,
          hsnCode: data.hsnCode,
          installationCharge: data.installationCharge,
          deliveryCharge: data.deliveryCharge,
          capacityAh: data.capacityAh,
          voltage: data.voltage,
          batteryTechnology: data.batteryTechnology,
          batteryType: data.batteryType,
          cca: data.cca,
          reserveCapacity: data.reserveCapacity,
          terminalPosition: data.terminalPosition,
          polarity: data.polarity,
          dimensions: {
            length: data.length,
            width: data.width,
            height: data.height,
          },
          weightKg: data.weightKg,
          maintenanceType: data.maintenanceType,
          applicationType: data.applicationType,
          backupHoursEstimate: data.backupHoursEstimate,
          totalWarrantyMonths: data.totalWarrantyMonths,
          freeReplacementMonths: data.freeReplacementMonths,
          proRataMonths: data.proRataMonths,
          warrantyProvider: data.warrantyProvider,
          warrantyTerms: data.warrantyTerms,
          stock: data.stock,
          minStock: data.minStock,
          warehouse: data.warehouse,
          stockStatus: (data.stock <= 0
            ? 'out_of_stock'
            : data.stock <= data.minStock
              ? 'low_stock'
              : 'in_stock') as 'in_stock' | 'low_stock' | 'out_of_stock',
          locationStock,
          compatibleVehicles: compatList,
          featuredImage: mediaPreviews[0] || '',
          galleryImages: mediaPreviews,
          imageAlt: imageAlt || `${brandObj.name} ${data.name}`,
          videoUrl,
          specPdfName,
          warrantyDocName,
          metaTitle: data.metaTitle || `${data.name} | Bombay Batteries`,
          metaDescription: data.metaDescription || data.shortDescription,
          seoKeywords: data.seoKeywords || `${brandObj.name}, ${catObj.name}, ${data.capacityAh}Ah`,
          canonicalUrl: data.canonicalUrl || `/product/${data.slug || slugify(data.name)}`,
          ogTitle: data.ogTitle || data.name,
          ogDescription: data.ogDescription || data.shortDescription,
          status: finalStatus,
          isFeatured: data.isFeatured,
          isBestSeller: data.isBestSeller,
          isNewArrival: data.isNewArrival,
          exchangeAvailable: data.exchangeAvailable,
          installationAvailable: data.installationAvailable,
          rating: existing?.rating || 4.7,
          reviewCount: existing?.reviewCount || 0,
          salesCount: existing?.salesCount || 0,
        };

        if (isEdit && existing) {
          updateProduct(existing.id, payload, actorName, actorRoleCode);
          toast.success(
            finalStatus === 'published'
              ? `Updated & published ${payload.sku} to storefront!`
              : `Updated ${payload.sku} (${finalStatus}).`
          );
          navigate('/admin/products');
        } else {
          const created = addProduct(payload, actorName, actorRoleCode);
          toast.success(
            finalStatus === 'published'
              ? `Published ${created.sku} — now live on storefront!`
              : `Saved ${created.sku} as ${finalStatus}.`
          );
          navigate('/admin/products');
        }
      },
      () => {
        toast.error('Please fix the highlighted validation errors before saving.');
      }
    );

  const filteredModelsForMaker = vehicleModels.filter(
    (m) =>
      m.manufacturerName === newCompat.manufacturer &&
      (newCompat.vehicleType ? m.vehicleType === newCompat.vehicleType : true)
  );

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/products"
            className="p-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {isEdit ? `Edit Product — ${existing?.sku}` : 'Add New Battery SKU'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Complete battery catalogue entry, pricing, compatibility, local media preview, and SEO controls.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Eye className="w-4 h-4" /> Preview Card
          </button>
          {isEdit && existing && (
            <>
              {canDuplicate && (
                <button
                  type="button"
                  onClick={() => {
                    const copy = duplicateProduct(existing.id, actorName, actorRoleCode);
                    if (copy) {
                      toast.success(`Duplicated as ${copy.sku}`);
                      navigate(`/admin/products/edit/${copy.id}`);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Copy className="w-4 h-4" /> Duplicate
                </button>
              )}
              {canArchive && (
                <button
                  type="button"
                  onClick={() => setArchiveConfirmOpen(true)}
                  className="px-3.5 py-2 rounded-lg border border-amber-300 bg-amber-50 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                >
                  Archive
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <form className="space-y-6">
        {/* 1. Basic Information */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            1. Basic Product Identity
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Product Name *
              </label>
              <input
                {...register('name')}
                placeholder="e.g. Amaron Flo DIN50 50Ah Car Battery"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">URL Slug *</label>
              <input
                {...register('slug')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
              {errors.slug && <p className="text-xs text-red-600 mt-1">{errors.slug.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SKU *</label>
              <input
                {...register('sku')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono uppercase"
              />
              {errors.sku && <p className="text-xs text-red-600 mt-1">{errors.sku.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Barcode / EAN</label>
              <input
                {...register('barcode')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Brand *</label>
              <select
                {...register('brandId')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
              <select
                {...register('categorySlug')}
                onChange={(e) => {
                  const slug = e.target.value as CategorySlug;
                  setValue('categorySlug', slug);
                  const cat = categories.find((c) => c.slug === slug);
                  if (cat && cat.subcategories[0]) {
                    setValue('subcategory', cat.subcategories[0]);
                  }
                }}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subcategory *</label>
              <select
                {...register('subcategory')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {(selectedCategory?.subcategories || ['Standard']).map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Product Type *</label>
              <input
                {...register('productType')}
                placeholder="Starter / Deep Cycle / LFP"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Model Number *</label>
              <input
                {...register('modelNumber')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Manufacturer *</label>
              <input
                {...register('manufacturer')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Country of Origin *
              </label>
              <input
                {...register('countryOfOrigin')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Short Description *
              </label>
              <textarea
                rows={3}
                {...register('shortDescription')}
                placeholder="Concise buyer summary shown on product hero and cards..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {errors.shortDescription && (
                <p className="text-xs text-red-600 mt-1">{errors.shortDescription.message}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Engineering Description *
              </label>
              <textarea
                rows={3}
                {...register('fullDescription')}
                placeholder="Detailed grid alloy, cranking performance, and cycle durability notes..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {errors.fullDescription && (
                <p className="text-xs text-red-600 mt-1">{errors.fullDescription.message}</p>
              )}
            </div>
          </div>
        </section>

        {/* 2. Pricing & Exchange Matrix */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">2. Pricing, GST & Old Battery Exchange</h2>
            <div className="text-xs text-slate-600 tabular-nums font-medium">
              With Exchange: <strong className="text-emerald-700">{formatINR(priceWithExchange)}</strong> ·
              Discount: <strong>{discountPct}%</strong> · Est. Margin:{' '}
              <strong>{marginPct}%</strong>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 text-xs space-y-3">
            <div className="flex justify-between gap-3 items-center">
              <strong>Product variants · shared stock</strong>
              <button type="button" className="font-bold text-brand-700" onClick={() => setOptions([...options, {label:'', price:watchedSelling}])}>+ Add variant</button>
            </div>
            <p className="text-slate-500">The base model stays available at its selling price. Enter the full price for each additional configuration.</p>
            {options.map((option, i) => <div className="flex flex-wrap gap-2" key={i}>
              <input aria-label="Variant name" placeholder="e.g. Extended warranty" value={option.label} onChange={e => setOptions(options.map((o,j)=>i===j?{...o,label:e.target.value}:o))} className="flex-1 border rounded-lg p-2"/>
              <input aria-label="Variant price" type="number" min="1" value={option.price} onChange={e => setOptions(options.map((o,j)=>i===j?{...o,price:Number(e.target.value)}:o))} className="w-28 border rounded-lg p-2"/>
              <button type="button" className="text-red-600" onClick={()=>setOptions(options.filter((_,j)=>j!==i))}>Remove</button>
            </div>)}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">MRP (₹) *</label>
              <input
                type="number"
                {...register('mrp')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
              {errors.mrp && <p className="text-xs text-red-600 mt-1">{errors.mrp.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Selling Price (Incl. GST) *
              </label>
              <input
                type="number"
                {...register('sellingPrice')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
              {errors.sellingPrice && (
                <p className="text-xs text-red-600 mt-1">{errors.sellingPrice.message}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Cost Price (₹)</label>
              <input
                type="number"
                {...register('costPrice')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Exchange Discount (₹)
              </label>
              <input
                type="number"
                {...register('exchangeDiscount')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">GST %</label>
              <input
                type="number"
                {...register('gstPercentage')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">HSN Code *</label>
              <input
                {...register('hsnCode')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Installation Charge (₹)
              </label>
              <input
                type="number"
                {...register('installationCharge')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Delivery Charge Override (₹)
              </label>
              <input
                type="number"
                {...register('deliveryCharge')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
          </div>
        </section>

        {/* 3. Technical Specifications */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            3. Technical Specifications
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Capacity (Ah) *</label>
              <input
                type="number"
                step="0.5"
                {...register('capacityAh')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Voltage (V) *</label>
              <input
                type="number"
                {...register('voltage')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Technology *</label>
              <input
                {...register('batteryTechnology')}
                placeholder="Tall Tubular / AGM / LiFePO4"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Battery Type *</label>
              <input
                {...register('batteryType')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">CCA (Amps)</label>
              <input
                type="number"
                {...register('cca')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Reserve Capacity (Min)
              </label>
              <input
                type="number"
                {...register('reserveCapacity')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Terminal Layout *
              </label>
              <input
                {...register('terminalPosition')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Polarity *</label>
              <input
                {...register('polarity')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Length (mm) *</label>
              <input
                type="number"
                {...register('length')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Width (mm) *</label>
              <input
                type="number"
                {...register('width')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Height (mm) *</label>
              <input
                type="number"
                {...register('height')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Weight (kg) *</label>
              <input
                type="number"
                step="0.1"
                {...register('weightKg')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Maintenance Type *
              </label>
              <input
                {...register('maintenanceType')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Application Type *
              </label>
              <input
                {...register('applicationType')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Backup Hours Estimate (for Inverter / Solar / UPS)
              </label>
              <input
                {...register('backupHoursEstimate')}
                placeholder="e.g. 3.5 – 4.5 Hours at 400W load"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        </section>

        {/* 4. Warranty & Inventory */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              4. Warranty Coverage
            </h2>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Total (Months)
                </label>
                <input
                  type="number"
                  {...register('totalWarrantyMonths')}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Free Replacement
                </label>
                <input
                  type="number"
                  {...register('freeReplacementMonths')}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pro-Rata Months
                </label>
                <input
                  type="number"
                  {...register('proRataMonths')}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Warranty Provider *
              </label>
              <input
                {...register('warrantyProvider')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Warranty Terms *
              </label>
              <textarea
                rows={2}
                {...register('warrantyTerms')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              5. Inventory & Hub Stock
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Total Stock Units *
                </label>
                <input
                  type="number"
                  {...register('stock')}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Low Stock Alert Threshold *
                </label>
                <input
                  type="number"
                  {...register('minStock')}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Primary Warehouse Hub *
              </label>
              <select
                {...register('warehouse')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {MOCK_WAREHOUSES.map((w) => (
                  <option key={w.id} value={w.name}>
                    {w.name} ({w.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2">
                City Hub Allocation (Units)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {Object.entries(locationStock).map(([hubCity, qty]) => (
                  <div key={hubCity}>
                    <label className="block text-[11px] text-slate-500">{hubCity}</label>
                    <input
                      type="number"
                      value={qty}
                      onChange={(e) =>
                        setLocationStock((prev) => ({
                          ...prev,
                          [hubCity]: Math.max(0, Number(e.target.value)),
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* 6. Vehicle Compatibility Mapping */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            6. Vehicle Compatibility Mapping ({compatList.length} mapped)
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-7 gap-2.5 items-end bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Type</label>
              <select
                value={newCompat.vehicleType}
                onChange={(e) =>
                  setNewCompat((p) => ({ ...p, vehicleType: e.target.value as VehicleType }))
                }
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="Car">Car</option>
                <option value="Bike">Bike</option>
                <option value="Commercial">Commercial</option>
                <option value="EV">EV</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Maker</label>
              <select
                value={newCompat.manufacturer}
                onChange={(e) => {
                  const mk = e.target.value;
                  const firstMod = vehicleModels.find((m) => m.manufacturerName === mk);
                  setNewCompat((p) => ({
                    ...p,
                    manufacturer: mk,
                    model: firstMod?.name || 'Custom Model',
                  }));
                }}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {vehicleManufacturers.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Model</label>
              {filteredModelsForMaker.length > 0 ? (
                <select
                  value={newCompat.model}
                  onChange={(e) => setNewCompat((p) => ({ ...p, model: e.target.value }))}
                  className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {filteredModelsForMaker.map((mod) => (
                    <option key={mod.id} value={mod.name}>
                      {mod.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={newCompat.model}
                  onChange={(e) => setNewCompat((p) => ({ ...p, model: e.target.value }))}
                  placeholder="Model"
                  className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
              )}
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Fuel</label>
              <select
                value={newCompat.fuelType}
                onChange={(e) =>
                  setNewCompat((p) => ({ ...p, fuelType: e.target.value as FuelType }))
                }
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {['Petrol', 'Diesel', 'CNG', 'Hybrid', 'Electric'].map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Years</label>
              <div className="flex gap-1">
                <input
                  type="number"
                  value={newCompat.yearFrom}
                  onChange={(e) => setNewCompat((p) => ({ ...p, yearFrom: Number(e.target.value) }))}
                  className="w-full px-2 py-2 text-xs border border-slate-300 rounded-lg bg-white tabular-nums"
                />
                <input
                  type="number"
                  value={newCompat.yearTo}
                  onChange={(e) => setNewCompat((p) => ({ ...p, yearTo: Number(e.target.value) }))}
                  className="w-full px-2 py-2 text-xs border border-slate-300 rounded-lg bg-white tabular-nums"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Variant</label>
              <input
                value={newCompat.variant}
                onChange={(e) => setNewCompat((p) => ({ ...p, variant: e.target.value }))}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <button
              type="button"
              disabled={!canEditCompat}
              onClick={handleAddCompat}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 disabled:opacity-40"
            >
              <Plus className="w-3.5 h-3.5" /> Add Row
            </button>
          </div>

          {compatList.length > 0 ? (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5">Manufacturer</th>
                    <th className="px-4 py-2.5">Model</th>
                    <th className="px-4 py-2.5">Years</th>
                    <th className="px-4 py-2.5">Fuel</th>
                    <th className="px-4 py-2.5">Variant</th>
                    <th className="px-4 py-2.5 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {compatList.map((c, idx) => (
                    <tr key={`${c.manufacturer}-${c.model}-${idx}`}>
                      <td data-label="Type" className="px-4 py-2">{c.vehicleType}</td>
                      <td data-label="Manufacturer" className="px-4 py-2 font-semibold">{c.manufacturer}</td>
                      <td data-label="Model" className="px-4 py-2">{c.model}</td>
                      <td data-label="Years" className="px-4 py-2">
                        {c.yearFrom} – {c.yearTo}
                      </td>
                      <td data-label="Fuel" className="px-4 py-2">{c.fuelType}</td>
                      <td data-label="Variant" className="px-4 py-2">{c.variant}</td>
                      <td data-label="Remove" className="px-4 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => setCompatList((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-red-600 hover:underline font-medium"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              No vehicles mapped yet (ideal for Inverter/UPS/Solar batteries unless dual-use).
            </p>
          )}
        </section>

        {/* 7. Local Media Upload Preview & Documents */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">
              7. Media Preview & Technical Documents (Local Browser Preview)
            </h2>
            <span className="text-[11px] text-slate-500">
              Default crisp vector battery artwork renders automatically when no local file is attached.
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 bg-slate-50 hover:bg-slate-100/70 cursor-pointer transition-colors">
                <Upload className="w-6 h-6 text-brand-600 mb-2" />
                <span className="text-xs font-semibold text-slate-800">
                  Select or Drop Product Images (PNG / JPG / WEBP — Browser Preview Only)
                </span>
                <span className="text-[11px] text-slate-500 mt-1">
                  Reorder thumbnails below; first image acts as Featured Image.
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleImageFiles(e.target.files)}
                  className="hidden"
                />
              </label>

              {mediaPreviews.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {mediaPreviews.map((src, idx) => (
                    <div
                      key={idx}
                      className="border border-slate-200 rounded-xl p-2 bg-white space-y-2"
                    >
                      <img
                        src={src}
                        alt={imageAlt || 'Product preview'}
                        className="w-full h-24 object-contain rounded-lg bg-slate-50"
                      />
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-600">
                          {idx === 0 ? 'Featured' : `#${idx + 1}`}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveMedia(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 rounded border border-slate-200 disabled:opacity-30"
                          >
                            <ArrowLeft className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveMedia(idx, 1)}
                            disabled={idx === mediaPreviews.length - 1}
                            className="p-1 rounded border border-slate-200 disabled:opacity-30"
                          >
                            <ArrowRight className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setMediaPreviews((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="p-1 rounded border border-red-200 text-red-600"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Image Alt Text
                  </label>
                  <input
                    value={imageAlt}
                    onChange={(e) => setImageAlt(e.target.value)}
                    placeholder="Accessible image description"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Product Video URL (Optional)
                  </label>
                  <input
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Technical Spec Sheet Filename
                  </label>
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      value={specPdfName}
                      onChange={(e) => setSpecPdfName(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Warranty Terms Document Name
                  </label>
                  <div className="flex items-center gap-2">
                    <ImagePlus className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      value={warrantyDocName}
                      onChange={(e) => setWarrantyDocName(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center text-center space-y-2">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">
                Live Storefront Render Preview
              </div>
              <BatteryArtwork
                src={mediaPreviews.find(url=>!url.startsWith("svg://"))}
                brandName={selectedBrand?.name || 'Bombay Batteries'}
                categorySlug={watchedCategorySlug || 'car-batteries'}
                capacityAh={watchedAh}
                voltage={watchedVoltage}
                modelNumber={watchedModel}
                className="w-full h-44"
              />
            </div>
          </div>
        </section>

        {/* 8. SEO & Publishing Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              8. SEO Metadata
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Meta Title</label>
              <input
                {...register('metaTitle')}
                placeholder="Buy Amaron 50Ah Car Battery Online | Bombay Batteries"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Meta Description
              </label>
              <textarea
                rows={2}
                {...register('metaDescription')}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  SEO Keywords
                </label>
                <input
                  {...register('seoKeywords')}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Canonical Path
                </label>
                <input
                  {...register('canonicalUrl')}
                  placeholder="/product/amaron-..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                />
              </div>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              9. Publishing & Storefront Synchronization
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Publishing Status
              </label>
              <select
                {...register('status')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="draft">Draft (Hidden from storefront)</option>
                <option value="pending_review">Pending Client Review</option>
                <option value="published" disabled={!canPublish}>
                  Published (Live on storefront immediately)
                </option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-700">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('isFeatured')} />
                <span>Featured Product</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('isBestSeller')} />
                <span>Best Seller</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('isNewArrival')} />
                <span>New Arrival</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('exchangeAvailable')} />
                <span>Old Battery Exchange Eligible</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer col-span-2">
                <input type="checkbox" {...register('installationAvailable')} />
                <span>Doorstep Installation Service Available</span>
              </label>
            </div>
          </section>
        </div>

        {/* Sticky Action Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 sticky bottom-4 shadow-lg">
          <Link
            to="/admin/products"
            className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            {canSave && (
              <button
                type="button"
                onClick={onSubmitWithStatus('draft')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Save className="w-4 h-4" /> Save Draft
              </button>
            )}
            {canSave && canPublish && (
              <button
                type="button"
                onClick={onSubmitWithStatus('published')}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-brand-dark text-white text-xs font-bold hover:bg-slate-800"
              >
                {isEdit ? 'Update & Publish' : 'Publish Product'}
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-500">Storefront Card Preview</span>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Close
              </button>
            </div>
            <BatteryArtwork
              src={mediaPreviews.find(url=>!url.startsWith("svg://"))}
              brandName={selectedBrand?.name || 'Bombay Batteries'}
              categorySlug={watchedCategorySlug || 'car-batteries'}
              capacityAh={watchedAh}
              voltage={watchedVoltage}
              modelNumber={watchedModel}
              className="h-44"
            />
            <div className="space-y-1.5">
              <div className="text-xs text-brand-600 font-semibold">
                {selectedBrand?.name} · {selectedCategory?.name}
              </div>
              <h3 className="text-base font-bold text-slate-900">
                {watchedName || 'Untitled Battery Product'}
              </h3>
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-lg font-extrabold text-slate-900">
                  {formatINR(watchedSelling)}
                </span>
                <span className="text-xs line-through text-slate-400">{formatINR(watchedMrp)}</span>
                <span className="text-xs font-semibold text-emerald-700">
                  With Exchange: {formatINR(priceWithExchange)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={archiveConfirmOpen}
        title="Archive this battery SKU?"
        description="Archived SKUs remain saved in admin but are hidden from public storefront search, category pages, and Battery Finder."
        confirmLabel="Archive Product"
        onConfirm={() => {
          if (existing) {
            setProductStatus(existing.id, 'archived', actorName, actorRoleCode);
            toast.success(`${existing.sku} archived.`);
            setArchiveConfirmOpen(false);
            navigate('/admin/products');
          }
        }}
        onCancel={() => setArchiveConfirmOpen(false)}
      />
    </div>
  );
};
