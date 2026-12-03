// Product fixtures shaped exactly like docs/02_CONTRACTS.md section 4.7.
export const productFixture = {
  id: '6650aaaaaaaaaaaaaaaaaaaa01',
  sku: 'MB-VHB-0042',
  name: 'Motobond ProSeries VHB Acrylic Foam Tape 12mm',
  category: 'VHB Acrylic Foam',
  widthMm: 12,
  thicknessMm: 1.1,
  brand: 'Motobond ProSeries',
  description: '',
  standardRollLengthM: 33,
  purchasePricePerMetre: 38.5,
  sellingPricePerMetre: 52,
  minStockM: 200,
  isActive: true,
  stock: { availableRolls: 4, availableMetres: 118.5, isLowStock: true, severity: 'LOW' },
  createdAt: '2026-12-03T08:00:00.000Z',
  updatedAt: '2026-12-03T08:00:00.000Z',
};

export const inactiveProductFixture = {
  ...productFixture,
  id: '6650aaaaaaaaaaaaaaaaaaaa02',
  sku: 'MB-MSK-0018',
  name: 'Motobond ProSeries Masking Tape 24mm',
  category: 'Masking & Paint',
  widthMm: 24,
  thicknessMm: 0.14,
  standardRollLengthM: 50,
  purchasePricePerMetre: 22.4,
  sellingPricePerMetre: 31,
  minStockM: 120,
  isActive: false,
  stock: { availableRolls: 0, availableMetres: 0, isLowStock: false, severity: 'OK' },
};

export const productsFixture = [productFixture, inactiveProductFixture];

export const productsMetaFixture = { page: 1, limit: 20, total: 2, totalPages: 1 };
