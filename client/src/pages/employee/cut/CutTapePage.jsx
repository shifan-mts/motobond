import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowRight, Scissors } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader.jsx';
import { Card, CardHeader, CardTitle } from '../../../components/ui/Card.jsx';
import { FormField } from '../../../components/ui/FormField.jsx';
import { Input } from '../../../components/ui/Input.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { Textarea } from '../../../components/ui/Textarea.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { EmptyState } from '../../../components/common/EmptyState.jsx';
import { RollProgress } from '../../../components/common/RollProgress.jsx';
import { StatusBadge } from '../../../components/common/StatusBadge.jsx';
import { Seo } from '../../../seo/Seo.jsx';
import { formatDate, formatMetres } from '../../../lib/format.js';
import { usePortalBase } from '../../../lib/hooks.js';
import {
  ProductPicker,
  useCutRoll,
  useProduct,
  useProductRolls,
  AdjustRollDialog,
  DamageRollDialog,
} from '../../../features/inventory/index.js';
import { cutSchema } from '../../../features/inventory/schemas.js';

function trim3(value) {
  return Math.round(value * 1000) / 1000;
}

export default function CutTapePage() {
  const base = usePortalBase();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedRollId, setSelectedRollId] = useState('');
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [damageOpen, setDamageOpen] = useState(false);
  const productApplied = useRef(false);
  const rollApplied = useRef(false);

  const presetProductId = searchParams.get('product');
  const presetRollId = searchParams.get('roll');
  const presetProduct = useProduct(presetProductId, { enabled: Boolean(presetProductId) && !productApplied.current });

  const rollsQuery = useProductRolls(selectedProduct?.id, 'AVAILABLE');
  const rolls = useMemo(() => rollsQuery.data || [], [rollsQuery.data]);
  const selectedRoll = rolls.find((roll) => roll.id === selectedRollId) || null;

  const cut = useCutRoll();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(cutSchema),
    defaultValues: { cutLengthM: '', reference: '', notes: '', performedBy: 'Floor Operator' },
  });

  useEffect(() => {
    if (productApplied.current) return;
    if (presetProduct.data) {
      productApplied.current = true;
      setSelectedProduct(presetProduct.data);
    }
  }, [presetProduct.data]);

  useEffect(() => {
    if (!selectedProduct || rolls.length === 0) return;
    if (!rollApplied.current && presetRollId && rolls.some((roll) => roll.id === presetRollId)) {
      rollApplied.current = true;
      setSelectedRollId(presetRollId);
    }
    if (!selectedRollId) setSelectedRollId(rolls[0].id);
  }, [selectedProduct, rolls, presetRollId, selectedRollId]);

  useEffect(() => {
    if (!selectedProduct) return;
    if (!rollsQuery.isSuccess) return;
    if (selectedRollId && !rolls.some((roll) => roll.id === selectedRollId)) {
      setSelectedRollId(rolls.length ? rolls[0].id : '');
      setValue('cutLengthM', '');
    }
  }, [rollsQuery.isSuccess, rolls, selectedRollId, selectedProduct, setValue]);

  useEffect(() => {
    if (productApplied.current && (presetProductId || presetRollId)) {
      const next = new URLSearchParams(searchParams);
      next.delete('product');
      next.delete('roll');
      setSearchParams(next, { replace: true });
    }
  }, [presetProductId, presetRollId, searchParams, setSearchParams]);

  function handleProductChange(product) {
    setSelectedProduct(product);
    setSelectedRollId('');
    rollApplied.current = false;
    reset({ cutLengthM: '', reference: '', notes: '', performedBy: 'Floor Operator' });
  }

  const cutLength = Number(watch('cutLengthM')) || 0;
  const remaining = selectedRoll ? selectedRoll.remainingLengthM : 0;
  const after = selectedRoll ? Math.max(0, trim3(remaining - cutLength)) : 0;
  const overLimit = selectedRoll && cutLength > remaining;

  async function onSubmit(values) {
    if (!selectedProduct || !selectedRoll) {
      toast.error('Select a product and roll first.');
      return;
    }
    if (values.cutLengthM > selectedRoll.remainingLengthM) {
      setError('cutLengthM', {
        type: 'manual',
        message: `Only ${formatMetres(selectedRoll.remainingLengthM)} remains on ${selectedRoll.rollCode}.`,
      });
      return;
    }
    try {
      const result = await cut.mutateAsync({
        productId: selectedProduct.id,
        rollId: selectedRoll.id,
        cutLengthM: values.cutLengthM,
        ...(values.reference ? { reference: values.reference } : {}),
        ...(values.notes ? { notes: values.notes } : {}),
        ...(values.performedBy ? { performedBy: values.performedBy } : {}),
      });
      toast.success(`Cut recorded on ${result.roll.rollCode}`, {
        description: `${formatMetres(result.transaction.quantityM)} cut · ${formatMetres(result.roll.remainingLengthM)} remaining`,
      });
      reset({ cutLengthM: '', reference: '', notes: '', performedBy: values.performedBy || 'Floor Operator' });
      if (result.roll.status === 'DEPLETED') {
        setSelectedRollId('');
      }
    } catch (error) {
      if (error.details) {
        for (const [field, message] of Object.entries(error.details)) {
          if (field === 'cutLengthM') setError('cutLengthM', { type: 'server', message });
        }
      }
      toast.error(error.message || 'Could not record the cut.');
    }
  }

  return (
    <>
      <Seo title="Cut tape" description="Cut an exact length from a roll." path="/employee/cut" noIndex />
      <PageHeader
        title="Cut tape"
        description="Choose a roll and cut an exact length. Over-cuts beyond the remaining length are rejected."
      />

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <Card>
          <CardHeader>
            <CardTitle>Cut details</CardTitle>
            <span className="chip bg-brand-50 text-brand-700 ring-brand-200">FIFO suggested</span>
          </CardHeader>

          <div className="space-y-5">
            <div>
              <p className="field-label">Product</p>
              <ProductPicker value={selectedProduct} onChange={handleProductChange} disabled={isSubmitting} />
            </div>

            {selectedProduct && rollsQuery.isLoading && (
              <p className="text-sm text-ink-muted">Loading available rolls…</p>
            )}

            {selectedProduct && rollsQuery.isError && (
              <p className="text-sm text-danger">Could not load rolls for this product.</p>
            )}

            {selectedProduct && rollsQuery.isSuccess && rolls.length === 0 && (
              <EmptyState
                icon={<Scissors className="h-5 w-5" aria-hidden="true" />}
                title="No available rolls"
                description="This product has no available stock to cut. Receive a new roll first."
                action={
                  <Link
                    to={`${base}/stock-in?product=${selectedProduct.id}`}
                    className="inline-flex h-8 items-center rounded-lg bg-brand-900 px-3 text-xs font-medium text-white transition hover:bg-brand-800"
                  >
                    Receive stock
                  </Link>
                }
              />
            )}

            {selectedProduct && rolls.length > 0 && (
              <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
                <FormField label="Roll" htmlFor="roll" required hint="Oldest available roll first">
                  <Select
                    id="roll"
                    value={selectedRollId}
                    onChange={(event) => {
                      setSelectedRollId(event.target.value);
                      setValue('cutLengthM', '');
                    }}
                  >
                    {rolls.map((roll) => (
                      <option key={roll.id} value={roll.id}>
                        {roll.rollCode} · {formatMetres(roll.remainingLengthM)} left · received {formatDate(roll.receivedAt)}
                      </option>
                    ))}
                  </Select>
                </FormField>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Cut length" htmlFor="cutLengthM" required error={errors.cutLengthM?.message}>
                    <Input
                      id="cutLengthM"
                      type="number"
                      min="0.001"
                      max={remaining || undefined}
                      step="0.001"
                      suffix="m"
                      invalid={!!errors.cutLengthM || overLimit}
                      {...register('cutLengthM', { valueAsNumber: true })}
                    />
                  </FormField>
                  <FormField label="Reference" htmlFor="reference" error={errors.reference?.message} hint="Order or job number">
                    <Input id="reference" placeholder="Order #402" {...register('reference')} />
                  </FormField>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[0.25, 0.5, 1].map((fraction) => (
                    <button
                      key={fraction}
                      type="button"
                      onClick={() => setValue('cutLengthM', trim3(remaining * fraction), { shouldValidate: true })}
                      className="rounded-lg border border-surface-border px-2.5 py-1 text-xs font-medium text-brand-800 transition hover:bg-brand-50"
                    >
                      {fraction === 1 ? 'Full remaining' : `${fraction * 100}%`}
                    </button>
                  ))}
                </div>

                <FormField label="Notes" htmlFor="cutNotes" error={errors.notes?.message} hint="Optional">
                  <Textarea id="cutNotes" rows={3} placeholder="Job details, customer…" {...register('notes')} />
                </FormField>
                <FormField label="Performed by" htmlFor="cutBy" error={errors.performedBy?.message} hint="Optional">
                  <Input id="cutBy" placeholder="Floor Operator" {...register('performedBy')} />
                </FormField>

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-surface-border pt-4">
                  <Button variant="ghost" onClick={() => reset({ cutLengthM: '', reference: '', notes: '', performedBy: 'Floor Operator' })}>
                    Clear
                  </Button>
                  <Button
                    type="submit"
                    loading={isSubmitting}
                    disabled={!selectedRoll || overLimit}
                    leftIcon={<Scissors className="h-4 w-4" />}
                  >
                    Record cut
                  </Button>
                </div>
              </form>
            )}
          </div>
        </Card>

        <div className="space-y-4">
          {selectedRoll ? (
            <Card>
              <CardHeader>
                <CardTitle>Roll balance</CardTitle>
                <StatusBadge status={selectedRoll.status} />
              </CardHeader>
              <p className="font-mono text-xs text-ink-muted">{selectedRoll.rollCode}</p>
              <p className="mt-3 text-2xl font-semibold tabular-nums text-brand-900">
                {formatMetres(selectedRoll.remainingLengthM)}
              </p>
              <p className="text-xs text-ink-muted">remaining of {formatMetres(selectedRoll.receivedLengthM)}</p>
              <div className="mt-3">
                <RollProgress remainingM={selectedRoll.remainingLengthM} receivedM={selectedRoll.receivedLengthM} />
              </div>
              <dl className="mt-5 space-y-2 border-t border-surface-border pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Cut length</dt>
                  <dd className="font-medium tabular-nums">{formatMetres(cutLength)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">After cut</dt>
                  <dd className={`font-semibold tabular-nums ${overLimit ? 'text-danger' : 'text-brand-900'}`}>
                    {formatMetres(after)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Status after</dt>
                  <dd>
                    <StatusBadge status={after === 0 && cutLength > 0 ? 'DEPLETED' : selectedRoll.status} />
                  </dd>
                </div>
              </dl>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-surface-border pt-4">
                <Button variant="outline" size="sm" onClick={() => setAdjustOpen(true)}>
                  Adjust length
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:bg-red-50"
                  onClick={() => setDamageOpen(true)}
                >
                  Mark damaged
                </Button>
              </div>
              {overLimit && (
                <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-danger">
                  Cut exceeds the remaining length. Reduce the length to continue.
                </p>
              )}
              {!overLimit && cutLength > 0 && (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-emerald-700">
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  This roll will be updated in place.
                </p>
              )}
            </Card>
          ) : (
            <Card>
              <p className="text-sm text-ink-muted">Select a roll to see its remaining balance.</p>
            </Card>
          )}

          {selectedProduct && (
            <div className="rounded-card border border-brand-100 bg-brand-50/60 p-4 text-xs leading-relaxed text-brand-800">
              <p className="font-medium">{selectedProduct.name}</p>
              <p className="mt-1 font-mono text-[11px] text-brand-700">{selectedProduct.sku}</p>
              <p className="mt-2">
                Available: {selectedProduct.stock?.availableRolls} rolls ·{' '}
                {formatMetres(selectedProduct.stock?.availableMetres)}
              </p>
            </div>
          )}
        </div>
      </div>

      <AdjustRollDialog open={adjustOpen} roll={selectedRoll} onClose={() => setAdjustOpen(false)} />
      <DamageRollDialog open={damageOpen} roll={selectedRoll} onClose={() => setDamageOpen(false)} />
    </>
  );
}
