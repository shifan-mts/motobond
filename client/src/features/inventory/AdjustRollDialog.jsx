import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowRight } from 'lucide-react';
import { Modal } from '../../components/ui/Modal.jsx';
import { FormField } from '../../components/ui/FormField.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Textarea } from '../../components/ui/Textarea.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { formatMetres } from '../../lib/format.js';
import { useAdjustRoll } from './mutations.js';
import { makeAdjustSchema } from './schemas.js';

/**
 * Inventory correction: set a roll's remaining length to an exact value.
 * 0 depletes the roll. The server is the only authority; 409/422 are mapped
 * back onto the form and the number is never clamped for the user.
 */
export function AdjustRollDialog({ open, onClose, roll }) {
  const adjust = useAdjustRoll();
  const received = roll ? roll.receivedLengthM : 0;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(makeAdjustSchema(received)),
    defaultValues: { newRemainingM: roll ? roll.remainingLengthM : 0, reason: '', performedBy: 'Floor Operator' },
  });

  useEffect(() => {
    if (open && roll) reset({ newRemainingM: roll.remainingLengthM, reason: '', performedBy: 'Floor Operator' });
  }, [open, roll, reset]);

  const newRemaining = Number(watch('newRemainingM')) || 0;
  const depletes = newRemaining <= 0;

  async function onSubmit(values) {
    if (!roll) return;
    try {
      await adjust.mutateAsync({
        rollId: roll.id,
        body: {
          newRemainingM: values.newRemainingM,
          reason: values.reason,
          ...(values.performedBy ? { performedBy: values.performedBy } : {}),
        },
      });
      toast.success(`Length adjusted on ${roll.rollCode}`, {
        description: `${formatMetres(roll.remainingLengthM)} → ${formatMetres(values.newRemainingM)}`,
      });
      reset();
      onClose();
    } catch (error) {
      if (error.details) {
        for (const [field, message] of Object.entries(error.details)) {
          if (field === 'newRemainingM' || field === 'reason') setError(field, { type: 'server', message });
        }
      }
      toast.error(error.message || 'Could not adjust the roll.');
    }
  }

  return (
    <Modal
      open={open && Boolean(roll)}
      onClose={onClose}
      title="Adjust roll length"
      description={roll ? `${roll.rollCode} · received ${formatMetres(received)}` : undefined}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="adjust-roll-form" loading={isSubmitting}>
            Save adjustment
          </Button>
        </>
      }
    >
      <form id="adjust-roll-form" className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField
          label="New remaining length"
          htmlFor="newRemainingM"
          required
          error={errors.newRemainingM?.message}
          hint={`0 to ${formatMetres(received)}`}
        >
          <Input
            id="newRemainingM"
            type="number"
            min="0"
            max={received || undefined}
            step="0.001"
            suffix="m"
            invalid={!!errors.newRemainingM}
            {...register('newRemainingM', { valueAsNumber: true })}
          />
        </FormField>

        <div className="rounded-xl bg-surface-sunken/70 p-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-ink-muted">Before</span>
            <span className="font-medium tabular-nums text-brand-900">{formatMetres(roll ? roll.remainingLengthM : 0)}</span>
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-ink-muted">After</span>
            <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-brand-900">
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              {formatMetres(newRemaining)}
            </span>
          </div>
          {depletes && (
            <p className="mt-2 text-xs font-medium text-danger">Setting 0 will deplete this roll and remove it from available stock.</p>
          )}
        </div>

        <FormField label="Reason" htmlFor="reason" required error={errors.reason?.message}>
          <Textarea id="reason" rows={3} placeholder="Why is the length being corrected?" invalid={!!errors.reason} {...register('reason')} />
        </FormField>
        <FormField label="Performed by" htmlFor="adjustBy" error={errors.performedBy?.message} hint="Optional">
          <Input id="adjustBy" placeholder="Floor Operator" {...register('performedBy')} />
        </FormField>
      </form>
    </Modal>
  );
}