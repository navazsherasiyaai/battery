import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BatteryCharging,
  Bike,
  Car,
  Cpu,
  RotateCcw,
  Search,
  Sun,
  Truck,
  Zap,
} from 'lucide-react';
import { Product, VehicleType } from '@/src/types';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { ProductCard } from '@/src/components/ecommerce/ProductCard';
import { QuickViewModal } from '@/src/components/ecommerce/QuickViewModal';

type FinderTab = 'Car' | 'Bike' | 'Commercial' | 'Inverter' | 'UPS' | 'Solar' | 'EV';

const TABS: { key: FinderTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { key: 'Car', label: 'Car', icon: Car },
  { key: 'Bike', label: 'Bike', icon: Bike },
  { key: 'Commercial', label: 'Commercial Vehicle', icon: Truck },
  { key: 'Inverter', label: 'Inverter', icon: BatteryCharging },
  { key: 'UPS', label: 'UPS', icon: Cpu },
  { key: 'Solar', label: 'Solar', icon: Sun },
  { key: 'EV', label: 'EV', icon: Zap },
];

export const BatteryFinderWidget: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const products = useCatalogueStore((s) => s.products);
  const manufacturers = useCatalogueStore((s) => s.vehicleManufacturers);
  const models = useCatalogueStore((s) => s.vehicleModels);
  const brands = useCatalogueStore((s) => s.brands);

  const [activeTab, setActiveTab] = useState<FinderTab>('Car');
  const [hasSearched, setHasSearched] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Vehicle finder state
  const [selectedMfg, setSelectedMfg] = useState<string>('Maruti Suzuki');
  const [selectedModel, setSelectedModel] = useState<string>('Swift');
  const [selectedYear, setSelectedYear] = useState<string>('2022');
  const [selectedFuel, setSelectedFuel] = useState<string>('Petrol');
  const [selectedVariant, setSelectedVariant] = useState<string>('ZXi');

  // Stationary / Backup finder state
  const [batteryType, setBatteryType] = useState<string>('All');
  const [requiredCapacity, setRequiredCapacity] = useState<string>('All');
  const [backupReq, setBackupReq] = useState<string>('All');
  const [preferredBrand, setPreferredBrand] = useState<string>('All');
  const [budgetRange, setBudgetRange] = useState<string>('All');

  const isVehicleTab =
    activeTab === 'Car' || activeTab === 'Bike' || activeTab === 'Commercial' || activeTab === 'EV';

  const filteredMfgs = useMemo(() => {
    if (!isVehicleTab) return [];
    return manufacturers.filter((m) => m.types.includes(activeTab as VehicleType));
  }, [manufacturers, activeTab, isVehicleTab]);

  const filteredModels = useMemo(() => {
    if (!isVehicleTab) return [];
    return models.filter(
      (m) =>
        m.vehicleType === activeTab &&
        (!selectedMfg || m.manufacturerName === selectedMfg)
    );
  }, [models, activeTab, selectedMfg, isVehicleTab]);

  const activeModelObj = useMemo(
    () => filteredModels.find((m) => m.name === selectedModel) || filteredModels[0],
    [filteredModels, selectedModel]
  );

  const availableYears = useMemo(() => {
    if (!activeModelObj) return [2024, 2023, 2022, 2021, 2020];
    const years: number[] = [];
    for (let y = activeModelObj.yearEnd; y >= activeModelObj.yearStart; y--) {
      years.push(y);
    }
    return years;
  }, [activeModelObj]);

  const handleTabChange = (tab: FinderTab) => {
    setActiveTab(tab);
    setHasSearched(false);
    if (tab === 'Car' || tab === 'Bike' || tab === 'Commercial' || tab === 'EV') {
      const mfgList = manufacturers.filter((m) => m.types.includes(tab as VehicleType));
      const nextMfg = mfgList[0]?.name || '';
      setSelectedMfg(nextMfg);
      const nextModels = models.filter(
        (m) => m.vehicleType === tab && m.manufacturerName === nextMfg
      );
      const nextMod = nextModels[0];
      setSelectedModel(nextMod?.name || '');
      setSelectedFuel(nextMod?.fuelTypes[0] || '');
      setSelectedVariant(nextMod?.variants[0] || '');
      setSelectedYear(nextMod ? String(nextMod.yearEnd - 1) : '2023');
    } else {
      setBatteryType('All');
      setRequiredCapacity('All');
      setBackupReq('All');
      setPreferredBrand('All');
      setBudgetRange('All');
    }
  };

  const handleMfgChange = (mfgName: string) => {
    setSelectedMfg(mfgName);
    const nextModels = models.filter(
      (m) => m.vehicleType === activeTab && m.manufacturerName === mfgName
    );
    const first = nextModels[0];
    setSelectedModel(first?.name || '');
    setSelectedFuel(first?.fuelTypes[0] || '');
    setSelectedVariant(first?.variants[0] || '');
    setSelectedYear(first ? String(first.yearEnd - 1) : '2023');
    setHasSearched(false);
  };

  const handleModelChange = (modelName: string) => {
    setSelectedModel(modelName);
    const found = filteredModels.find((m) => m.name === modelName);
    if (found) {
      setSelectedFuel(found.fuelTypes[0] || '');
      setSelectedVariant(found.variants[0] || '');
      setSelectedYear(String(found.yearEnd - 1));
    }
    setHasSearched(false);
  };

  const matchedResults = useMemo(() => {
    if (!hasSearched) return [];
    const published = products.filter((p) => p.status === 'published');

    if (isVehicleTab) {
      const yr = Number(selectedYear) || 2022;
      const exactMatches = published.filter((p) =>
        p.compatibleVehicles.some(
          (v) =>
            v.vehicleType === activeTab &&
            (!selectedMfg || v.manufacturer === selectedMfg) &&
            (!selectedModel || v.model === selectedModel) &&
            yr >= v.yearFrom &&
            yr <= v.yearTo &&
            (!selectedFuel || v.fuelType === selectedFuel)
        )
      );

      if (exactMatches.length > 0) return exactMatches;

      // Fallback to manufacturer + vehicle type compatibility if specific model+fuel combination is narrow
      return published.filter((p) =>
        p.compatibleVehicles.some(
          (v) =>
            v.vehicleType === activeTab &&
            (!selectedMfg || v.manufacturer === selectedMfg)
        )
      );
    }

    const catSlug =
      activeTab === 'Inverter'
        ? 'inverter-batteries'
        : activeTab === 'UPS'
          ? 'ups-batteries'
          : 'solar-batteries';

    return published.filter((p) => {
      if (p.categorySlug !== catSlug) return false;
      if (batteryType !== 'All' && !p.subcategory.toLowerCase().includes(batteryType.toLowerCase())) {
        return false;
      }
      if (requiredCapacity !== 'All') {
        if (requiredCapacity === 'Under 50Ah' && p.capacityAh >= 50) return false;
        if (requiredCapacity === '100Ah - 150Ah' && (p.capacityAh < 100 || p.capacityAh > 150)) return false;
        if (requiredCapacity === '165Ah - 220Ah' && p.capacityAh < 165) return false;
      }
      if (backupReq !== 'All') {
        if (backupReq === '2-4 Hours' && p.capacityAh > 150) return false;
        if (backupReq === '4-6 Hours' && (p.capacityAh < 150 || p.capacityAh > 180)) return false;
        if (backupReq === '6+ Hours' && p.capacityAh < 180) return false;
      }
      if (preferredBrand !== 'All' && p.brandName !== preferredBrand) return false;
      if (budgetRange !== 'All') {
        if (budgetRange === 'Under 10000' && p.sellingPrice >= 10000) return false;
        if (budgetRange === '10000-16000' && (p.sellingPrice < 10000 || p.sellingPrice > 16000)) return false;
        if (budgetRange === '16000-25000' && (p.sellingPrice < 16000 || p.sellingPrice > 25000)) return false;
        if (budgetRange === '25000+' && p.sellingPrice < 25000) return false;
      }
      return true;
    });
  }, [
    hasSearched,
    products,
    isVehicleTab,
    activeTab,
    selectedMfg,
    selectedModel,
    selectedYear,
    selectedFuel,
    batteryType,
    requiredCapacity,
    backupReq,
    preferredBrand,
    budgetRange,
  ]);

  const handleReset = () => {
    setHasSearched(false);
    handleTabChange(activeTab);
  };

  return (
    <section
      aria-label="Advanced Battery Finder"
      className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
    >
      {/* Header & Tabs */}
      <div className="bg-[#0B1220] text-white px-5 sm:px-8 pt-6 pb-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-semibold text-[#B9F227] tracking-wide mb-1">
              Smart Fitment Engine
            </p>
            <h2 className={compact ? 'text-xl sm:text-2xl font-bold' : 'text-2xl sm:text-3xl font-bold'}>
              Find Your Exact Compatible Battery
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md">
            Select your vehicle make, model, fuel type, or backup load to match OEM-recommended Ah, CCA & dimensions.
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTabChange(tab.key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#B9F227] text-[#0B1220]'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Form */}
      <div className="p-5 sm:p-8 bg-white">
        {isVehicleTab ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Vehicle Type</label>
              <input
                type="text"
                readOnly
                value={activeTab === 'Commercial' ? 'Commercial Vehicle' : activeTab}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-100 border border-slate-200 rounded-lg text-slate-700 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Manufacturer</label>
              <select
                value={selectedMfg}
                onChange={(e) => handleMfgChange(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              >
                {filteredMfgs.map((mfg) => (
                  <option key={mfg.id} value={mfg.name}>
                    {mfg.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Model</label>
              <select
                value={selectedModel}
                onChange={(e) => handleModelChange(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              >
                {filteredModels.map((mod) => (
                  <option key={mod.id} value={mod.name}>
                    {mod.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Mfg. Year</label>
              <select
                value={selectedYear}
                onChange={(e) => {
                  setSelectedYear(e.target.value);
                  setHasSearched(false);
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 font-mono"
              >
                {availableYears.map((yr) => (
                  <option key={yr} value={String(yr)}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Fuel Type</label>
              <select
                value={selectedFuel}
                onChange={(e) => {
                  setSelectedFuel(e.target.value);
                  setHasSearched(false);
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              >
                {(activeModelObj?.fuelTypes || ['Petrol']).map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Variant</label>
              <select
                value={selectedVariant}
                onChange={(e) => {
                  setSelectedVariant(e.target.value);
                  setHasSearched(false);
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              >
                {(activeModelObj?.variants || ['Standard']).map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Battery Type</label>
              <select
                value={batteryType}
                onChange={(e) => {
                  setBatteryType(e.target.value);
                  setHasSearched(false);
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="All">All {activeTab} Types</option>
                {activeTab === 'Inverter' && (
                  <>
                    <option value="Tall Tubular">Tall Tubular</option>
                    <option value="Short Tubular">Short Tubular</option>
                    <option value="Jumbo Tubular">Jumbo Tubular</option>
                    <option value="Flat Plate">Flat Plate</option>
                  </>
                )}
                {activeTab === 'UPS' && (
                  <>
                    <option value="Desktop Home UPS">Desktop Home UPS</option>
                    <option value="Online Rack UPS">Online Rack UPS</option>
                    <option value="Data Center">Data Center High-Rate</option>
                  </>
                )}
                {activeTab === 'Solar' && (
                  <>
                    <option value="C10 Solar Tubular">C10 Solar Tubular</option>
                    <option value="Lithium">Lithium Iron Phosphate (LFP)</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Required Capacity</label>
              <select
                value={requiredCapacity}
                onChange={(e) => {
                  setRequiredCapacity(e.target.value);
                  setHasSearched(false);
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="All">Any Capacity (Ah)</option>
                <option value="Under 50Ah">7Ah – 45Ah (UPS)</option>
                <option value="100Ah - 150Ah">100Ah – 150Ah</option>
                <option value="165Ah - 220Ah">165Ah – 220Ah</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Backup Requirement</label>
              <select
                value={backupReq}
                onChange={(e) => {
                  setBackupReq(e.target.value);
                  setHasSearched(false);
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="All">Any Backup Duration</option>
                <option value="2-4 Hours">Standard (2–4 Hours)</option>
                <option value="4-6 Hours">Extended (4–6 Hours)</option>
                <option value="6+ Hours">Long Backup (6+ Hours)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Preferred Brand</label>
              <select
                value={preferredBrand}
                onChange={(e) => {
                  setPreferredBrand(e.target.value);
                  setHasSearched(false);
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="All">All Trusted Brands</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Budget Range</label>
              <select
                value={budgetRange}
                onChange={(e) => {
                  setBudgetRange(e.target.value);
                  setHasSearched(false);
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="All">Any Budget</option>
                <option value="Under 10000">Under ₹10,000</option>
                <option value="10000-16000">₹10,000 – ₹16,000</option>
                <option value="16000-25000">₹16,000 – ₹25,000</option>
                <option value="25000+">₹25,000+</option>
              </select>
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            {isVehicleTab ? (
              <span>
                Selected: <strong className="text-slate-800">{selectedMfg} {selectedModel}</strong> ({selectedYear} · {selectedFuel} · {selectedVariant})
              </span>
            ) : (
              <span>
                Searching <strong className="text-slate-800">{activeTab}</strong> compatible batteries across verified capacities.
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {hasSearched && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => setHasSearched(true)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <Search className="w-4 h-4" />
              Find Compatible Batteries
            </button>
          </div>
        </div>

        {/* Results Grid */}
        {hasSearched && (
          <div className="mt-8 pt-6 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {matchedResults.length} Compatible {matchedResults.length === 1 ? 'Battery' : 'Batteries'} Found
                </h3>
                <p className="text-xs text-slate-500">
                  Matched using demonstration compatibility database · Prices include GST
                </p>
              </div>
              <Link
                to="/shop"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Open Full Catalogue →
              </Link>
            </div>

            {matchedResults.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {matchedResults.slice(0, 8).map((prod) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center space-y-3">
                <h4 className="text-base font-bold text-slate-900">
                  No exact match for these filter parameters
                </h4>
                <p className="text-sm text-slate-600 max-w-lg mx-auto">
                  Try widening your budget/capacity filter or browse all {activeTab} batteries in the catalogue. Our battery specialists can also verify custom fitments.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-2 rounded-lg bg-[#0B1220] text-white text-sm font-medium"
                  >
                    Clear Filters
                  </button>
                  <Link
                    to="/contact"
                    className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium"
                  >
                    Request Fitment Help
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </section>
  );
};
