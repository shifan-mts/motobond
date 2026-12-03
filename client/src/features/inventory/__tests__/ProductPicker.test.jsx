import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const apiGetWithMeta = vi.fn();

vi.mock('../../../lib/api.js', () => ({
  apiGet: vi.fn(),
  apiGetWithMeta: (...args) => apiGetWithMeta(...args),
  apiPost: vi.fn(),
  ApiError: class ApiError extends Error {},
}));

import { ProductPicker } from '../ProductPicker.jsx';

const product = {
  id: 'p1',
  sku: 'MB-VHB-0042',
  name: 'Motobond ProSeries VHB Acrylic Foam Tape 12mm',
  stock: { availableMetres: 118.5 },
};

function renderPicker(onChange) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <ProductPicker value={null} onChange={onChange} />
    </QueryClientProvider>,
  );
}

describe('ProductPicker keyboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiGetWithMeta.mockResolvedValue({ data: [product], meta: { page: 1, limit: 20, total: 1, totalPages: 1 } });
  });

  it('selects the active option with ArrowDown then Enter', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderPicker(onChange);

    const input = screen.getByRole('combobox');
    await user.click(input);
    expect(await screen.findByRole('option')).toBeInTheDocument();

    await user.type(input, '{ArrowDown}{Enter}');

    expect(onChange).toHaveBeenCalledWith(product);
  });
});