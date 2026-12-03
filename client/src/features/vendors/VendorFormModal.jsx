import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Modal } from '../../components/ui/Modal.jsx';
import { FormField } from '../../components/ui/FormField.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Textarea } from '../../components/ui/Textarea.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { vendorDefaults, vendorSchema } from './schema.js';
import { useCreateVendor, useUpdateVendor } from './mutations.js';

function toDefaults(vendor) {
  if (!vendor) return { ...vendorDefaults };
  return {
    name: vendor.name,
    contactPerson: vendor.contactPerson || '',
    email: vendor.email || '',
    phone: vendor.phone || '',
    address: vendor.address || '',
    gstNumber: vendor.gstNumber || '',
    notes: vendor.notes || '',
  };
}

const SERVER_FIELDS = ['name', 'contactPerson', 'email', 'phone', 'address', 'gstNumber', 'notes'];

function clean(values) {
  const payload = {};
  for (const [key, value] of Object.entries(values)) {
    if (value === '' || value === undefined) continue;
    payload[key] = typeof value === 'string' ? value.trim() : value;
  }
  return payload;
}

export function VendorFormModal({ open, onClose, vendor = null }) {
  const create = useCreateVendor();
  const update = useUpdateVendor();
  const editing = Boolean(vendor);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(vendorSchema), defaultValues: toDefaults(vendor) });

  useEffect(() => {
    if (open) reset(toDefaults(vendor));
  }, [open, vendor, reset]);

  async function onSubmit(values) {
    try {
      if (editing) {
        await update.mutateAsync({ id: vendor.id, body: clean(values) });
        toast.success('Vendor updated');
      } else {
        await create.mutateAsync(clean(values));
        toast.success('Vendor created');
      }
      onClose();
    } catch (error) {
      if (error.details) {
        for (const [field, message] of Object.entries(error.details)) {
          if (SERVER_FIELDS.includes(field)) setError(field, { type: 'server', message });
        }
      }
      toast.error(error.message || 'Could not save the vendor.');
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit vendor' : 'Create vendor'}
      description={editing ? 'Update supplier contact details.' : 'Add a supplier that can receive stock.'}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="vendor-form" loading={isSubmitting}>
            {editing ? 'Save changes' : 'Create vendor'}
          </Button>
        </>
      }
    >
      <form id="vendor-form" className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Vendor name" htmlFor="vendor-name" required error={errors.name?.message}>
            <Input id="vendor-name" invalid={!!errors.name} placeholder="Shree Balaji Adhesives" {...register('name')} />
          </FormField>
          <FormField label="Contact person" htmlFor="vendor-contact" error={errors.contactPerson?.message} hint="Optional">
            <Input id="vendor-contact" placeholder="Rakesh Mehta" {...register('contactPerson')} />
          </FormField>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Email" htmlFor="vendor-email" error={errors.email?.message} hint="Optional">
            <Input id="vendor-email" type="email" invalid={!!errors.email} placeholder="sales@vendor.example.com" {...register('email')} />
          </FormField>
          <FormField label="Phone" htmlFor="vendor-phone" error={errors.phone?.message} hint="Optional">
            <Input id="vendor-phone" placeholder="+91 90000 00000" {...register('phone')} />
          </FormField>
        </div>
        <div className="grid gap-4 sm:grid-cols-[1.6fr_0.8fr]">
          <FormField label="Address" htmlFor="vendor-address" error={errors.address?.message} hint="Optional">
            <Input id="vendor-address" placeholder="Industrial Estate, Pune" {...register('address')} />
          </FormField>
          <FormField label="GST number" htmlFor="vendor-gst" error={errors.gstNumber?.message} hint="Optional">
            <Input id="vendor-gst" placeholder="27AAAAA0000A1Z5" {...register('gstNumber')} />
          </FormField>
        </div>
        <FormField label="Notes" htmlFor="vendor-notes" error={errors.notes?.message} hint="Optional">
          <Textarea id="vendor-notes" rows={3} placeholder="Lead time, payment terms…" {...register('notes')} />
        </FormField>
      </form>
    </Modal>
  );
}
