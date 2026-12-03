import { CATEGORIES, CATEGORY_CODES } from '../src/models/constants.js';
import { pick, randFloat, randInt, round2 } from './rng.js';

const CATEGORY_COUNTS = [27, 27, 26, 26, 26, 26, 26, 26];

const SERIES = {
  'Double-Sided Foam': ['FoamTack', 'DuoBond', 'FoamFlex'],
  'VHB Acrylic Foam': ['VHB', 'UltraBond VHB', 'Structural VHB'],
  'Masking & Paint': ['MaskPro', 'PaintEdge', 'CrepeGuard'],
  'Wire Harness': ['HarnessWrap', 'WireTape', 'LoomGuard'],
  'Surface Protection': ['ShieldFilm', 'SurfaceGuard', 'ProTect'],
  'NVH & Acoustic': ['QuietDamp', 'AcoustiFelt', 'NVH Shield'],
  'Thermal & Foil': ['ThermaFoil', 'HeatShield', 'AluBond'],
  'Branding & Graphics': ['PrintBond', 'GraphicTape', 'SignPro'],
};

const BRANDS = ['Motobond', 'Motobond ProSeries', 'Motobond Industrial', 'Motobond AutoLine'];

const WIDTHS = [6, 9, 12, 18, 19, 24, 25, 30, 36, 48];
const THICKNESSES = [0.5, 0.8, 1, 1.1, 1.2, 1.5, 2, 2.5];
const LENGTHS = [20, 25, 30, 33, 45, 50];

const BASE_PRICE = {
  'Double-Sided Foam': 1.8,
  'VHB Acrylic Foam': 3.2,
  'Masking & Paint': 1.2,
  'Wire Harness': 1.6,
  'Surface Protection': 1.4,
  'NVH & Acoustic': 2.4,
  'Thermal & Foil': 2.8,
  'Branding & Graphics': 2.2,
};

export function buildProducts(rng) {
  const products = [];
  const usedNames = new Set();

  CATEGORIES.forEach((category, categoryIndex) => {
    const code = CATEGORY_CODES[category];
    const count = CATEGORY_COUNTS[categoryIndex];

    for (let i = 1; i <= count; i += 1) {
      const widthMm = pick(rng, WIDTHS);
      const thicknessMm = pick(rng, THICKNESSES);
      const standardRollLengthM = pick(rng, LENGTHS);
      const brand = pick(rng, BRANDS);
      const series = pick(rng, SERIES[category]);
      const sku = `MB-${code}-${String(i).padStart(4, '0')}`;

      let name = `${brand} ${series} ${widthMm}mm x ${thicknessMm}mm - ${standardRollLengthM} m`;
      let suffix = 1;
      while (usedNames.has(name.toLowerCase())) {
        suffix += 1;
        name = `${brand} ${series} ${widthMm}mm x ${thicknessMm}mm - ${standardRollLengthM} m (${suffix})`;
      }
      usedNames.add(name.toLowerCase());

      const base = BASE_PRICE[category];
      const purchasePricePerMetre = round2(
        base * (widthMm / 12) * randFloat(rng, 0.8, 1.2) + thicknessMm * 1.5,
      );
      const sellingPricePerMetre = round2(purchasePricePerMetre * randFloat(rng, 1.3, 1.65));
      const minStockM = Math.round(standardRollLengthM * randFloat(rng, 1.5, 4));

      products.push({
        sku,
        name,
        category,
        widthMm,
        thicknessMm,
        brand,
        description: `${series} ${category.toLowerCase()} tape, ${widthMm} mm wide, ${standardRollLengthM} m per roll.`,
        standardRollLengthM,
        purchasePricePerMetre,
        sellingPricePerMetre,
        minStockM,
        isActive: true,
      });
    }
  });

  return products;
}

const VENDOR_NAMES = [
  'Shree Balaji Adhesives',
  'Deccan Tape Traders',
  'Northline Polymers',
  'Sahyadri Industrial Supplies',
  'Kaveri Adhesive House',
  'Punjab Packaging Mart',
  'Gujarat Foam Depot',
  'Chennai Bonding Solutions',
  'Bengaluru Auto Tapes',
  'Rajputana Hardware Co.',
  'Kolkata Sealants & Tapes',
  'Kochi Marine Adhesives',
];

const CONTACTS = [
  ['Rakesh Mehta', 'Pune'],
  ['Suresh Rao', 'Hyderabad'],
  ['Inderjit Singh', 'Ludhiana'],
  ['Vaishali Patil', 'Nashik'],
  ['Kavya Nair', 'Kochi'],
  ['Harpreet Kaur', 'Amritsar'],
  ['Jignesh Shah', 'Ahmedabad'],
  ['Meera Krishnan', 'Chennai'],
  ['Arun Kumar', 'Bengaluru'],
  ['Vikram Shekhawat', 'Jaipur'],
  ['Suman Das', 'Kolkata'],
  ['Thomas Mathew', 'Kochi'],
];

export function buildVendors(rng) {
  return VENDOR_NAMES.map((name, index) => {
    const [contactPerson, city] = CONTACTS[index];
    return {
      name,
      contactPerson,
      email: `vendor${index + 1}@example.com`,
      phone: `+91 9${randInt(rng, 1000, 9999)} ${randInt(rng, 10000, 99999)}`,
      address: `${randInt(rng, 10, 99)}, Industrial Estate, ${city}`,
      gstNumber: `27MOTO${2000 + index}B1Z${index % 10}`,
      notes: 'Sample supplier record.',
      isActive: true,
    };
  });
}
