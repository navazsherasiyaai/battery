import React from 'react';
import { CategorySlug } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface BatteryArtworkProps {
  brandName: string;
  categorySlug: CategorySlug;
  capacityAh?: number;
  voltage?: number;
  modelNumber?: string;
  className?: string;
  compact?: boolean;
}

const BRAND_PALETTES: Record<string, { body: string; top: string; accent: string; labelText: string }> = {
  Amaron: { body: '#14532D', top: '#22C55E', accent: '#B9F227', labelText: '#FFFFFF' },
  Exide: { body: '#1E293B', top: '#DC2626', accent: '#FCA5A5', labelText: '#FFFFFF' },
  Luminous: { body: '#0F172A', top: '#2563EB', accent: '#93C5FD', labelText: '#FFFFFF' },
  Livguard: { body: '#1F2937', top: '#EA580C', accent: '#FDBA74', labelText: '#FFFFFF' },
  'SF Sonic': { body: '#0C4A6E', top: '#0284C7', accent: '#7DD3FC', labelText: '#FFFFFF' },
  'Tata Green': { body: '#0F172A', top: '#16A34A', accent: '#86EFAC', labelText: '#FFFFFF' },
  Okaya: { body: '#134E4A', top: '#0D9488', accent: '#5EEAD4', labelText: '#FFFFFF' },
  Microtek: { body: '#18181B', top: '#B91C1C', accent: '#FCA5A5', labelText: '#FFFFFF' },
  Eastman: { body: '#1E1B4B', top: '#4F46E5', accent: '#A5B4FC', labelText: '#FFFFFF' },
  PowerZone: { body: '#334155', top: '#0B1220', accent: '#B9F227', labelText: '#FFFFFF' },
};

