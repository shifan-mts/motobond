import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import AppRoutes from '../routes.jsx';

function renderShell(path) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
        </MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>,
  );
}

describe('app shell', () => {
  it('renders the employee portal navigation inside its layout', async () => {
    renderShell('/employee/inventory');
    const nav = await screen.findByRole('navigation', { name: 'Employee Portal navigation' });
    expect(within(nav).getByText('Add stock')).toBeInTheDocument();
    expect(within(nav).getByText('Cut tape')).toBeInTheDocument();
    expect(within(nav).getByText('History')).toBeInTheDocument();
  });

  it('renders the admin portal navigation with a different entry set', async () => {
    renderShell('/admin/dashboard');
    const nav = await screen.findByRole('navigation', { name: 'Admin Portal navigation' });
    expect(within(nav).getByText('Dashboard')).toBeInTheDocument();
    expect(within(nav).getByText('Vendors')).toBeInTheDocument();
    expect(within(nav).getByText('Low stock')).toBeInTheDocument();
  });
});