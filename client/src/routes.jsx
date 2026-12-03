import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PublicLayout } from './components/layout/PublicLayout.jsx';
import { PortalLayout } from './components/layout/PortalLayout.jsx';
import { Spinner } from './components/ui/Spinner.jsx';

const LandingPage = lazy(() => import('./pages/landing/index.js').then((m) => ({ default: m.LandingPage })));
const NotFoundPage = lazy(() => import('./pages/landing/index.js').then((m) => ({ default: m.NotFoundPage })));

const InventoryPage = lazy(() => import('./pages/employee/index.js').then((m) => ({ default: m.InventoryPage })));
const StockInPage = lazy(() => import('./pages/employee/index.js').then((m) => ({ default: m.StockInPage })));
const CutTapePage = lazy(() => import('./pages/employee/index.js').then((m) => ({ default: m.CutTapePage })));
const HistoryPage = lazy(() => import('./pages/employee/index.js').then((m) => ({ default: m.HistoryPage })));

const DashboardPage = lazy(() => import('./pages/admin/index.js').then((m) => ({ default: m.DashboardPage })));
const ProductsPage = lazy(() => import('./pages/admin/index.js').then((m) => ({ default: m.ProductsPage })));
const LowStockPage = lazy(() => import('./pages/admin/index.js').then((m) => ({ default: m.LowStockPage })));
const VendorsPage = lazy(() => import('./pages/admin/index.js').then((m) => ({ default: m.VendorsPage })));

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, [pathname, hash]);
  return null;
}

function PageFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex items-center gap-3 text-sm text-ink-muted">
        <Spinner />
        Loading…
      </div>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <>
      <ScrollManager />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/products" element={<LandingPage />} />
            <Route path="/industries" element={<LandingPage />} />
            <Route path="/capabilities" element={<LandingPage />} />
            <Route path="/contact" element={<LandingPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="/employee" element={<PortalLayout portal="employee" />}>
            <Route index element={<Navigate to="/employee/inventory" replace />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="stock-in" element={<StockInPage />} />
            <Route path="cut" element={<CutTapePage />} />
            <Route path="history" element={<HistoryPage />} />
          </Route>

          <Route path="/admin" element={<PortalLayout portal="admin" />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="low-stock" element={<LowStockPage />} />
            <Route path="vendors" element={<VendorsPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="stock-in" element={<StockInPage />} />
            <Route path="cut" element={<CutTapePage />} />
            <Route path="history" element={<HistoryPage />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
