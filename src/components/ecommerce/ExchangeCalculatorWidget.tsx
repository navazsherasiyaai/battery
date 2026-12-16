import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, RefreshCw } from 'lucide-react';
import { mockExchangeService } from '@/src/services/mock/mockServices';
import { formatINR } from '@/src/utils/formatters';

export const ExchangeCalculatorWidget: React.FC = () => {
  const [categorySlug, setCategorySlug] = useState('car-batteries');
  const [capacityAh, setCapacityAh] = useState(45);
  const [condition, setCondition] = useState<'good' | 'fair' | 'dead'>('fair');

  const estimatedRebate = useMemo(
    () => mockExchangeService.estimateValue(categorySlug, capacityAh, condition),
    [categorySlug, capacityAh, condition]
  );

  const capacityOptions =
    categorySlug === 'bike-batteries'
      ? [3, 4, 5, 6, 8, 14]
      : categorySlug === 'inverter-batteries' || categorySlug === 'solar-batteries'
        ? [100, 120, 150, 165, 180, 200, 220]
        : [35, 44, 45, 55, 60, 65, 74, 80, 100, 130, 150];

  const handleCategoryChange = (slug: string) => {
    setCategorySlug(slug);
    if (slug === 'bike-batteries') setCapacityAh(4);
    else if (slug === 'inverter-batteries' || slug === 'solar-batteries') setCapacityAh(150);
    else setCapacityAh(45);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Old Battery Exchange Estimator</h3>
          <p className="text-xs text-slate-500">
            Instant demonstration scrap rebate estimate based on battery Ah & casing condition.
          </p>
        </div>
        <span className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
          <RefreshCw className="w-5 h-5" />
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Old Battery Type</label>
          <select
            value={categorySlug}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="car-batteries">Car / SUV Battery</option>
            <option value="bike-batteries">Bike / Scooter Battery</option>
            <option value="inverter-batteries">Inverter Tubular Battery</option>
            <option value="solar-batteries">Solar Tubular Battery</option>
            <option value="truck-batteries">Commercial / Truck</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Approx. Capacity (Ah)</label>
          <select
            value={capacityAh}
            onChange={(e) => setCapacityAh(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-mono"
          >
            {capacityOptions.map((ah) => (
              <option key={ah} value={ah}>
                {ah} Ah
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Physical Condition</label>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value as 'good' | 'fair' | 'dead')}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="good">Intact Casing · Weak Charge</option>
            <option value="fair">Normal End-of-Life Scrap</option>
            <option value="dead">Completely Dead / Sulfated</option>
          </select>
        </div>
      </div>

      <div className="bg-brand-dark text-white rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-300">Estimated Trade-In Discount (Demo)</div>
          <div className="text-2xl font-extrabold text-brand-lime tabular-nums mt-0.5">
            Save up to {formatINR(estimatedRebate)}
          </div>
        </div>
        <Link
          to={`/batteries/${categorySlug}`}
          className="px-4 py-2.5 rounded-lg bg-white text-brand-dark text-xs font-bold hover:bg-slate-100 text-center whitespace-nowrap"
        >
          Shop Eligible Batteries
        </Link>
      </div>

      <p className="flex items-start gap-2 text-xs text-slate-500">
        <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <span>
          Final exchange eligibility and exact rebate value are subject to physical inspection of capacity (Ah), lead weight, and intact casing by our technician at delivery.
        </span>
      </p>
    </div>
  );
};
