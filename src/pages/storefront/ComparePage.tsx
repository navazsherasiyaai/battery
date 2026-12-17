import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useCartStore } from '@/src/stores/useCartStore';
import { SEOHead } from '@/src/components/common/SEOHead';
import { BatteryArtwork } from '@/src/components/common/BatteryArtwork';
import { formatINR } from '@/src/utils/formatters';

export const ComparePage: React.FC = () => {
  const products = useCatalogueStore((s) => s.products);
  const compareIds = useCartStore((s) => s.compareIds);
  const removeCompare = useCartStore((s) => s.removeCompare);
  const toggleCompare = useCartStore((s) => s.toggleCompare);
  const addToCart = useCartStore((s) => s.addToCart);

  const [highlightDiff, setHighlightDiff] = useState(true);
  const [replaceTargetIdx, setReplaceTargetIdx] = useState<number | null>(null);

  const comparedProducts = useMemo(
    () => compareIds.map((id) => products.find((p) => p.id === id)).filter(Boolean) as typeof products,
    [compareIds, products]
  );

  const rows: { label: string; getValue: (p: (typeof products)[0]) => string }[] = [
    { label: 'Brand', getValue: (p) => p.brandName },
    { label: 'Category', getValue: (p) => p.categoryName },
    { label: 'Selling Price', getValue: (p) => formatINR(p.sellingPrice) },
    { label: 'With Exchange Price', getValue: (p) => (p.exchangeAvailable ? formatINR(p.priceWithExchange) : 'N/A') },
    { label: 'Capacity (Ah)', getValue: (p) => `${p.capacityAh} Ah` },
    { label: 'Voltage', getValue: (p) => `${p.voltage} V` },
    { label: 'Battery Technology', getValue: (p) => p.batteryTechnology },
    { label: 'Total Warranty', getValue: (p) => `${p.totalWarrantyMonths} Months (${p.freeReplacementMonths}M Free)` },
    { label: 'Dimensions (mm)', getValue: (p) => `${p.dimensions.length} × ${p.dimensions.width} × ${p.dimensions.height}` },
    { label: 'Weight', getValue: (p) => `${p.weightKg} kg` },
    { label: 'Vehicle Compatibility', getValue: (p) => (p.compatibleVehicles.length ? `${p.compatibleVehicles.length} vehicle fitments` : 'Stationary / Universal') },
    { label: 'Installation', getValue: (p) => (p.installationAvailable ? `Available (+${formatINR(p.installationCharge)})` : 'Not required') },
    { label: 'Stock Status', getValue: (p) => (p.stock > 0 ? `In Stock (${p.stock})` : 'Out of Stock') },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <SEOHead title="Compare Batteries" description="Side-by-side comparison of up to 4 batteries across Ah, price, exchange value, warranty, and dimensions." canonical="/compare" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Compare Batteries ({comparedProducts.length}/4)</h1>
          <p className="text-sm text-slate-600 mt-1">Compare specifications, exchange prices, and warranty terms side by side.</p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer bg-white border border-slate-200 px-3.5 py-2 rounded-lg">
          <input
            type="checkbox"
            checked={highlightDiff}
            onChange={(e) => setHighlightDiff(e.target.checked)}
            className="rounded border-slate-300 text-brand-600"
          />
          Highlight Differences
        </label>
      </div>

      {comparedProducts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
          <h2 className="text-lg font-bold text-slate-900">No batteries selected for comparison</h2>
          <p className="text-sm text-slate-600">Select up to 4 batteries from our catalogue to compare technical specifications.</p>
          <Link to="/shop" className="inline-block px-5 py-2.5 rounded-lg bg-brand-lime text-brand-dark text-sm font-semibold">
            Browse Batteries
          </Link>
        </div>
      ) : (
        <div className="comparison bg-white border border-slate-200 rounded-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="w-48 p-4 align-top text-xs font-bold text-slate-500 uppercase">Specification</th>
                {comparedProducts.map((prod, idx) => (
                  <th key={prod.id} className="p-4 align-top border-l border-slate-100 w-60">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <button
                          type="button"
                          onClick={() => setReplaceTargetIdx(replaceTargetIdx === idx ? null : idx)}
                          className="text-[11px] font-semibold text-brand-600 hover:underline"
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCompare(prod.id)}
                          aria-label={`Remove ${prod.name}`}
                          className="text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {replaceTargetIdx === idx && (
                        <select
                          aria-label={`Replace ${prod.name}`}
                          defaultValue=""
                          onChange={(e) => {
                            if (!e.target.value) return;
                            removeCompare(prod.id);
                            toggleCompare(e.target.value);
                            setReplaceTargetIdx(null);
                          }}
                          className="w-full px-2 py-1 text-xs border border-slate-300 rounded-md bg-white"
                        >
                          <option value="">Choose replacement...</option>
                          {products
                            .filter((p) => p.status === 'published' && !compareIds.includes(p.id))
                            .slice(0, 20)
                            .map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                        </select>
                      )}

                      <Link to={`/product/${prod.slug}`} className="block">
                        <BatteryArtwork
                          product={prod}
                          brandName={prod.brandName}
                          categorySlug={prod.categorySlug}
                          capacityAh={prod.capacityAh}
                          voltage={prod.voltage}
                          compact
                          className="h-32"
                        />
                      </Link>

                      <Link to={`/product/${prod.slug}`} className="block text-sm font-bold text-slate-900 hover:text-brand-600 line-clamp-2 min-h-[2.5rem]">
                        {prod.name}
                      </Link>

                      <button
                        type="button"
                        disabled={prod.stock <= 0}
                        onClick={() => {
                          addToCart(prod, { withExchange: prod.exchangeAvailable, includeInstallation: prod.installationAvailable });
                          toast.success(`${prod.name} added to cart`);
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-brand-dark text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 text-brand-lime" />
                        Add to Cart
                      </button>
                    </div>
                  </th>
                ))}
                {comparedProducts.length < 4 && (
                  <th className="p-4 align-middle border-l border-slate-100 text-center">
                    <div className="space-y-2">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-500">
                        <Plus className="w-5 h-5" />
                      </div>
                      <div className="text-xs font-medium text-slate-600">Add another battery</div>
                      <select
                        aria-label="Add another battery"
                        defaultValue=""
                        onChange={(e) => {
                          if (e.target.value) toggleCompare(e.target.value);
                        }}
                        className="w-full max-w-[180px] px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="">Select battery...</option>
                        {products
                          .filter((p) => p.status === 'published' && !compareIds.includes(p.id))
                          .slice(0, 20)
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.brandName} · {p.capacityAh}Ah · {p.modelNumber}
                            </option>
                          ))}
                      </select>
                    </div>
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm tabular-nums">
              {rows.map((row) => {
                const values = comparedProducts.map((p) => row.getValue(p));
                const allSame = values.every((v) => v === values[0]);
                const shouldHighlight = highlightDiff && comparedProducts.length > 1 && !allSame;
                return (
                  <tr key={row.label} className={shouldHighlight ? 'bg-brand-50/40' : ''}>
                    <td className="p-4 font-semibold text-slate-700">{row.label}</td>
                    {values.map((val, i) => (
                      <td key={i} className="p-4 border-l border-slate-100 text-slate-900 font-medium">
                        <span className="comparison-model">{comparedProducts[i].modelNumber}</span>
                        {val}
                      </td>
                    ))}
                    {comparedProducts.length < 4 && <td className="p-4 border-l border-slate-100" />}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
