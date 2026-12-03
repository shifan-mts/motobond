import { z } from 'zod';

export const vendorSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
  contactPerson: z.string().trim().max(120).optional(),
  email: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.string().trim().email('Enter a valid email address.').max(160).optional(),
  ),
  phone: z.string().trim().max(40).optional(),
  address: z.string().trim().max(300).optional(),
  gstNumber: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const vendorDefaults = {
  name: '',
  contactPerson: '',
  email: '',
  phone: '',
  address: '',
  gstNumber: '',
  notes: '',
};