export const BatteryArtwork: React.FC<BatteryArtworkProps> = ({
  brandName,
  categorySlug,
  capacityAh,
  voltage = 12,
  modelNumber,
  className,
  compact = false,
}) => {
  const palette = BRAND_PALETTES[brandName] || {
    body: '#0B1220',
    top: '#2563EB',
    accent: '#B9F227',
    labelText: '#FFFFFF',
  };

  const isTallTubular = categorySlug === 'inverter-batteries' || categorySlug === 'solar-batteries';
  const isCompactBike = categorySlug === 'bike-batteries' || categorySlug === 'ups-batteries';
  const isLithiumPack = categorySlug === 'ev-batteries';

  return (
    <div
      className={cn(
        'relative flex items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200/70 select-none',
        className
      )}
    >
      {/* Subtle studio floor shadow */}
      <svg
        viewBox="0 0 240 200"
        className={cn('w-full h-full max-w-[220px] max-h-[185px]', compact && 'max-w-[160px]')}
        role="img"
        aria-label={`${brandName} ${categorySlug.replace('-', ' ')} illustration`}
      >
        <defs>
          <linearGradient id={`casing-${brandName.replace(/\s+/g, '')}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette.body} />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="120" cy="176" rx={isCompactBike ? 56 : 78} ry="10" fill="#0F172A" opacity="0.12" />

        {isTallTubular ? (
          /* Tall Tubular Inverter / Solar Chassis */
          <g>
            {/* Top Vent Plugs */}
            {[74, 92, 110, 128, 146, 164].map((x) => (
              <g key={x}>
                <rect x={x - 5} y="24" width="10" height="8" rx="2" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
                <circle cx={x} cy="22" r="2.2" fill={palette.accent} />
              </g>
            ))}
            {/* Lid */}
            <rect x="58" y="32" width="124" height="18" rx="4" fill={palette.top} />
            {/* Terminals */}
            <rect x="66" y="20" width="10" height="12" rx="2" fill="#DC2626" />
            <rect x="164" y="20" width="10" height="12" rx="2" fill="#0F172A" />
            {/* Main Tall Casing */}
            <rect
              x="60"
              y="48"
              width="120"
              height="122"
              rx="6"
              fill={`url(#casing-${brandName.replace(/\s+/g, '')})`}
            />
            {/* Ribbed side details */}
            <rect x="60" y="54" width="8" height="110" fill="#FFFFFF" opacity="0.06" />
            <rect x="172" y="54" width="8" height="110" fill="#000000" opacity="0.2" />
            {/* Label Plate */}
            <rect x="74" y="66" width="92" height="72" rx="5" fill="#FFFFFF" opacity="0.96" />
            <rect x="74" y="66" width="92" height="20" rx="4" fill={palette.top} />
            <text x="120" y="80" textAnchor="middle" fill={palette.labelText} fontSize="10" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              {brandName.toUpperCase()}
            </text>
            <text x="120" y="103" textAnchor="middle" fill="#0B1220" fontSize="15" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              {capacityAh ? `${capacityAh}Ah` : '150Ah'}
            </text>
            <text x="120" y="118" textAnchor="middle" fill="#475569" fontSize="8.5" fontWeight="600">
              {categorySlug === 'solar-batteries' ? 'C10 SOLAR TUBULAR' : 'TALL TUBULAR'}
            </text>
            <text x="120" y="131" textAnchor="middle" fill="#64748B" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
              {modelNumber || `${voltage}V DEEP CYCLE`}
            </text>
          </g>
        ) : isCompactBike ? (
          /* Compact VRLA Bike / UPS Chassis */
          <g>
            {/* Terminals */}
            <rect x="72" y="48" width="14" height="10" rx="2" fill="#DC2626" />
            <rect x="154" y="48" width="14" height="10" rx="2" fill="#334155" />
            {/* Lid */}
            <rect x="62" y="58" width="116" height="16" rx="4" fill={palette.top} />
            {/* Body */}
            <rect
              x="64"
              y="72"
              width="112"
              height="94"
              rx="7"
              fill={`url(#casing-${brandName.replace(/\s+/g, '')})`}
            />
            {/* Label */}
            <rect x="76" y="88" width="88" height="58" rx="4" fill="#FFFFFF" opacity="0.96" />
            <rect x="76" y="88" width="88" height="18" rx="3" fill={palette.top} />
            <text x="120" y="100" textAnchor="middle" fill={palette.labelText} fontSize="9.5" fontWeight="700">
              {brandName.toUpperCase()}
            </text>
            <text x="120" y="121" textAnchor="middle" fill="#0B1220" fontSize="14" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              {capacityAh ? `${capacityAh}Ah` : '4Ah'} · {voltage}V
            </text>
            <text x="120" y="136" textAnchor="middle" fill="#475569" fontSize="8" fontWeight="600">
              {categorySlug === 'ups-batteries' ? 'SMF VRLA UPS' : 'VRLA AGM RIDER'}
            </text>
          </g>
        ) : isLithiumPack ? (
          /* EV / Lithium Smart BMS Module */
          <g>
            {/* Carrying Handle */}
            <path d="M90 42 L90 32 L150 32 L150 42" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
            {/* Top Plate */}
            <rect x="48" y="42" width="144" height="20" rx="5" fill="#1E293B" />
            <circle cx="174" cy="52" r="4" fill="#B9F227" />
            <rect x="60" y="49" width="18" height="6" rx="2" fill={palette.top} />
            {/* Metallic/Composite Case */}
            <rect
              x="50"
              y="60"
              width="140"
              height="108"
              rx="8"
              fill={`url(#casing-${brandName.replace(/\s+/g, '')})`}
            />
            <rect x="66" y="76" width="108" height="72" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
            <text x="120" y="96" textAnchor="middle" fill="#B9F227" fontSize="10" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              {brandName.toUpperCase()} EV POWER
            </text>
            <text x="120" y="118" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              {voltage}V · {capacityAh ? `${capacityAh}Ah` : '30Ah'}
            </text>
            <text x="120" y="135" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontWeight="600">
              TRACTION · SMART BMS
            </text>
          </g>
        ) : (
          /* Automotive / Commercial / Industrial Chassis */
          <g>
            {/* Handles */}
            <rect x="52" y="46" width="18" height="8" rx="3" fill="#475569" />
            <rect x="170" y="46" width="18" height="8" rx="3" fill="#475569" />
            {/* Terminals */}
            <rect x="64" y="34" width="14" height="14" rx="3" fill="#DC2626" />
            <text x="71" y="44" textAnchor="middle" fill="#FFF" fontSize="9" fontWeight="800">+</text>
            <rect x="162" y="34" width="14" height="14" rx="3" fill="#1E293B" />
            <text x="169" y="44" textAnchor="middle" fill="#FFF" fontSize="9" fontWeight="800">−</text>
            {/* Top Lid */}
            <rect x="42" y="48" width="156" height="20" rx="5" fill={palette.top} />
            {/* Magic Eye Indicator */}
            <circle cx="120" cy="58" r="4.5" fill="#0F172A" />
            <circle cx="120" cy="58" r="2.5" fill="#22C55E" />
            {/* Main Casing */}
            <rect
              x="44"
              y="66"
              width="152"
              height="102"
              rx="7"
              fill={`url(#casing-${brandName.replace(/\s+/g, '')})`}
            />
            {/* Front Label */}
            <rect x="58" y="80" width="124" height="72" rx="5" fill="#FFFFFF" opacity="0.97" />
            <rect x="58" y="80" width="124" height="22" rx="4" fill={palette.top} />
            <text x="120" y="95" textAnchor="middle" fill={palette.labelText} fontSize="11" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
              {brandName.toUpperCase()}
            </text>
            <text x="120" y="119" textAnchor="middle" fill="#0B1220" fontSize="16" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              {capacityAh ? `${capacityAh}Ah` : '45Ah'} · {voltage}V
            </text>
            <text x="120" y="135" textAnchor="middle" fill="#475569" fontSize="8.5" fontWeight="600">
              {categorySlug === 'truck-batteries'
                ? 'HEAVY COMMERCIAL'
                : categorySlug === 'industrial-batteries'
                  ? 'INDUSTRIAL GRADE'
                  : 'ZERO MAINTENANCE'}
            </text>
            <text x="120" y="146" textAnchor="middle" fill="#64748B" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
              {modelNumber || 'OEM SPEC'}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
