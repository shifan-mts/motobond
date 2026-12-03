import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';

const apiGet = vi.fn();
const apiGetWithMeta = vi.fn();
const apiPost = vi.fn();

vi.mock('../../../../lib/api.js', () => ({
  apiGet: (...args) => apiGet(...args),
  apiGetWithMeta: (...args) => apiGetWithMeta(...args),
  apiPost: (...args) => apiPost(...args),
  ApiError: class ApiError extends Error {},
}));

import StockInPage from '../StockInPage.jsx';

const product = {
  id: 'p1',
  sku: 'MB-VHB-0042',
  name: 'Motobond ProSeries VHB Acrylic Foam Tape 12mm',
  category: 'VHB Acrylic Foam',
  standardRollLengthM: 30,
  purchasePricePerMetre: 38.5,
  stock: { availableRolls: 2, availableMetres: 60 },
};

function renderStockIn() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <MemoryRouter initialEntries={['/employee/stock-in?product=p1']}>
          <StockInPage />
        </MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>,
  );
}

describe('StockInPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiGet.mockResolvedValue(product);
    apiGetWithMeta.mockResolvedValue({
      data: [{ id: 'v1', name: 'Shree Balaji Adhesives' }],
      meta: { page: 1, limit: 100, total: 1, totalPages: 1 },
    });
  });

  it('previews rolls × length = total metres and value', async () => {
    const user = userEvent.setup();
    renderStockIn();

    expect((await screen.findAllByText(product.name)).length).toBeGreaterThan(0);

    const rolls = await screen.findByLabelText(/^Rolls/);
    const length = screen.getByLabelText(/Length per roll/);
    await user.clear(rolls);
    await user.type(rolls, '4');
    await user.clear(length);
    await user.type(length, '50');

    expect(await screen.findByText('200 m')).toBeInTheDocument();
    expect(screen.getByText(/₹7,700\.00/)).toBeInTheDocument();
  });

  it('shows a validation error when the vendor is missing', async () => {
    const user = userEvent.setup();
    renderStockIn();

    expect((await screen.findAllByText(product.name)).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /Receive stock/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Select a vendor/i);
    expect(apiPost).not.toHaveBeenCalled();
  });
});