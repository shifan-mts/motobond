// Sample company details. Confirm every value with Motobond Industries before launch.
export const company = {
  name: 'Motobond Industries',
  tagline: 'Automotive adhesive tapes, engineered for the line.',
  shortDescription:
    'We manufacture and supply premium automotive adhesive tapes — VHB acrylic foam, double-sided foam, masking, wire-harness, NVH and thermal tapes — with roll-level traceability from receipt to cut.',
  sampleNotice: 'Contact details below are sample values and must be confirmed before launch.',
  contact: {
    email: 'hello@motobond.example',
    phone: '+91 90000 00000',
    sales: 'sales@motobond.example',
    address: 'Industrial Estate, Pune, Maharashtra, India',
    hours: 'Mon–Sat, 9:00–18:00 IST',
  },
  stats: [
    { label: 'Tape categories', value: '8' },
    { label: 'Roll-level tracking', value: '100%' },
    { label: 'Cut accuracy', value: '1 mm' },
    { label: 'Movement history', value: 'Complete' },
  ],
  industries: [
    { name: 'Passenger vehicles', detail: 'Trim, emblems, sensor mounts and interior bonding.' },
    { name: 'Commercial vehicles', detail: 'Body panels, wire routing and NVH damping.' },
    { name: 'EV assembly', detail: 'Battery-pack sealing, thermal barriers and lightweight bonding.' },
    { name: 'Auto components', detail: 'Harness wrapping, masking and surface protection.' },
  ],
  capabilities: [
    { title: 'Roll-level inventory', detail: 'Every roll has a unique ID and its own remaining length.' },
    { title: 'Precision cutting', detail: 'Cut any length up to the remaining stock, rejected beyond it.' },
    { title: 'Full traceability', detail: 'Receipts, cuts, adjustments and damage are recorded forever.' },
    { title: 'Low-stock control', detail: 'Thresholds per product with automatic LOW and CRITICAL alerts.' },
  ],
  process: [
    { step: '01', title: 'Receive', detail: 'Log rolls with vendor, invoice and cost per metre.' },
    { step: '02', title: 'Store', detail: 'Track each roll individually with its own balance.' },
    { step: '03', title: 'Cut', detail: 'Cut exact lengths and update the same roll instantly.' },
    { step: '04', title: 'Trace', detail: 'Review every movement in a permanent ledger.' },
  ],
};
