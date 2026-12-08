import { VehicleManufacturer, VehicleModel } from '@/src/types';

export const MOCK_VEHICLE_MANUFACTURERS: VehicleManufacturer[] = [
  { id: 'vm-maruti', name: 'Maruti Suzuki', types: ['Car'] },
  { id: 'vm-hyundai', name: 'Hyundai', types: ['Car', 'EV'] },
  { id: 'vm-tata', name: 'Tata Motors', types: ['Car', 'Commercial', 'EV'] },
  { id: 'vm-mahindra', name: 'Mahindra', types: ['Car', 'Commercial', 'EV'] },
  { id: 'vm-kia', name: 'Kia', types: ['Car'] },
  { id: 'vm-toyota', name: 'Toyota', types: ['Car'] },
  { id: 'vm-honda', name: 'Honda', types: ['Car', 'Bike'] },
  { id: 'vm-hero', name: 'Hero MotoCorp', types: ['Bike'] },
  { id: 'vm-bajaj', name: 'Bajaj Auto', types: ['Bike', 'EV'] },
  { id: 'vm-tvs', name: 'TVS Motor', types: ['Bike', 'EV'] },
  { id: 'vm-re', name: 'Royal Enfield', types: ['Bike'] },
  { id: 'vm-ashok', name: 'Ashok Leyland', types: ['Commercial'] },
  { id: 'vm-eicher', name: 'Eicher Motors', types: ['Commercial'] },
  { id: 'vm-ola', name: 'Ola Electric', types: ['EV'] },
  { id: 'vm-ather', name: 'Ather Energy', types: ['EV'] },
];

