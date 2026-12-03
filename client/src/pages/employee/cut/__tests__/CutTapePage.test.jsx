import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import CutTapePage from '../CutTapePage.jsx';

const product = {
  id: 'p1',
  sku: 'MB-VHB-0042',
  name: 'Motobond ProSeries VHB Acrylic Foam Tape 12mm',
  stock: { availableRolls: 1, availableMetres: 100 },
};

const roll = {
  id: 'r1',
  rollCode: 'RL-2026-000001',
  remainingLengthM: 100,
  receivedLengthM: 100,
  status: 'AVAILABLE',
  receivedAt: '2026-11-01T00:00:00.000Z',
};

vi.mock('../../../../features/inventory/index.js', () => ({
  ProductPicker: () => <div>Product picker</div>,
  useProduct: () => ({ data: product }),
  useProductRolls: () => ({ data: [roll], isLoading: false, isSuccess: true, isError: false }),
  useCutRoll: () => ({ mutateAsync: vi.fn() }),
  AdjustRollDialog: () => null,
  DamageRollDialog: () => null,
}));

function renderCut() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <MemoryRouter initialEntries={['/employee/cut?product=p1']}>
          <CutTapePage />
        </MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>,
  );
}

describe('CutTapePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('previews the remaining balance after a valid cut', async () => {
    const user = userEvent.setup();
    renderCut();

    const input = await screen.findByLabelText(/Cut length/);
    await user.type(input, '35');

    expect(await screen.findByText('65 m')).toBeInTheDocument();
    const button = screen.getByRole('button', { name: /Record cut/i });
    expect(button).toBeEnabled();
  });

  it('blocks an over-cut and explains why', async () => {
    const user = userEvent.setup();
    renderCut();

    const input = await screen.findByLabelText(/Cut length/);
    await user.type(input, '101');

    expect(await screen.findByText(/Cut exceeds the remaining length/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Record cut/i })).toBeDisabled();
  });
});
