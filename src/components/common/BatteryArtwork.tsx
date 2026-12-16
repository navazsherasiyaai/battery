import React from 'react';
import type { CategorySlug, Product } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface BatteryArtworkProps {
  brandName: string;
  categorySlug: CategorySlug;
  capacityAh?: number;
  voltage?: number;
  modelNumber?: string;
  product?: Product;
  src?: string;
  className?: string;
  compact?: boolean;
}

const categoryImages: Record<CategorySlug, string> = {
  'car-batteries': 'pro',
  'bike-batteries': 'xltz7',
  'truck-batteries': 'hiway',
  'inverter-batteries': 'imtt',
  'solar-batteries': 'solar',
  'ev-batteries': 'ev',
  'ups-batteries': 'powersafe',
  'industrial-batteries': 'quanta',
};

const models: Record<string, string> = {
  MLDIN44LH: 'mileage',
  ML55D23L: 'm55',
  XLTZ7: 'xltz7',
  '12XL14L-A2': 'xl14',
  XP880: 'xp880',
  XP1300: 'xp1300',
  IMTT1500: 'imtt',
  IMST1500: 'imst',
  IT500: 'it500',
  '12AL007': 'quanta',
  LPTT12150H: 'solar',
  'AAM-GO-38B20R': 'go38',
  'EP12-12': 'powersafe',
};

// Some demo SKUs only have family photography. Never present it as a model-specific shot.
const families: Record<string, string> = {
  'AAM-FL-00042B20L': 'flo',
  'AAM-PR-00055B24LS': 'pro',
  'AAM-PR-DIN80': 'pro',
  'AAM-BL-00600RMF': 'heavy',
  'AAM-HW-00800RMF': 'hiway',
  'AAM-HV-00090': 'harvest',
  'AAM-CR-16500T': 'current',
  'AP-BTZ4L': 'rider',
  'AP-BTZ5L': 'rider',
  'AP-BTX9': 'rider',
  XLTZ4: 'xltz4',
  MT45L: 'matrix',
  'EPIQ-DIN74': 'epiq',
  GP180: 'genplus',
  'FS-DIN60': 'flash',
  'BLT-42B20L': 'bolt',
  TRK1500: 'trucker',
  'PZH-180': 'pz180',
  'LG-ZG38B20L': 'livcar',
  'LG-DIN55': 'livdin',
  'LG-ZG1000': 'livcv',
  OPTT18048: 'okaya',
  'LG-TZ5L': 'livbike',
  LGER135: 'livev',
  SC18054: 'shakti',
  EY40LB: 'eezy',
  ILTT18060: 'inverlast',
  RC18000: 'rc18000',
  'MTK-EB1800': 'microtek',
  MS100C10: 'microtekSolar',
  '12AL026': 'quanta',
  '12AL150': 'quanta',
  'EP7.5-12': 'powersafe',
  'EP42-12': 'powersafe',
};

export const isProductImage = (src?: string) => !!src && !src.startsWith('svg://');

export const BatteryArtwork: React.FC<BatteryArtworkProps> = ({
  product,
  src,
  brandName,
  categorySlug,
  capacityAh,
  voltage = 12,
  modelNumber,
  className,
  compact,
}) => {
  const [failed, setFailed] = React.useState<string[]>([]);
  const model = product?.modelNumber || modelNumber || '';
  const supplied = [src, product?.featuredImage, ...(product?.galleryImages ?? [])].find(
    (url) => url && isProductImage(url) && !failed.includes(url)
  );
  const file = model
    ? Object.hasOwn(models, model)
      ? models[model]
      : Object.hasOwn(families, model)
        ? families[model]
        : undefined
    : !capacityAh
      ? categoryImages[categorySlug]
      : undefined;
  const url = supplied || (file && '/batteries/' + file + '.webp');
  const example = !supplied && model && !Object.hasOwn(models, model);
  const alt = supplied
    ? product?.imageAlt || model
    : model
      ? brandName + ' ' + (example ? 'product range' : model)
      : categorySlug.replace('-', ' ');

  return (
    <div className={cn('battery-photo', className)}>
      {url && !failed.includes(url) ? (
        <>
          <img
            src={url}
            alt={alt}
            loading={src ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setFailed((previous) => [...previous, url])}
          />
          {example && !compact && <span>Series image</span>}
        </>
      ) : (
        <div className="battery-spec">
          <strong>{brandName}</strong>
          <small>{model}</small>
          {capacityAh && (
            <b>
              {capacityAh}Ah · {voltage}V
            </b>
          )}
        </div>
      )}
    </div>
  );
};
