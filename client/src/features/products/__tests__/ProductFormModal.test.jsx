import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ProductFormModal } from '../ProductFormModal.jsx';

vi.mock('../../../lib/api.js', () => ({
  apiGet: vi.fn(),
  apiGetWithMeta: vi.fn(),
  apiPost: vi.fn(),
  apiPatch: vi.fn(),
  apiDelete: vi.fn(),
  ApiError: class ApiError extends Error {},
}));

import { apiPost } from '../../../lib/api.js';

function renderModal() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <ProductFormModal open product={null} onClose={() => {}} />
    </QueryClientProvider>,
  );
}

describe('ProductFormModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('blocks submission and shows field errors when required values are missing', async () => {
    const user = userEvent.setup();
    renderModal();

    await user.click(screen.getByRole('button', { name: 'Create product' }));

    expect(await screen.findByText('SKU must be at least 3 characters.')).toBeInTheDocument();
    expect(screen.getByText('Name must be at least 3 characters.')).toBeInTheDocument();
    expect(screen.getByText('Brand is required.')).toBeInTheDocument();
    expect(screen.getByText('Enter the width in mm.')).toBeInTheDocument();
    expect(apiPost).not.toHaveBeenCalled();
  });

  it('upper-cases the SKU while the user types', async () => {
    const user = userEvent.setup();
    renderModal();

    const sku = screen.getByLabelText(/SKU/);
    await user.type(sku, 'mb-vhb-0042');

    expect(sku).toHaveValue('MB-VHB-0042');
  });
});