export const MOCK_VEHICLE_MODELS: VehicleModel[] = [
  // Maruti Suzuki (Cars)
  { id: 'mod-swift', manufacturerId: 'vm-maruti', manufacturerName: 'Maruti Suzuki', name: 'Swift', vehicleType: 'Car', fuelTypes: ['Petrol', 'Diesel', 'CNG'], variants: ['LXi', 'VXi', 'ZXi', 'VDi'], yearStart: 2014, yearEnd: 2026 },
  { id: 'mod-baleno', manufacturerId: 'vm-maruti', manufacturerName: 'Maruti Suzuki', name: 'Baleno', vehicleType: 'Car', fuelTypes: ['Petrol', 'CNG'], variants: ['Sigma', 'Delta', 'Zeta', 'Alpha'], yearStart: 2015, yearEnd: 2026 },
  { id: 'mod-wagonr', manufacturerId: 'vm-maruti', manufacturerName: 'Maruti Suzuki', name: 'Wagon R', vehicleType: 'Car', fuelTypes: ['Petrol', 'CNG'], variants: ['LXi 1.0', 'VXi 1.2', 'ZXi+'], yearStart: 2012, yearEnd: 2026 },
  { id: 'mod-brezza', manufacturerId: 'vm-maruti', manufacturerName: 'Maruti Suzuki', name: 'Brezza', vehicleType: 'Car', fuelTypes: ['Petrol', 'Diesel', 'CNG'], variants: ['LXi', 'VXi', 'ZXi', 'ZXi+'], yearStart: 2016, yearEnd: 2026 },
  { id: 'mod-dzire', manufacturerId: 'vm-maruti', manufacturerName: 'Maruti Suzuki', name: 'Dzire', vehicleType: 'Car', fuelTypes: ['Petrol', 'CNG', 'Diesel'], variants: ['LXi', 'VXi', 'ZXi', 'ZDi'], yearStart: 2014, yearEnd: 2026 },
  { id: 'mod-ertiga', manufacturerId: 'vm-maruti', manufacturerName: 'Maruti Suzuki', name: 'Ertiga', vehicleType: 'Car', fuelTypes: ['Petrol', 'CNG', 'Diesel'], variants: ['LXi', 'VXi', 'ZXi', 'ZXi+'], yearStart: 2015, yearEnd: 2026 },
  { id: 'mod-grand-vitara', manufacturerId: 'vm-maruti', manufacturerName: 'Maruti Suzuki', name: 'Grand Vitara', vehicleType: 'Car', fuelTypes: ['Petrol', 'Hybrid', 'CNG'], variants: ['Sigma', 'Delta', 'Zeta+', 'Alpha+'], yearStart: 2022, yearEnd: 2026 },

  // Hyundai
  { id: 'mod-i20', manufacturerId: 'vm-hyundai', manufacturerName: 'Hyundai', name: 'i20', vehicleType: 'Car', fuelTypes: ['Petrol', 'Diesel'], variants: ['Era', 'Magna', 'Sportz', 'Asta'], yearStart: 2014, yearEnd: 2026 },
  { id: 'mod-creta', manufacturerId: 'vm-hyundai', manufacturerName: 'Hyundai', name: 'Creta', vehicleType: 'Car', fuelTypes: ['Petrol', 'Diesel'], variants: ['E', 'EX', 'S', 'SX(O)'], yearStart: 2015, yearEnd: 2026 },
  { id: 'mod-venue', manufacturerId: 'vm-hyundai', manufacturerName: 'Hyundai', name: 'Venue', vehicleType: 'Car', fuelTypes: ['Petrol', 'Diesel'], variants: ['E', 'S', 'SX', 'SX(O)'], yearStart: 2019, yearEnd: 2026 },
  { id: 'mod-verna', manufacturerId: 'vm-hyundai', manufacturerName: 'Hyundai', name: 'Verna', vehicleType: 'Car', fuelTypes: ['Petrol', 'Diesel'], variants: ['EX', 'S', 'SX', 'SX Turbo'], yearStart: 2015, yearEnd: 2026 },
  { id: 'mod-i10', manufacturerId: 'vm-hyundai', manufacturerName: 'Hyundai', name: 'Grand i10 Nios', vehicleType: 'Car', fuelTypes: ['Petrol', 'CNG'], variants: ['Era', 'Magna', 'Sportz', 'Asta'], yearStart: 2016, yearEnd: 2026 },

  // Tata Motors
  { id: 'mod-nexon', manufacturerId: 'vm-tata', manufacturerName: 'Tata Motors', name: 'Nexon', vehicleType: 'Car', fuelTypes: ['Petrol', 'Diesel', 'CNG'], variants: ['Smart', 'Pure', 'Creative', 'Fearless'], yearStart: 2017, yearEnd: 2026 },
  { id: 'mod-punch', manufacturerId: 'vm-tata', manufacturerName: 'Tata Motors', name: 'Punch', vehicleType: 'Car', fuelTypes: ['Petrol', 'CNG'], variants: ['Pure', 'Adventure', 'Accomplished', 'Creative'], yearStart: 2021, yearEnd: 2026 },
  { id: 'mod-harrier', manufacturerId: 'vm-tata', manufacturerName: 'Tata Motors', name: 'Harrier', vehicleType: 'Car', fuelTypes: ['Diesel'], variants: ['Smart', 'Pure+', 'Adventure+', 'Fearless+'], yearStart: 2019, yearEnd: 2026 },
  { id: 'mod-safari', manufacturerId: 'vm-tata', manufacturerName: 'Tata Motors', name: 'Safari', vehicleType: 'Car', fuelTypes: ['Diesel'], variants: ['Smart', 'Pure', 'Accomplished'], yearStart: 2021, yearEnd: 2026 },
  { id: 'mod-ace', manufacturerId: 'vm-tata', manufacturerName: 'Tata Motors', name: 'Ace Gold', vehicleType: 'Commercial', fuelTypes: ['Diesel', 'CNG', 'Petrol'], variants: ['CX', 'Diesel Plus', 'CNG'], yearStart: 2015, yearEnd: 2026 },
  { id: 'mod-prima', manufacturerId: 'vm-tata', manufacturerName: 'Tata Motors', name: 'Prima 5530.S', vehicleType: 'Commercial', fuelTypes: ['Diesel'], variants: ['BS6', 'HD 24V'], yearStart: 2018, yearEnd: 2026 },
  { id: 'mod-nexon-ev', manufacturerId: 'vm-tata', manufacturerName: 'Tata Motors', name: 'Nexon.ev', vehicleType: 'EV', fuelTypes: ['Electric'], variants: ['Medium Range', 'Long Range'], yearStart: 2020, yearEnd: 2026 },

  // Mahindra
  { id: 'mod-scorpio', manufacturerId: 'vm-mahindra', manufacturerName: 'Mahindra', name: 'Scorpio-N', vehicleType: 'Car', fuelTypes: ['Diesel', 'Petrol'], variants: ['Z2', 'Z4', 'Z6', 'Z8L'], yearStart: 2016, yearEnd: 2026 },
  { id: 'mod-xuv700', manufacturerId: 'vm-mahindra', manufacturerName: 'Mahindra', name: 'XUV700', vehicleType: 'Car', fuelTypes: ['Diesel', 'Petrol'], variants: ['MX', 'AX3', 'AX5', 'AX7'], yearStart: 2021, yearEnd: 2026 },
  { id: 'mod-thar', manufacturerId: 'vm-mahindra', manufacturerName: 'Mahindra', name: 'Thar', vehicleType: 'Car', fuelTypes: ['Diesel', 'Petrol'], variants: ['AX Opt', 'LX 4WD', 'LX RWD'], yearStart: 2020, yearEnd: 2026 },
  { id: 'mod-bolero', manufacturerId: 'vm-mahindra', manufacturerName: 'Mahindra', name: 'Bolero Pik-Up', vehicleType: 'Commercial', fuelTypes: ['Diesel', 'CNG'], variants: ['FB 1.7T', 'ExtraLong', 'City Pik-Up'], yearStart: 2014, yearEnd: 2026 },
  { id: 'mod-treo', manufacturerId: 'vm-mahindra', manufacturerName: 'Mahindra', name: 'Treo E-Auto', vehicleType: 'EV', fuelTypes: ['Electric'], variants: ['HRT', 'SFT'], yearStart: 2020, yearEnd: 2026 },

  // Kia
  { id: 'mod-seltos', manufacturerId: 'vm-kia', manufacturerName: 'Kia', name: 'Seltos', vehicleType: 'Car', fuelTypes: ['Petrol', 'Diesel'], variants: ['HTE', 'HTK', 'HTX', 'GTX+'], yearStart: 2019, yearEnd: 2026 },
  { id: 'mod-sonet', manufacturerId: 'vm-kia', manufacturerName: 'Kia', name: 'Sonet', vehicleType: 'Car', fuelTypes: ['Petrol', 'Diesel'], variants: ['HTE', 'HTK+', 'HTX', 'GTX+'], yearStart: 2020, yearEnd: 2026 },
  { id: 'mod-carens', manufacturerId: 'vm-kia', manufacturerName: 'Kia', name: 'Carens', vehicleType: 'Car', fuelTypes: ['Petrol', 'Diesel'], variants: ['Premium', 'Prestige', 'Luxury+'], yearStart: 2022, yearEnd: 2026 },

  // Toyota
  { id: 'mod-innova', manufacturerId: 'vm-toyota', manufacturerName: 'Toyota', name: 'Innova Crysta', vehicleType: 'Car', fuelTypes: ['Diesel', 'Petrol'], variants: ['G', 'GX', 'VX', 'ZX'], yearStart: 2016, yearEnd: 2026 },
  { id: 'mod-fortuner', manufacturerId: 'vm-toyota', manufacturerName: 'Toyota', name: 'Fortuner', vehicleType: 'Car', fuelTypes: ['Diesel', 'Petrol'], variants: ['4x2 AT', '4x4 MT', 'Legender'], yearStart: 2016, yearEnd: 2026 },
  { id: 'mod-hyryder', manufacturerId: 'vm-toyota', manufacturerName: 'Toyota', name: 'Urban Cruiser Hyryder', vehicleType: 'Car', fuelTypes: ['Petrol', 'Hybrid'], variants: ['E', 'S', 'G', 'V'], yearStart: 2022, yearEnd: 2026 },

  // Honda
  { id: 'mod-city', manufacturerId: 'vm-honda', manufacturerName: 'Honda', name: 'City', vehicleType: 'Car', fuelTypes: ['Petrol', 'Hybrid', 'Diesel'], variants: ['SV', 'V', 'VX', 'ZX'], yearStart: 2014, yearEnd: 2026 },
  { id: 'mod-amaze', manufacturerId: 'vm-honda', manufacturerName: 'Honda', name: 'Amaze', vehicleType: 'Car', fuelTypes: ['Petrol', 'Diesel'], variants: ['E', 'S', 'VX'], yearStart: 2015, yearEnd: 2026 },
  { id: 'mod-activa', manufacturerId: 'vm-honda', manufacturerName: 'Honda', name: 'Activa 6G', vehicleType: 'Bike', fuelTypes: ['Petrol'], variants: ['STD', 'DLX', 'H-Smart'], yearStart: 2016, yearEnd: 2026 },
  { id: 'mod-shine', manufacturerId: 'vm-honda', manufacturerName: 'Honda', name: 'CB Shine 125', vehicleType: 'Bike', fuelTypes: ['Petrol'], variants: ['Drum', 'Disc'], yearStart: 2015, yearEnd: 2026 },
  { id: 'mod-dio', manufacturerId: 'vm-honda', manufacturerName: 'Honda', name: 'Dio', vehicleType: 'Bike', fuelTypes: ['Petrol'], variants: ['STD', 'DLX'], yearStart: 2016, yearEnd: 2026 },

  // Hero MotoCorp
  { id: 'mod-splendor', manufacturerId: 'vm-hero', manufacturerName: 'Hero MotoCorp', name: 'Splendor+', vehicleType: 'Bike', fuelTypes: ['Petrol'], variants: ['Self Start', 'i3S', 'XTEC'], yearStart: 2014, yearEnd: 2026 },
  { id: 'mod-hf-deluxe', manufacturerId: 'vm-hero', manufacturerName: 'Hero MotoCorp', name: 'HF Deluxe', vehicleType: 'Bike', fuelTypes: ['Petrol'], variants: ['Self-Alloy', 'i3S'], yearStart: 2015, yearEnd: 2026 },
  { id: 'mod-xpulse', manufacturerId: 'vm-hero', manufacturerName: 'Hero MotoCorp', name: 'Xpulse 200 4V', vehicleType: 'Bike', fuelTypes: ['Petrol'], variants: ['Standard', 'Pro'], yearStart: 2019, yearEnd: 2026 },

  // Bajaj Auto
  { id: 'mod-pulsar150', manufacturerId: 'vm-bajaj', manufacturerName: 'Bajaj Auto', name: 'Pulsar 150', vehicleType: 'Bike', fuelTypes: ['Petrol'], variants: ['Single Disc', 'Twin Disc'], yearStart: 2015, yearEnd: 2026 },
  { id: 'mod-pulsar220', manufacturerId: 'vm-bajaj', manufacturerName: 'Bajaj Auto', name: 'Pulsar N250 / NS200', vehicleType: 'Bike', fuelTypes: ['Petrol'], variants: ['ABS', 'Dual Channel'], yearStart: 2017, yearEnd: 2026 },
  { id: 'mod-chetak', manufacturerId: 'vm-bajaj', manufacturerName: 'Bajaj Auto', name: 'Chetak EV', vehicleType: 'EV', fuelTypes: ['Electric'], variants: ['Urbane', 'Premium'], yearStart: 2021, yearEnd: 2026 },

  // TVS Motor
  { id: 'mod-jupiter', manufacturerId: 'vm-tvs', manufacturerName: 'TVS Motor', name: 'Jupiter 125', vehicleType: 'Bike', fuelTypes: ['Petrol'], variants: ['Drum', 'Disc', 'SmartXonnect'], yearStart: 2016, yearEnd: 2026 },
  { id: 'mod-apache', manufacturerId: 'vm-tvs', manufacturerName: 'TVS Motor', name: 'Apache RTR 160 4V', vehicleType: 'Bike', fuelTypes: ['Petrol'], variants: ['Drum', 'Disc', 'Special Edition'], yearStart: 2017, yearEnd: 2026 },
  { id: 'mod-iqube', manufacturerId: 'vm-tvs', manufacturerName: 'TVS Motor', name: 'iQube Electric', vehicleType: 'EV', fuelTypes: ['Electric'], variants: ['2.2 kWh', '3.4 kWh', 'ST'], yearStart: 2021, yearEnd: 2026 },

  // Royal Enfield
  { id: 'mod-classic350', manufacturerId: 'vm-re', manufacturerName: 'Royal Enfield', name: 'Classic 350', vehicleType: 'Bike', fuelTypes: ['Petrol'], variants: ['Halcyon', 'Signals', 'Dark'], yearStart: 2015, yearEnd: 2026 },
  { id: 'mod-himalayan', manufacturerId: 'vm-re', manufacturerName: 'Royal Enfield', name: 'Himalayan 450', vehicleType: 'Bike', fuelTypes: ['Petrol'], variants: ['Base', 'Pass', 'Kamet'], yearStart: 2018, yearEnd: 2026 },
  { id: 'mod-interceptor', manufacturerId: 'vm-re', manufacturerName: 'Royal Enfield', name: 'Interceptor 650', vehicleType: 'Bike', fuelTypes: ['Petrol'], variants: ['Standard', 'Alloy'], yearStart: 2019, yearEnd: 2026 },

  // Ashok Leyland & Eicher (Commercial)
  { id: 'mod-dost', manufacturerId: 'vm-ashok', manufacturerName: 'Ashok Leyland', name: 'Dost+', vehicleType: 'Commercial', fuelTypes: ['Diesel', 'CNG'], variants: ['LE', 'LS', 'LX'], yearStart: 2016, yearEnd: 2026 },
  { id: 'mod-ecopartner', manufacturerId: 'vm-ashok', manufacturerName: 'Ashok Leyland', name: 'Ecomet 1615', vehicleType: 'Commercial', fuelTypes: ['Diesel'], variants: ['BS6 19FT', 'Tipper'], yearStart: 2019, yearEnd: 2026 },
  { id: 'mod-pro2049', manufacturerId: 'vm-eicher', manufacturerName: 'Eicher Motors', name: 'Pro 2049', vehicleType: 'Commercial', fuelTypes: ['Diesel', 'CNG'], variants: ['CAB', 'HSD'], yearStart: 2019, yearEnd: 2026 },

  // Ola & Ather (EV)
  { id: 'mod-ola-s1', manufacturerId: 'vm-ola', manufacturerName: 'Ola Electric', name: 'S1 Pro', vehicleType: 'EV', fuelTypes: ['Electric'], variants: ['Gen 2 4kWh', 'S1 Air 3kWh'], yearStart: 2022, yearEnd: 2026 },
  { id: 'mod-ather-450', manufacturerId: 'vm-ather', manufacturerName: 'Ather Energy', name: '450X', vehicleType: 'EV', fuelTypes: ['Electric'], variants: ['2.9 kWh', '3.7 kWh Apex'], yearStart: 2021, yearEnd: 2026 },
];
