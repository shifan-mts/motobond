import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { CheckCircle2, Send } from 'lucide-react';
import { CATEGORIES } from '../../config/categories.js';
import { apiPost } from '../../lib/api.js';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Textarea } from '../../components/ui/Textarea.jsx';
import { FormField } from '../../components/ui/FormField.jsx';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(120, 'Name is too long.'),
  email: z.string().trim().email('Enter a valid email address.').max(160),
  phone: z.string().trim().max(40, 'Phone is too long.').optional(),
  company: z.string().trim().max(160, 'Company name is too long.').optional(),
  message: z.string().trim().min(5, 'Tell us a little about your requirement.').max(2000),
  productInterest: z.string().optional(),
});

export function EnquiryForm() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', phone: '', company: '', message: '', productInterest: '' },
  });

  async function onSubmit(values) {
    try {
      await apiPost('/enquiries', values);
      toast.success('Enquiry received. Our team will be in touch.');
      reset();
      setSubmitted(true);
    } catch (error) {
      if (error.details) {
        for (const [field, message] of Object.entries(error.details)) {
          if (field in schema.shape) setError(field, { type: 'server', message });
        }
      }
      toast.error(error.message || 'Could not send your enquiry. Please try again.');
    }
  }

  if (submitted) {
    return (
      <div className="rounded-card border border-emerald-200 bg-emerald-50/60 p-6 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" aria-hidden="true" />
        <h3 className="mt-3 text-sm font-semibold text-brand-900">Enquiry received</h3>
        <p className="mt-1 text-sm text-ink-muted">
          Thank you. Our team will review your requirement and respond shortly.
        </p>
        <Button variant="outline" size="sm" className="mt-4" onClick={() => setSubmitted(false)}>
          Send another enquiry
        </Button>
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Full name" htmlFor="enquiry-name" required error={errors.name?.message}>
          <Input id="enquiry-name" invalid={!!errors.name} autoComplete="name" {...register('name')} />
        </FormField>
        <FormField label="Work email" htmlFor="enquiry-email" required error={errors.email?.message}>
          <Input id="enquiry-email" type="email" invalid={!!errors.email} autoComplete="email" {...register('email')} />
        </FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Phone" htmlFor="enquiry-phone" error={errors.phone?.message} hint="Optional">
          <Input id="enquiry-phone" invalid={!!errors.phone} autoComplete="tel" {...register('phone')} />
        </FormField>
        <FormField label="Company" htmlFor="enquiry-company" error={errors.company?.message} hint="Optional">
          <Input id="enquiry-company" invalid={!!errors.company} autoComplete="organization" {...register('company')} />
        </FormField>
      </div>
      <FormField label="Product interest" htmlFor="enquiry-product" hint="Optional">
        <Select id="enquiry-product" {...register('productInterest')}>
          <option value="">Not sure yet</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField label="Requirement" htmlFor="enquiry-message" required error={errors.message?.message}>
        <Textarea
          id="enquiry-message"
          rows={5}
          invalid={!!errors.message}
          placeholder="Application, width, thickness, expected volume…"
          {...register('message')}
        />
      </FormField>
      <Button type="submit" loading={isSubmitting} leftIcon={<Send className="h-4 w-4" />} className="w-full sm:w-auto">
        Send enquiry
      </Button>
    </form>
  );
}
