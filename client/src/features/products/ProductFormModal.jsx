import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button.jsx';
import { FormField } from '../../components/ui/FormField.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Textarea } from '../../components/ui/Textarea.jsx';
import { CATEGORIES } from '../../config/categories.js';
import { useCreateProduct, useUpdateProduct } from './mutations.js';
import {
  PRODUCT_FORM_DEFAULTS,
  productFormSchema,
  toProductFormValues,
  toProductPayload,
} from './schemas.js';

const FORM_ID = 'product-form';

function applyServerErrors(error, setError) {
  const fields = productFormSchema.shape;
  if (error.code === 'DUPLICATE_SKU') {
    setError('sku', { type: 'server', message: 'This SKU already exists. Choose a different one.' });
    return true;
  }
  if (error.details && typeof error.details === 'object') {
    let mapped = false;
    Object.entries(error.details).forEach(([field, message]) => {
      if (Object.prototype.hasOwnProperty.call(fields, field)) {
        setError(field, { type: 'server', message: String(message) });
        mapped = true;
      }
    });
    if (!mapped) {
      setError('root.server', { type: 'server', message: error.message });
    }
    return true;
  }
  return false;
}

export function ProductFormModal({ open, product, onClose }) {
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productFormSchema),
    defaultValues: PRODUCT_FORM_DEFAULTS,
  });

  useEffect(() => {
    if (open) reset(toProductFormValues(product));
  }, [open, product, reset]);

  async function onSubmit(values) {
    const payload = toProductPayload(values);
    try {
      if (product) {
        await update.mutateAsync({ id: product.id, body: payload });
        toast.success('Product updated.');
      } else {
        await create.mutateAsync(payload);
        toast.success('Product created.');
      }
      onClose();
    } catch (error) {
      if (!applyServerErrors(error, setError)) {
        toast.error(error && error.message ? error.message : 'Could not save the product.');
      }
    }
  }

  const pending = isSubmitting || create.isPending || update.isPending;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'Edit product' : 'Add product'}
      description={
        product
          ? 'Changes apply to future receipts and cuts. Existing rolls and history stay unchanged.'
          : 'Create a product in the catalogue before receiving stock against it.'
      }
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} loading={pending}>
            {product ? 'Save changes' : 'Create product'}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {errors.root?.server && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-danger" role="alert">
            {errors.root.server.message}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Product name" htmlFor="product-name" required error={errors.name?.message}>
            <Input
              id="product-name"
              placeholder="Motobond ProSeries VHB Acrylic Foam Tape 12mm"
              invalid={Boolean(errors.name)}
              {...register('name')}
            />
          </FormField>

          <FormField
            label="SKU"
            htmlFor="product-sku"
            required
            hint="Uppercase, e.g. MB-VHB-0042."
            error={errors.sku?.message}
          >
            <Input
              id="product-sku"
              placeholder="MB-VHB-0042"
              className="font-mono uppercase"
              invalid={Boolean(errors.sku)}
              onInput={(event) => {
                event.target.value = event.target.value.toUpperCase();
              }}
              {...register('sku')}
            />
          </FormField>

          <FormField label="Category" htmlFor="product-category" required error={errors.category?.message}>
            <Select id="product-category" invalid={Boolean(errors.category)} {...register('category')}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Brand" htmlFor="product-brand" required error={errors.brand?.message}>
            <Input
              id="product-brand"
              placeholder="Motobond ProSeries"
              invalid={Boolean(errors.brand)}
              {...register('brand')}
            />
          </FormField>

          <FormField label="Width" htmlFor="product-width" required error={errors.widthMm?.message}>
            <Input
              id="product-width"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              suffix="mm"
              invalid={Boolean(errors.widthMm)}
              {...register('widthMm', { valueAsNumber: true })}
            />
          </FormField>

          <FormField label="Thickness" htmlFor="product-thickness" required error={errors.thicknessMm?.message}>
            <Input
              id="product-thickness"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              suffix="mm"
              invalid={Boolean(errors.thicknessMm)}
              {...register('thicknessMm', { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Standard roll length"
            htmlFor="product-roll-length"
            required
            error={errors.standardRollLengthM?.message}
          >
            <Input
              id="product-roll-length"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              suffix="m"
              invalid={Boolean(errors.standardRollLengthM)}
              {...register('standardRollLengthM', { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Minimum stock level"
            htmlFor="product-min-stock"
            required
            hint="Low-stock alerts fire below this many metres."
            error={errors.minStockM?.message}
          >
            <Input
              id="product-min-stock"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              suffix="m"
              invalid={Boolean(errors.minStockM)}
              {...register('minStockM', { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Purchase price"
            htmlFor="product-purchase-price"
            required
            error={errors.purchasePricePerMetre?.message}
          >
            <Input
              id="product-purchase-price"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              suffix="₹/m"
              invalid={Boolean(errors.purchasePricePerMetre)}
              {...register('purchasePricePerMetre', { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Selling price"
            htmlFor="product-selling-price"
            required
            error={errors.sellingPricePerMetre?.message}
          >
            <Input
              id="product-selling-price"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              suffix="₹/m"
              invalid={Boolean(errors.sellingPricePerMetre)}
              {...register('sellingPricePerMetre', { valueAsNumber: true })}
            />
          </FormField>
        </div>

        <FormField
          label="Description"
          htmlFor="product-description"
          hint="Optional, up to 500 characters."
          error={errors.description?.message}
        >
          <Textarea
            id="product-description"
            rows={3}
            placeholder="Adhesive type, backing, typical automotive use…"
            invalid={Boolean(errors.description)}
            {...register('description')}
          />
        </FormField>

        <Controller
          name="isActive"
          control={control}
          render={({ field }) => (
            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-surface-border bg-surface-sunken/50 px-3 py-2.5">
              <input
                type="checkbox"
                checked={field.value}
                onChange={(event) => field.onChange(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-surface-border text-accent-500 focus:ring-accent-500"
              />
              <span className="text-sm">
                <span className="font-medium text-brand-900">Active product</span>
                <span className="mt-0.5 block text-xs text-ink-muted">
                  Inactive products keep their history but cannot receive or cut stock.
                </span>
              </span>
            </label>
          )}
        />
      </form>
    </Modal>
  );
}
