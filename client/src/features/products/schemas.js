import { z } from 'zod';
import { CATEGORIES } from '../../config/categories.js';

const numberField = (label) => z.number({ invalid_type_error: `Enter ${label}.` });

export const productFormSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(3, 'SKU must be at least 3 characters.')
    .max(24, 'SKU must be at most 24 characters.')
    .regex(/^[A-Za-z0-9-]+$/, 'Use letters, numbers and dashes only.'),
  name: z
    .string()
    .trim()
    .min(3, 'Name must be at least 3 characters.')
    .max(120, 'Name must be at most 120 characters.'),
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: 'Choose a category.' }) }),
  widthMm: numberField('the width in mm').gt(0, 'Width must be greater than 0.'),
  thicknessMm: numberField('the thickness in mm').gt(0, 'Thickness must be greater than 0.'),
  brand: z
    .string()
    .trim()
    .min(1, 'Brand is required.')
    .max(120, 'Brand must be at most 120 characters.'),
  description: z.string().max(500, 'Description must be at most 500 characters.').optional(),
  standardRollLengthM: numberField('the standard roll length').gt(
    0,
    'Standard roll length must be greater than 0.',
  ),
  purchasePricePerMetre: numberField('the purchase price').min(0, 'Price cannot be negative.'),
  sellingPricePerMetre: numberField('the selling price').min(0, 'Price cannot be negative.'),
  minStockM: numberField('the minimum stock').min(0, 'Minimum stock cannot be negative.'),
  isActive: z.boolean(),
});

export const PRODUCT_FORM_DEFAULTS = {
  sku: '',
  name: '',
  category: CATEGORIES[0],
  widthMm: '',
  thicknessMm: '',
  brand: '',
  description: '',
  standardRollLengthM: '',
  purchasePricePerMetre: '',
  sellingPricePerMetre: '',
  minStockM: '',
  isActive: true,
};

export function toProductFormValues(product) {
  if (!product) return PRODUCT_FORM_DEFAULTS;
  return {
    sku: product.sku || '',
    name: product.name || '',
    category: product.category || CATEGORIES[0],
    widthMm: product.widthMm ?? '',
    thicknessMm: product.thicknessMm ?? '',
    brand: product.brand || '',
    description: product.description || '',
    standardRollLengthM: product.standardRollLengthM ?? '',
    purchasePricePerMetre: product.purchasePricePerMetre ?? '',
    sellingPricePerMetre: product.sellingPricePerMetre ?? '',
    minStockM: product.minStockM ?? '',
    isActive: product.isActive !== false,
  };
}

export function toProductPayload(values) {
  return {
    sku: values.sku.trim().toUpperCase(),
    name: values.name.trim(),
    category: values.category,
    widthMm: values.widthMm,
    thicknessMm: values.thicknessMm,
    brand: values.brand.trim(),
    description: (values.description || '').trim(),
    standardRollLengthM: values.standardRollLengthM,
    purchasePricePerMetre: values.purchasePricePerMetre,
    sellingPricePerMetre: values.sellingPricePerMetre,
    minStockM: values.minStockM,
    isActive: Boolean(values.isActive),
  };
}
