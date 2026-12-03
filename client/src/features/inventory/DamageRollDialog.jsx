import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Modal } from '../../components/ui/Modal.jsx';
import { FormField } from '../../components/ui/FormField.jsx';
import { Textarea } from '../../components/ui/Textarea.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { formatMetres } from '../../lib/format.js';
import { useDamageRoll } from './mutations.js';
import { damageSchema } from './schemas.js';

/**
 * Write off a roll as damaged. The remaining length is excluded from stock; a
 * note is required and the server records a DAMAGE ledger row.
 */
export function DamageRollDialog({ open, onClose, roll }) {
  const damage = useDamageRoll();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(damageSchema),
    defaultValues: { notes: '', performedBy: 'Floor Operator' },
  });

  useEffect(() => {
    if (open) reset({ notes: '', performedBy: 'Floor Operator' });
  }, [open, reset]);

  async function onSubmit(values) {
    if (!roll) return;
    try {
      await damage.mutateAsync({
        rollId: roll.id,
        body: { notes: values.notes, ...(values.performedBy ? { performedBy: values.performedBy } : {}) },
      });
      toast.success(`${roll.rollCode} marked damaged`, {
        description: `${formatMetres(roll.remainingLengthM)} written off.`,
      });
      reset();
      onClose();
    } catch (error) {
      if (error.details) {
        for (const [field, message] of Object.entries(error.details)) {
          if (field === 'notes') setError('notes', { type: 'server', message });
        }
      }
      toast.error(error.message || 'Could not mark the roll as damaged.');
    }
  }

  return (
    <Modal
      open={open && Boolean(roll)}
      onClose={onClose}
      title="Mark roll damaged"
      description={roll ? `${roll.rollCode} · ${formatMetres(roll.remainingLengthM)} remaining` : undefined}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="damage-roll-form" variant="danger" loading={isSubmitting}>
            Mark damaged
          </Button>
        </>
      }
    >
      <form id="damage-roll-form" className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-danger">
          The remaining {formatMetres(roll ? roll.remainingLengthM : 0)} will be written off and excluded from available
          stock. This cannot be undone.
        </p>
        <FormField label="Note" htmlFor="damageNotes" required error={errors.notes?.message}>
          <Textarea
            id="damageNotes"
            rows={3}
            placeholder="What happened to this roll?"
            invalid={!!errors.notes}
            {...register('notes')}
          />
        </FormField>
        <FormField label="Performed by" htmlFor="damageBy" error={errors.performedBy?.message} hint="Optional">
          <Input id="damageBy" placeholder="Floor Operator" {...register('performedBy')} />
        </FormField>
      </form>
    </Modal>
  );
}