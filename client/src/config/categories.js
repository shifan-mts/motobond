export const CATEGORIES = [
  'Double-Sided Foam',
  'VHB Acrylic Foam',
  'Masking & Paint',
  'Wire Harness',
  'Surface Protection',
  'NVH & Acoustic',
  'Thermal & Foil',
  'Branding & Graphics',
];

export const CATEGORY_META = {
  'Double-Sided Foam': { code: 'DSF', chip: 'bg-sky-50 text-sky-700 ring-sky-200' },
  'VHB Acrylic Foam': { code: 'VHB', chip: 'bg-indigo-50 text-indigo-700 ring-indigo-200' },
  'Masking & Paint': { code: 'MSK', chip: 'bg-amber-50 text-amber-700 ring-amber-200' },
  'Wire Harness': { code: 'WHT', chip: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  'Surface Protection': { code: 'SPF', chip: 'bg-teal-50 text-teal-700 ring-teal-200' },
  'NVH & Acoustic': { code: 'NVH', chip: 'bg-violet-50 text-violet-700 ring-violet-200' },
  'Thermal & Foil': { code: 'THM', chip: 'bg-orange-50 text-orange-700 ring-orange-200' },
  'Branding & Graphics': { code: 'BRD', chip: 'bg-rose-50 text-rose-700 ring-rose-200' },
};

export function categoryChip(category) {
  return (CATEGORY_META[category] && CATEGORY_META[category].chip) || 'bg-slate-100 text-slate-700 ring-slate-200';
}

export function categoryCode(category) {
  return (CATEGORY_META[category] && CATEGORY_META[category].code) || 'GEN';
}
