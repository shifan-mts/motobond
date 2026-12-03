import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from '../DashboardPage.jsx';
import {
  lowStockFixture,
  movementsFixture,
  summaryFixture,
} from '../../../../features/admin/__fixtures__/dashboard.js';

vi.mock('../../../../lib/api.js', () => ({
  apiGet: vi.fn(),
  apiGetWithMeta: vi.fn(),
  apiPost: vi.fn(),
  apiPatch: vi.fn(),
  apiDelete: vi.fn(),
  ApiError: class ApiError extends Error {},
}));

import { apiGet } from '../../../../lib/api.js';

function mockDashboardApi() {
  apiGet.mockImplementation((path) => {
    if (path === '/dashboard/summary') return Promise.resolve(summaryFixture);
    if (path === '/dashboard/low-stock') return Promise.resolve(lowStockFixture);
    if (path === '/dashboard/recent-movements') return Promise.resolve(movementsFixture);
    return Promise.resolve([]);
  });
}

function renderDashboard() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <DashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDashboardApi();
  });

  it('renders KPI values and the low-stock panel from the API', async () => {
    renderDashboard();

    expect(await screen.findByText('210')).toBeInTheDocument();
    expect(await screen.findByText(/24 products below minimum stock/)).toBeInTheDocument();

    const productNames = await screen.findAllByText('Motobond ProSeries VHB Acrylic Foam Tape 12mm');
    expect(productNames.length).toBeGreaterThan(0);
    expect(screen.getAllByText('Critical').length).toBeGreaterThan(0);

    const receiveLinks = screen
      .getAllByRole('link', { name: /Receive stock/i })
      .map((link) => link.getAttribute('href'));
    expect(receiveLinks).toContain('/admin/stock-in?product=6650aaaaaaaaaaaaaaaaaaaa01');
  });

  it('shows the empty low-stock message when nothing is below minimum', async () => {
    apiGet.mockImplementation((path) => {
      if (path === '/dashboard/summary') return Promise.resolve({ ...summaryFixture, lowStockCount: 0 });
      if (path === '/dashboard/low-stock') return Promise.resolve([]);
      if (path === '/dashboard/recent-movements') return Promise.resolve([]);
      return Promise.resolve([]);
    });

    renderDashboard();

    expect(
      await screen.findByText('All products are above their minimum stock'),
    ).toBeInTheDocument();
  });
});
