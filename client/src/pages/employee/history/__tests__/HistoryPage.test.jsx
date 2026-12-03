import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';

const apiGetWithMeta = vi.fn();

vi.mock('../../../../lib/api.js', () => ({
  apiGet: vi.fn(),
  apiGetWithMeta: (...args) => apiGetWithMeta(...args),
  apiPost: vi.fn(),
  ApiError: class ApiError extends Error {},
}));

import HistoryPage from '../HistoryPage.jsx';

const txn = {
  id: 't1',
  transactionCode: 'TXN-2026-000001',
  type: 'CUT',
  product: { id: 'p1', sku: 'MB-VHB-0042', name: 'Motobond ProSeries VHB Acrylic Foam Tape 12mm' },
  rollId: 'r1',
  rollCode: 'RL-2026-000001',
  vendor: null,
  quantityM: 35,
  beforeM: 100,
  afterM: 65,
  unitCost: null,
  reference: 'Order #402',
  notes: '',
  performedBy: 'Floor Operator',
  createdAt: '2026-12-03T09:12:00.000Z',
};

function renderHistory() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <MemoryRouter initialEntries={['/employee/history']}>
          <HistoryPage />
        </MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>,
  );
}

describe('HistoryPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiGetWithMeta.mockResolvedValue({
      data: [txn],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    });
  });

  it('renders movements and an enabled CSV export', async () => {
    renderHistory();
    expect((await screen.findAllByText(txn.product.name)).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Export CSV/i })).toBeEnabled();
  });

  it('combines the type filter into the query params', async () => {
    const user = userEvent.setup();
    renderHistory();
    await screen.findAllByText(txn.product.name);

    await user.selectOptions(screen.getByLabelText(/Filter by movement type/i), 'CUT');

    expect(apiGetWithMeta).toHaveBeenLastCalledWith(
      '/inventory/transactions',
      expect.objectContaining({ type: 'CUT', page: 1 }),
    );
  });
});