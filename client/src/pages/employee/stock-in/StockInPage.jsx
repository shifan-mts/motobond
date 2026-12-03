import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Calculator, CheckCircle2, PackagePlus } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader.jsx';
import { Card, CardHeader, CardTitle } from '../../../components/ui/Card.jsx';
import { FormField } from '../../../components/ui/FormField.jsx';
import { Input } from '../../../components/ui/Input.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { Textarea } from '../../../components/ui/Textarea.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Seo } from '../../../seo/Seo.jsx';
import { formatINR, formatMetres, formatNumber } from '../../../lib/format.js';
import { usePortalBase } from '../../../lib/hooks.js';
import { ProductPicker, useCreateReceipt, useProduct, useVendors } from '../../../features/inventory/index.js';
import { stockInSchema } from '../../../features/inventory/schemas.js';

function todayInput() {
  return new Date().toISOString().slice(0, 10);
}

export default function StockInPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const presetId = searchParams.get('product');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [lastResult, setLastResult] = useState(null);
  const presetApplied = useRef(false);
  const base = usePortalBase();

  const presetQuery = useProduct(presetId, { enabled: Boolean(presetId) && !presetApplied.current });
  const vendorsQuery = useVendors({ status: 'active', limit: 100 });
  const receipt = useCreateReceipt();

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(stockInSchema),
    defaultValues: {
      productId: '',
      vendorId: '',
      rollsCount: 1,
      lengthPerRollM: 30,
      purchasePricePerMetre: undefined,
      purchaseReference: '',
      batchNumber: '',
      receivedAt: todayInput(),
      notes: '',
      performedBy: 'Floor Operator',
    },
  });

  useEffect(() => {
    if (presetApplied.current) return;
    if (presetQuery.data) {
      presetApplied.current = true;
      setSelectedProduct(presetQuery.data);
      setValue('productId', presetQuery.data.id, { shouldValidate: true });
      setValue('lengthPerRollM', presetQuery.data.standardRollLengthM);
      const next = new URLSearchParams(searchParams);
      next.delete('product');
      setSearchParams(next, { replace: true });
    }
  }, [presetQuery.data, searchParams, setSearchParams, setValue]);

  const rollsCount = watch('rollsCount');
  const lengthPerRollM = watch('lengthPerRollM');
  const price = watch('purchasePricePerMetre');

  const preview = useMemo(() => {
    const count = Number(rollsCount) || 0;
    const length = Number(lengthPerRollM) || 0;
    const unitPrice =
      price === undefined || price === null || Number.isNaN(Number(price))
        ? selectedProduct?.purchasePricePerMetre || 0
        : Number(price);
    const totalLength = count * length;
    return {
      count,
      totalLength,
      unitPrice,
      estimatedValue: totalLength * unitPrice,
    };
  }, [rollsCount, lengthPerRollM, price, selectedProduct]);

  function handleProductChange(product) {
    setSelectedProduct(product);
    setValue('productId', product ? product.id : '', { shouldValidate: true });
    if (product) setValue('lengthPerRollM', product.standardRollLengthM, { shouldValidate: true });
  }

  async function onSubmit(values) {
    if (!selectedProduct) {
      setError('productId', { type: 'manual', message: 'Select a product.' });
      return;
    }
    try {
      const payload = {
        productId: selectedProduct.id,
        vendorId: values.vendorId,
        rollsCount: values.rollsCount,
        lengthPerRollM: values.lengthPerRollM,
        receivedAt: new Date(`${values.receivedAt}T09:00:00`).toISOString(),
        ...(values.purchasePricePerMetre !== undefined
          ? { purchasePricePerMetre: values.purchasePricePerMetre }
          : {}),
        ...(values.purchaseReference ? { purchaseReference: values.purchaseReference } : {}),
        ...(values.batchNumber ? { batchNumber: values.batchNumber } : {}),
        ...(values.notes ? { notes: values.notes } : {}),
        ...(values.performedBy ? { performedBy: values.performedBy } : {}),
      };
      const result = await receipt.mutateAsync(payload);
      const codes = result.rolls.map((roll) => roll.rollCode);
      setLastResult({ codes, productName: selectedProduct.name, count: result.rolls.length });
      toast.success(
        `${result.rolls.length} roll${result.rolls.length === 1 ? '' : 's'} received`,
        { description: codes.slice(0, 3).join(', ') + (codes.length > 3 ? ` +${codes.length - 3} more` : '') },
      );
      reset({
        productId: '',
        vendorId: '',
        rollsCount: 1,
        lengthPerRollM: 30,
        purchasePricePerMetre: undefined,
        purchaseReference: '',
        batchNumber: '',
        receivedAt: todayInput(),
        notes: '',
        performedBy: 'Floor Operator',
      });
      setSelectedProduct(null);
    } catch (error) {
      if (error.details) {
        for (const [field, message] of Object.entries(error.details)) {
          if (field === 'productId' || field === 'vendorId' || field === 'lengthPerRollM' || field === 'rollsCount') {
            setError(field, { type: 'server', message });
          }
        }
      }
      toast.error(error.message || 'Could not record the receipt.');
    }
  }

  const vendors = (vendorsQuery.data && vendorsQuery.data.data) || [];

  return (
    <>
      <Seo title="Add stock" description="Receive rolls into inventory." path="/employee/stock-in" noIndex />
      <PageHeader
        title="Add stock"
        description="Receive one or more rolls of a product from a vendor. Each roll gets its own ID and ledger receipt."
      />

      {lastResult && (
        <Card className="mb-6 border-emerald-200 bg-emerald-50/50">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-success">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-brand-900">
                {lastResult.count} roll{lastResult.count === 1 ? '' : 's'} added to {lastResult.productName}
              </p>
              <p className="mt-1 break-words font-mono text-xs text-ink-muted">{lastResult.codes.join(', ')}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => setLastResult(null)}>
                  Add more
                </Button>
                <Link
                  to={`${base}/inventory`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-surface-border bg-white px-3 text-xs font-medium text-brand-900 transition hover:bg-brand-50"
                >
                  View inventory
                </Link>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLastResult(null)}
              className="rounded-lg p-1 text-ink-muted transition hover:bg-white hover:text-brand-900"
              aria-label="Dismiss receipt summary"
            >
              ×
            </button>
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <Card>
          <CardHeader>
            <CardTitle>Receipt details</CardTitle>
            <span className="chip bg-brand-50 text-brand-700 ring-brand-200">Roll-level</span>
          </CardHeader>
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div>
              <p className="field-label">Product</p>
              <ProductPicker value={selectedProduct} onChange={handleProductChange} disabled={isSubmitting} />
              {errors.productId && (
                <p className="mt-1 text-xs font-medium text-danger" role="alert">
                  {errors.productId.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Vendor" htmlFor="vendor" required error={errors.vendorId?.message}>
                <Select id="vendor" invalid={!!errors.vendorId} disabled={vendorsQuery.isLoading} {...register('vendorId')}>
                  <option value="">{vendorsQuery.isLoading ? 'Loading vendors…' : 'Select a vendor'}</option>
                  {vendors.map((vendor) => (
                    <option key={vendor.id} value={vendor.id}>
                      {vendor.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField
                label="Purchase reference"
                htmlFor="purchaseReference"
                error={errors.purchaseReference?.message}
                hint="Invoice or PO number"
              >
                <Input id="purchaseReference" placeholder="INV-1042" {...register('purchaseReference')} />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <FormField label="Rolls" htmlFor="rollsCount" required error={errors.rollsCount?.message}>
                <Input
                  id="rollsCount"
                  type="number"
                  min="1"
                  max="200"
                  step="1"
                  invalid={!!errors.rollsCount}
                  {...register('rollsCount', { valueAsNumber: true })}
                />
              </FormField>
              <FormField label="Length per roll" htmlFor="lengthPerRollM" required error={errors.lengthPerRollM?.message}>
                <Input
                  id="lengthPerRollM"
                  type="number"
                  min="0.001"
                  step="0.001"
                  suffix="m"
                  invalid={!!errors.lengthPerRollM}
                  {...register('lengthPerRollM', { valueAsNumber: true })}
                />
              </FormField>
              <FormField
                label="Purchase price"
                htmlFor="purchasePricePerMetre"
                error={errors.purchasePricePerMetre?.message}
                hint="Blank uses product price"
              >
                <Input
                  id="purchasePricePerMetre"
                  type="number"
                  min="0"
                  step="0.01"
                  suffix="₹/m"
                  invalid={!!errors.purchasePricePerMetre}
                  placeholder={selectedProduct ? String(selectedProduct.purchasePricePerMetre) : '0.00'}
                  {...register('purchasePricePerMetre', {
                    setValueAs: (value) => (value === '' ? undefined : Number(value)),
                  })}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Batch number" htmlFor="batchNumber" error={errors.batchNumber?.message} hint="Optional">
                <Input id="batchNumber" placeholder="B-2611" {...register('batchNumber')} />
              </FormField>
              <FormField label="Received on" htmlFor="receivedAt" required error={errors.receivedAt?.message}>
                <Input id="receivedAt" type="date" invalid={!!errors.receivedAt} {...register('receivedAt')} />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Notes" htmlFor="notes" error={errors.notes?.message} hint="Optional">
                <Textarea id="notes" rows={3} placeholder="Condition, delivery note…" {...register('notes')} />
              </FormField>
              <FormField label="Performed by" htmlFor="performedBy" error={errors.performedBy?.message} hint="Optional">
                <Input id="performedBy" placeholder="Floor Operator" {...register('performedBy')} />
              </FormField>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-surface-border pt-4">
              <Button
                variant="ghost"
                onClick={() => {
                  reset();
                  setSelectedProduct(null);
                }}
                disabled={isSubmitting}
              >
                Clear
              </Button>
              <Button type="submit" loading={isSubmitting} leftIcon={<PackagePlus className="h-4 w-4" />}>
                Receive stock
              </Button>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Receipt preview</CardTitle>
              <Calculator className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            </CardHeader>
            {selectedProduct ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-brand-900">{selectedProduct.name}</p>
                  <p className="font-mono text-xs text-ink-muted">{selectedProduct.sku}</p>
                  <p className="mt-1 text-xs text-ink-muted">{selectedProduct.category}</p>
                </div>
                <dl className="space-y-2 rounded-xl bg-surface-sunken/70 p-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Rolls</dt>
                    <dd className="font-medium tabular-nums">{preview.count}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Total length</dt>
                    <dd className="font-medium tabular-nums">{formatMetres(preview.totalLength)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Unit price</dt>
                    <dd className="font-medium tabular-nums">{formatINR(preview.unitPrice)}/m</dd>
                  </div>
                  <div className="flex justify-between border-t border-surface-border pt-2">
                    <dt className="font-medium text-brand-900">Estimated value</dt>
                    <dd className="font-semibold tabular-nums text-brand-900">{formatINR(preview.estimatedValue)}</dd>
                  </div>
                </dl>
                <p className="text-xs text-ink-muted">
                  Current stock: {formatNumber(selectedProduct.stock?.availableRolls)} rolls ·{' '}
                  {formatMetres(selectedProduct.stock?.availableMetres)}
                </p>
              </div>
            ) : (
              <p className="text-sm text-ink-muted">Select a product to preview the receipt totals.</p>
            )}
          </Card>
          <div className="rounded-card border border-brand-100 bg-brand-50/60 p-4 text-xs leading-relaxed text-brand-800">
            Each roll is created with a unique code and a RECEIPT entry in the ledger. Totals recompute from rolls
            immediately.
          </div>
        </div>
      </div>
    </>
  );
}
