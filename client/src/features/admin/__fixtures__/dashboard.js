// Dashboard fixtures shaped exactly like docs/02_CONTRACTS.md section 4.5.
export const summaryFixture = {
  totalProducts: 210,
  totalAvailableRolls: 612,
  totalAvailableMetres: 18432.5,
  inventoryValue: 712345.75,
  lowStockCount: 24,
  depletedRolls: 40,
  damagedRolls: 10,
};

export const lowStockFixture = [
  {
    productId: '6650aaaaaaaaaaaaaaaaaaaa01',
    sku: 'MB-VHB-0042',
    name: 'Motobond ProSeries VHB Acrylic Foam Tape 12mm',
    category: 'VHB Acrylic Foam',
    availableRolls: 1,
    availableMetres: 12.5,
    minStockM: 200,
    shortfallM: 187.5,
    severity: 'CRITICAL',
  },
  {
    productId: '6650aaaaaaaaaaaaaaaaaaaa02',
    sku: 'MB-MSK-0018',
    name: 'Motobond ProSeries Masking Tape 24mm',
    category: 'Masking & Paint',
    availableRolls: 2,
    availableMetres: 95,
    minStockM: 120,
    shortfallM: 25,
    severity: 'LOW',
  },
];

export const movementsFixture = [
  {
    id: '6650bbbbbbbbbbbbbbbbbbbb01',
    transactionCode: 'TXN-2026-001203',
    type: 'CUT',
    product: { id: '6650aaaaaaaaaaaaaaaaaaaa01', sku: 'MB-VHB-0042', name: 'Motobond ProSeries VHB Acrylic Foam Tape 12mm' },
    rollId: '6650cccccccccccccccccccc01',
    rollCode: 'RL-2026-000842',
    vendor: null,
    quantityM: 35,
    beforeM: 100,
    afterM: 65,
    unitCost: null,
    reference: 'Order #402',
    notes: '',
    performedBy: 'Floor Operator',
    createdAt: '2026-12-03T09:12:00.000Z',
  },
  {
    id: '6650bbbbbbbbbbbbbbbbbbbb02',
    transactionCode: 'TXN-2026-001202',
    type: 'RECEIPT',
    product: { id: '6650aaaaaaaaaaaaaaaaaaaa02', sku: 'MB-MSK-0018', name: 'Motobond ProSeries Masking Tape 24mm' },
    rollId: '6650cccccccccccccccccccc02',
    rollCode: 'RL-2026-000841',
    vendor: { id: '6650dddddddddddddddddddd01', name: 'Shree Balaji Adhesives' },
    quantityM: 50,
    beforeM: 0,
    afterM: 50,
    unitCost: 22.4,
    reference: 'INV-1042',
    notes: '',
    performedBy: 'Floor Operator',
    createdAt: '2026-12-03T08:40:00.000Z',
  },
];

export const stockByCategoryFixture = [
  { category: 'VHB Acrylic Foam', products: 26, availableRolls: 48, availableMetres: 1520.5 },
  { category: 'Masking & Paint', products: 26, availableRolls: 61, availableMetres: 2210 },
];

export const movementTrendFixture = [
  { date: '2026-12-01', receivedM: 250, cutM: 120 },
  { date: '2026-12-02', receivedM: 0, cutM: 90 },
  { date: '2026-12-03', receivedM: 150, cutM: 65 },
];
