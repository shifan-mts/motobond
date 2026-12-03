# Motobond IMS: Frozen Contracts v1.1

> Single source of truth for every boundary between agents: data model, REST API, client conventions, UI-kit props, routes and file ownership hooks.
> **Only the manager edits this file.** Agents request changes in their own `STATUS/<id>.md`.
> Language: **JavaScript (ESM)** on both sides. Runtime validation with **zod** at API boundaries. No TypeScript.

## 0. Conventions

| Topic | Rule |
|---|---|
| Company name | **Motobond Industries** everywhere. The PRD names one other company that must never appear in this repo (see `AGENTS.md`). |
| Base URL | `/api` (dev: Vite proxies to `http://localhost:5000`; prod: same origin) |
| Success envelope | `{ "success": true, "data": <any>, "meta"?: { "page", "limit", "total", "totalPages" } }` |
| Error envelope | `{ "success": false, "error": { "code": "STRING", "message": "Human readable", "details"?: { "<field>": "msg" } } }` |
| Status codes | `200` ok, `201` created, `400` malformed id/JSON, `404` not found, `409` business conflict (duplicate, over-cut, not available), `422` field validation, `429` rate limited, `500` unexpected |
| IDs | Mongo `_id` is exposed as string field **`id`**. `_id` and `__v` never leave the API. |
| Lengths | API speaks **metres** (number, max 3 decimals). The database stores **integer millimetres** (`*Mm`). Conversion lives only in `server/src/utils/units.js`. |
| Money | Indian rupees (₹), number with max 2 decimals. Format with `en-IN` / `INR` on the client. |
| Dates | ISO 8601 UTC strings in the API. Display in local time with `formatDateTime`. |
| Pagination | `page` (default 1) and `limit` (default 20, max 100). Always returns `meta`. |
| Case | JSON keys `camelCase`. Enums `UPPER_SNAKE` (statuses, types) or Title Case (categories). |

### Error codes (stable)

`VALIDATION_ERROR` (422) · `INVALID_ID` (400) · `NOT_FOUND` (404) · `DUPLICATE_SKU` (409) · `DUPLICATE_NAME` (409) · `PRODUCT_INACTIVE` (409) · `VENDOR_INACTIVE` (409) · `ROLL_NOT_AVAILABLE` (409) · `ROLL_PRODUCT_MISMATCH` (409) · `INSUFFICIENT_ROLL_LENGTH` (409) · `RATE_LIMITED` (429) · `INTERNAL_ERROR` (500)

## 1. Enums

```js
export const CATEGORIES = [
  'Double-Sided Foam', 'VHB Acrylic Foam', 'Masking & Paint', 'Wire Harness',
  'Surface Protection', 'NVH & Acoustic', 'Thermal & Foil', 'Branding & Graphics',
];
export const ROLL_STATUS = ['AVAILABLE', 'DEPLETED', 'DAMAGED'];
export const TXN_TYPE = ['RECEIPT', 'CUT', 'ADJUSTMENT', 'DAMAGE'];
export const LOW_STOCK_SEVERITY = ['LOW', 'CRITICAL']; // CRITICAL when available < 50% of min
```

Category SKU codes (used in SKUs `MB-<CODE>-<####>`): `DSF`, `VHB`, `MSK`, `WHT`, `SPF`, `NVH`, `THM`, `BRD`.

## 2. Data model (Mongoose collections)

Timestamps (`createdAt`, `updatedAt`) on every collection. Lengths stored as integer millimetres.

### `products`
| Field | Type | Rules |
|---|---|---|
| `sku` | String | required, **unique**, uppercase, regex `^[A-Z0-9-]{3,24}$` |
| `name` | String | required, 3 to 120 chars, indexed |
| `category` | String | required, one of `CATEGORIES`, indexed |
| `widthMm` | Number | > 0 |
| `thicknessMm` | Number | > 0 |
| `brand` | String | required (manufacturer/brand name) |
| `description` | String | optional, max 500 |
| `standardRollLengthM` | Number | > 0 |
| `purchasePricePerMetre` | Number | >= 0 (₹) |
| `sellingPricePerMetre` | Number | >= 0 (₹) |
| `minStockM` | Number | >= 0, **low-stock threshold in metres** |
| `isActive` | Boolean | default true. Inactive products are hidden from Employee lists and refuse new receipts/cuts. History stays. |

### `vendors`
`name` (unique, required), `contactPerson`, `email` (valid format if present), `phone`, `address`, `gstNumber` (optional), `notes`, `isActive` (default true).

### `rolls` (the central entity)
| Field | Type | Rules |
|---|---|---|
| `rollCode` | String | **unique**, `RL-<year>-<6-digit sequence>`, e.g. `RL-2026-000842`, generated from the `counters` collection |
| `productId` | ObjectId | ref products, indexed with `status` |
| `vendorId` | ObjectId | ref vendors, indexed |
| `receivedLengthMm` | Integer | > 0 |
| `remainingLengthMm` | Integer | `0 <= x <= receivedLengthMm` |
| `costPerMetre` | Number | ₹ captured at receipt (valuation uses this) |
| `purchaseReference` | String | invoice/PO number, optional |
| `batchNumber` | String | optional |
| `status` | String | `AVAILABLE` / `DEPLETED` / `DAMAGED`. **Only `AVAILABLE` counts as inventory.** |
| `receivedAt` | Date | default now |
| `location` | String | default `SHELF-A` |

Indexes: `{rollCode:1} unique`, `{productId:1,status:1}`, `{vendorId:1}`, `{receivedAt:-1}`.

### `stocktransactions` (append-only ledger; never updated or deleted)
| Field | Type | Notes |
|---|---|---|
| `transactionCode` | String unique | `TXN-<year>-<6-digit>` from counters |
| `type` | String | `RECEIPT` / `CUT` / `ADJUSTMENT` / `DAMAGE` |
| `productId`, `rollId` | ObjectId | both required |
| `rollCode` | String | denormalised for display |
| `vendorId` | ObjectId | receipts only |
| `quantityMm` | Integer | positive magnitude (received, cut, adjusted by, or written off) |
| `beforeMm`, `afterMm` | Integer | roll balance before and after (`RECEIPT`: 0 to received; `DAMAGE`: remaining to unchanged remaining, status flips) |
| `unitCost` | Number | ₹/m, receipts only |
| `reference`, `notes` | String | optional |
| `performedBy` | String | default `Floor Operator` |
| `createdAt` | Date | indexed desc |

Indexes: `{createdAt:-1}`, `{productId:1,createdAt:-1}`, `{vendorId:1,createdAt:-1}`, `{rollId:1}`.

### `enquiries`
`name`, `email`, `phone?`, `company?`, `message`, `productInterest?`, `createdAt`.

### `counters`
`{ _id: 'roll' | 'txn', seq: Number }` (atomic `$inc`).

## 3. Business rules (server enforces all of them)

| ID | Rule | How |
|---|---|---|
| R-01 | Every roll has a unique ID | `rollCode` unique index + counter |
| R-02 | Each roll's remaining length is tracked individually | `rolls.remainingLengthMm` |
| R-03 | A product can be bought from many vendors | each roll carries `vendorId` |
| R-04 | Stock updates immediately; totals are **derived on read** from rolls | no denormalised counters on products |
| R-05 | **No cutting beyond remaining length** | single atomic conditional update (see 3.1). Never clamp. |
| R-06 | Every receipt, cut, adjustment, damage is recorded | `stocktransactions`, insert right after the stock write; compensate if it fails |
| R-07 | Damaged stock is excluded from available inventory | status `DAMAGED`; all aggregates filter `AVAILABLE` |
| R-08 | Track both roll count and metres | `availableRolls` = AVAILABLE rolls with remaining > 0; `availableMetres` = Σ remaining |
| R-09 | A roll cut to exactly zero becomes `DEPLETED` | done inside the same atomic update |
| R-10 | Inactive product: no new receipts or cuts | `409 PRODUCT_INACTIVE` |

### 3.1 The cut, exactly

```js
const cutMm = mToMm(cutLengthM);                       // integer, > 0
const roll = await Roll.findOneAndUpdate(
  { _id: rollId, productId, status: 'AVAILABLE', remainingLengthMm: { $gte: cutMm } },
  [{ $set: {
      remainingLengthMm: { $subtract: ['$remainingLengthMm', cutMm] },
      status: { $cond: [{ $eq: [{ $subtract: ['$remainingLengthMm', cutMm] }, 0] }, 'DEPLETED', '$status'] },
  } }],
  { new: true }
);
// null => work out why (404 roll missing, ROLL_PRODUCT_MISMATCH, ROLL_NOT_AVAILABLE, INSUFFICIENT_ROLL_LENGTH) and return 404/409, nothing changed.
// else insert the CUT ledger row (before = roll.remainingLengthMm + cutMm, after = roll.remainingLengthMm).
// If the ledger insert fails: revert with $inc +cutMm (and status back to AVAILABLE) and return 500.
```

PRD worked example (must be a test): receive 100 m, cut 35 m, same roll shows 65 m and stays `AVAILABLE`; cutting 101 m from 100 m is rejected; cutting exactly the remainder gives `DEPLETED`.

### 3.2 Derived values

- `stock.availableRolls`, `stock.availableMetres` per product (from rolls).
- `stock.isLowStock` = product active **and** `availableMetres < minStockM`.
- Inventory value = Σ over AVAILABLE rolls of `remainingLengthMm / 1000 × costPerMetre`, rounded to 2 decimals at the end.
- Low-stock severity: `CRITICAL` if `availableMetres < 0.5 × minStockM`, else `LOW`. `shortfallM = minStockM - availableMetres`.
- `stock.severity` on every product: `'OK'` when not low stock, otherwise `'LOW'` or `'CRITICAL'` by the rule above (added in v1.1 so the UI never re-derives it).

## 4. REST API

### 4.1 Meta and health
| Method | Path | Returns |
|---|---|---|
| GET | `/health` | `{ status: 'ok', db: 'up', time }` |
| GET | `/meta/categories` | `string[]` (the `CATEGORIES` list) |

### 4.2 Products
| Method | Path | Notes |
|---|---|---|
| GET | `/products` | Query: `search` (name or SKU, case-insensitive, partial), `category`, `status` = `active` (default) / `inactive` / `all`, `lowStock=true`, `sort` = `name` / `-name` / `sku` / `-sku` / `availableMetres` / `-availableMetres`, `page`, `limit`. Each item includes `stock`. |
| GET | `/products/:id` | Product + `stock` |
| POST | `/products` | Create. 409 `DUPLICATE_SKU`. |
| PATCH | `/products/:id` | Partial update (any field above, incl. `isActive`). |
| PATCH | `/products/:id/deactivate` | Sets `isActive=false`. |
| PATCH | `/products/:id/activate` | Sets `isActive=true`. |
| GET | `/products/:id/rolls` | Query `status` = `AVAILABLE` (default) / `DEPLETED` / `DAMAGED` / `all`. Oldest first (FIFO). Returns `Roll[]` (no pagination). |

### 4.3 Inventory operations
| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/inventory/receipts` | `{ productId, vendorId, rollsCount (int 1..200), lengthPerRollM, purchasePricePerMetre?, purchaseReference?, batchNumber?, receivedAt?, notes?, performedBy? }` | 201 `{ rolls: Roll[], product: Product }` (price defaults to the product's purchase price) |
| POST | `/inventory/cuts` | `{ productId, rollId, cutLengthM, reference?, notes?, performedBy? }` | 200 `{ roll: Roll, transaction: Transaction, product: Product }` |
| POST | `/inventory/rolls/:rollId/damage` | `{ notes (required), performedBy? }` | 200 `{ roll, transaction, product }` |
| POST | `/inventory/rolls/:rollId/adjust` | `{ newRemainingM (>=0, <= received), reason (required), performedBy? }` | 200 `{ roll, transaction, product }` |
| GET | `/inventory/rolls` | Query: `productId`, `status`, `search` (rollCode), `page`, `limit` | `Roll[]` + meta |
| GET | `/inventory/transactions` | Query: `type`, `productId`, `vendorId`, `rollId`, `from`, `to` (ISO date), `search` (rollCode/SKU/name), `page`, `limit`. Newest first. | `Transaction[]` + meta |

### 4.4 Vendors
| Method | Path | Notes |
|---|---|---|
| GET | `/vendors` | Query `search`, `status` (`active` default / `inactive` / `all`), `page`, `limit` |
| GET | `/vendors/:id` | |
| POST | `/vendors` | 409 `DUPLICATE_NAME` |
| PATCH | `/vendors/:id` | Partial, including `isActive` |
| GET | `/vendors/:id/purchases` | `{ summary: { totalRolls, totalMetres, totalSpend, productsCount, lastPurchaseAt }, byProduct: [{ productId, sku, name, rolls, metres, spend }], receipts: [{ date, rollCode, productId, sku, name, lengthM, costPerMetre, reference }] }` (receipts: latest 100) |

### 4.5 Dashboard
| Method | Path | Returns |
|---|---|---|
| GET | `/dashboard/summary` | `{ totalProducts, totalAvailableRolls, totalAvailableMetres, inventoryValue, lowStockCount, depletedRolls, damagedRolls }` (`totalProducts` counts active products) |
| GET | `/dashboard/low-stock` | Query `limit` (default 50). `[{ productId, sku, name, category, availableRolls, availableMetres, minStockM, shortfallM, severity }]`, biggest shortfall first |
| GET | `/dashboard/recent-movements` | Query `limit` (default 10). `Transaction[]` |
| GET | `/dashboard/stock-by-category` | `[{ category, products, availableRolls, availableMetres }]` |
| GET | `/dashboard/movement-trend` | Query `days` (default 14). `[{ date: 'YYYY-MM-DD', receivedM, cutM }]` |

### 4.6 Enquiries
| Method | Path | Notes |
|---|---|---|
| POST | `/enquiries` | `{ name, email, phone?, company?, message, productInterest? }` returns 201. Persisted. Never fake a success. |
| GET | `/enquiries` | Admin list (P2), paginated |

### 4.7 Response shapes

```json
// Product (list and detail)
{ "id": "6650...", "sku": "MB-VHB-0042", "name": "Motobond ProSeries VHB Acrylic Foam Tape 12mm",
  "category": "VHB Acrylic Foam", "widthMm": 12, "thicknessMm": 1.1, "brand": "Motobond ProSeries",
  "description": "", "standardRollLengthM": 33, "purchasePricePerMetre": 38.5, "sellingPricePerMetre": 52,
  "minStockM": 200, "isActive": true,
  "stock": { "availableRolls": 4, "availableMetres": 118.5, "isLowStock": true, "severity": "LOW" },
  "createdAt": "2026-12-03T08:00:00.000Z", "updatedAt": "2026-12-03T08:00:00.000Z" }

// Roll
{ "id": "...", "rollCode": "RL-2026-000842", "productId": "...", "vendorId": "...", "vendorName": "Shree Balaji Adhesives",
  "receivedLengthM": 100, "remainingLengthM": 65, "costPerMetre": 38.5, "purchaseReference": "INV-1042",
  "batchNumber": "B-2611", "status": "AVAILABLE", "receivedAt": "2026-12-01T10:00:00.000Z", "location": "SHELF-A" }

// Transaction
{ "id": "...", "transactionCode": "TXN-2026-001203", "type": "CUT",
  "product": { "id": "...", "sku": "MB-VHB-0042", "name": "..." }, "rollId": "...", "rollCode": "RL-2026-000842",
  "vendor": null, "quantityM": 35, "beforeM": 100, "afterM": 65, "unitCost": null,
  "reference": "Order #402", "notes": "", "performedBy": "Floor Operator", "createdAt": "2026-12-03T09:12:00.000Z" }

// Error
{ "success": false, "error": { "code": "INSUFFICIENT_ROLL_LENGTH",
  "message": "Cut of 101 m exceeds the 100 m remaining on roll RL-2026-000842.", "details": { "remainingLengthM": 100 } } }
```

## 5. Client conventions (React 18 + Vite + Tailwind 3.4)

### 5.1 Stack pins (do not mix majors)
React 18.3, react-router-dom 6, Vite 5, Tailwind CSS 3.4, `@tanstack/react-query` 5, `react-hook-form` + `@hookform/resolvers` + `zod` 3, `@headlessui/react` 2, `lucide-react`, `sonner`, `recharts` 2, `react-helmet-async` 2, `@fontsource-variable/inter`, `@fontsource/jetbrains-mono`. Server: Node 20/22 LTS, Express 4, Mongoose 8, zod 3, helmet, cors, compression, morgan, express-rate-limit, dotenv. Tests: Vitest (+ supertest, mongodb-memory-server on the server; Testing Library on the client).

### 5.2 Foundation files (manager-owned after Sprint 0)

```
client/src/main.jsx            providers: QueryClientProvider, HelmetProvider, BrowserRouter, <Toaster/>
client/src/App.jsx             renders <AppRoutes/>
client/src/routes.jsx          all routes (lazy-loaded pages)
client/src/lib/api.js          apiGet/apiPost/apiPatch/apiDelete + ApiError
client/src/lib/queryKeys.js    canonical query keys
client/src/lib/format.js       formatMetres, formatNumber, formatINR, formatDate, formatDateTime
client/src/lib/hooks.js        useDebouncedValue, usePortalBase (see 5.8)
client/src/config/nav.js       nav items per portal
client/src/config/categories.js  CATEGORIES + colours
```

`api.js` contract:

```js
export class ApiError extends Error { constructor({ status, code, message, details }) { /* ... */ } }
export async function apiGet(path, params)          // returns body.data, plus body.meta via apiGetWithMeta
export async function apiGetWithMeta(path, params)  // returns { data, meta }
export async function apiPost(path, body)           // returns body.data
export async function apiPatch(path, body)
// Throws ApiError for any non-2xx. Network failure throws ApiError({ status: 0, code: 'NETWORK_ERROR' }).
```

### 5.3 Query keys (canonical, prefix-invalidation relies on them)

```js
export const qk = {
  products: (params) => ['products', params],
  product: (id) => ['product', id],
  rolls: (productId, status = 'AVAILABLE') => ['rolls', productId, status],
  transactions: (params) => ['transactions', params],
  vendors: (params) => ['vendors', params],
  vendor: (id) => ['vendor', id],
  vendorPurchases: (id) => ['vendorPurchases', id],
  dashboard: (part, params) => ['dashboard', part, params],
  categories: () => ['categories'],
};
```

**Invalidation rule:** after any receipt, cut, damage or adjust mutation, invalidate prefixes `['products']`, `['product']`, `['rolls']`, `['transactions']`, `['dashboard']`, `['vendorPurchases']`. After product mutations invalidate `['products']`, `['product']`, `['dashboard']`. After vendor mutations invalidate `['vendors']`, `['vendor']`.

### 5.4 Routes and page barrels

| Route | Layout | Component (barrel export) | Owner |
|---|---|---|---|
| `/` | Public | `LandingPage` from `pages/landing` | E |
| `/employee` | redirect to `/employee/inventory` | | |
| `/employee/inventory` | Portal(employee) | `InventoryPage` from `pages/employee` | B |
| `/employee/stock-in` | Portal(employee) | `StockInPage` | B |
| `/employee/cut` | Portal(employee) | `CutTapePage` | B |
| `/employee/history` | Portal(employee) | `HistoryPage` | B |
| `/admin` | redirect to `/admin/dashboard` | | |
| `/admin/dashboard` | Portal(admin) | `DashboardPage` from `pages/admin` | C |
| `/admin/products` | Portal(admin) | `ProductsPage` | C |
| `/admin/low-stock` | Portal(admin) | `LowStockPage` | C |
| `/admin/vendors` | Portal(admin) | `VendorsPage` | D |
| `/admin/inventory` `/admin/stock-in` `/admin/cut` `/admin/history` | Portal(admin) | the **same four employee page components** | B |
| `/products` `/industries` `/capabilities` `/contact` | Public | `LandingPage` (renders the same page and scrolls to the section named by the path; each path sets its own title, description and canonical URL) | E |
| `*` | Public | `NotFoundPage` | E |

The employee portal and the admin portal have separate entry points and separate navigation (PRD). They need no login.

Folder per page, barrel files manager-owned:

```
pages/employee/index.js        export { default as InventoryPage } from './inventory/InventoryPage.jsx'; ...
pages/admin/index.js           DashboardPage ./dashboard/, ProductsPage ./products/, LowStockPage ./low-stock/, VendorsPage ./vendors/
pages/landing/index.js         LandingPage, NotFoundPage
```

Every page file starts as a stub (title + "coming soon") in Sprint 0 so imports always compile. Query hooks and API calls live in the page owner's own `features/<name>/` folder.

Cross-folder stubs that must exist after Sprint 0 (owners fill them in):
`features/admin/LowStockBadge.jsx` (C; returns null for now, used by the admin nav) and `features/inventory/index.js` (B).

### 5.5 UI kit and shared components (owner: E after Sprint 0; props are frozen)

Created as simple, working stubs in Sprint 0, then restyled by E **without changing props**.

```
components/ui/     Button, Input, Select, Textarea, FormField, Card (CardHeader, CardTitle), Badge,
                   Modal, Drawer, ConfirmDialog, Table (THead, TBody, TR, TH, TD), Pagination,
                   Skeleton (TableSkeleton), Spinner
components/common/ StatCard, StatusBadge, RollProgress, SearchInput, PageHeader, EmptyState, ErrorState
components/layout/ PublicLayout, PortalLayout
```

| Component | Props |
|---|---|
| `Button` | `variant` `primary\|secondary\|ghost\|danger`, `size` `sm\|md\|lg`, `loading`, `leftIcon`, plus native button props |
| `Input` | native input props, `invalid`, `suffix` (string, e.g. `"m"`) |
| `Select`, `Textarea` | native props + `invalid` |
| `FormField` | `label`, `htmlFor`, `required`, `hint`, `error`, children |
| `Card` | `padding` `none\|md\|lg`, children. `CardHeader`, `CardTitle` |
| `Badge` | `tone` `neutral\|success\|warning\|danger\|info\|brand` |
| `StatusBadge` | `status` one of `AVAILABLE DEPLETED DAMAGED RECEIPT CUT ADJUSTMENT DAMAGE LOW CRITICAL OK ACTIVE INACTIVE` |
| `Modal` / `Drawer` | `open`, `onClose`, `title`, `description?`, `size` `sm\|md\|lg`, `footer?`, children |
| `ConfirmDialog` | `open`, `onCancel`, `onConfirm`, `title`, `message`, `confirmLabel`, `tone` `danger\|primary`, `loading` |
| `Table`, `THead`, `TBody`, `TR`, `TH`, `TD` | `TH`/`TD` take `numeric` (right-aligned, tabular) and `mono`. `Table` wraps in an `overflow-x-auto` container. |
| `Pagination` | `page`, `totalPages`, `onPageChange`, `total?` |
| `TableSkeleton` | `rows`, `cols` |
| `StatCard` | `label`, `value`, `hint?`, `icon?`, `tone?` `neutral\|success\|warning\|danger`, `loading?` |
| `RollProgress` | `remainingM`, `receivedM`, `showLabel?` (green above 50%, amber 20 to 50%, red below 20%) |
| `SearchInput` | `value`, `onChange(value)`, `placeholder`, `debounceMs` (default 300; `onChange` fires debounced) |
| `PageHeader` | `title`, `description?`, `actions?` |
| `EmptyState` | `icon?`, `title`, `description?`, `action?` |
| `ErrorState` | `error` (ApiError or Error), `onRetry` |
| `PortalLayout` | `portal` `employee\|admin`, renders nav from `config/nav.js`, header with Motobond Industries mark, link back to the website and to the other portal, `<Outlet/>` |
| `PublicLayout` | sticky nav (links to `/products`, `/industries`, `/capabilities`, `/contact`; portal buttons), footer, `<Outlet/>` |

Toasts: `import { toast } from 'sonner'` (`<Toaster/>` mounted once in `main.jsx`).

### 5.6 Formatters (`lib/format.js`, `en-IN`)
`formatMetres(65) -> "65 m"` (max 2 decimals), `formatNumber(n)`, `formatINR(1234.5) -> "₹1,234.50"`, `formatDate(iso)`, `formatDateTime(iso)`.

### 5.7 Design tokens (Tailwind theme extension, owner E)

| Token | Value |
|---|---|
| `brand` (navy) | `#0B1F3A` (900), lighter steps toward `#1E3A5F` |
| `accent` (safety orange) | `#F97316` for primary CTAs and key highlights only |
| Surfaces | page `#F8FAFC`, card `#FFFFFF`, border `#E2E8F0` |
| Text | strong `#0F172A`, muted `#64748B` |
| Semantics | success `#16A34A`, warning `#D97706`, danger `#DC2626`, info `#2563EB` |
| Fonts | Inter (UI), JetBrains Mono with `tabular-nums` for SKUs, roll codes, numbers |
| Shape | 8px grid, card radius 12px, input radius 8px, 1px borders, subtle shadows |

### 5.8 Portal base path (the admin portal reuses employee pages)

The four inventory pages are mounted under both `/employee/*` and `/admin/*`. They must never hard-code `/employee` or `/admin` in links or navigation.

```js
// lib/hooks.js
export function usePortalBase()   // returns '/employee' or '/admin' from the current URL (useLocation)
// usage: <Link to={`${base}/inventory`}>, navigate(`${base}/stock-in?product=${id}`)
```

### 5.9 Deep-link query parameters (owner of the target page reads them, then removes them from the URL)

| URL | Effect | Owner |
|---|---|---|
| `{portal}/stock-in?product=<productId>` | preselect the product | B |
| `{portal}/cut?product=<productId>&roll=<rollId>` | preselect product and roll | B |
| `/admin/products?new=1` | open the create-product modal | C |
| `/admin/vendors?new=1` | open the create-vendor modal | D |

## 6. Server file contracts (foundation, Sprint 0)

```
server/src/app.js                 express app: helmet, cors(CLIENT_ORIGIN), compression, json(limit 100kb), morgan, rateLimit,
                                   /api routers, serves client/dist + SPA fallback in production, notFound, errorHandler
server/src/server.js              connect DB, listen
server/src/config/{env.js,db.js}
server/src/utils/units.js         mToMm(m) -> integer mm (rounds, rejects NaN/<=0 where required), mmToM(mm) -> number (3 dp)
server/src/utils/errors.js        class ApiError(status, code, message, details); factory helpers
server/src/utils/asyncHandler.js
server/src/utils/counters.js      nextSequence(key, count = 1) -> first value of reserved block; formatCode('RL', year, n)
server/src/middleware/{validate.js,errorHandler.js,notFound.js}
server/src/models/{Product,Vendor,Roll,StockTransaction,Enquiry,Counter}.js   exactly per section 2
server/src/routes/{products,inventory,vendors,dashboard,enquiries,meta}.routes.js   stubs answering 501 until implemented
server/src/services/, controllers/, validators/                                       owned by Agent A
```

## 7. Environment variables

| Name | Where | Example |
|---|---|---|
| `MONGODB_URI` | server | `mongodb://127.0.0.1:27017/motobond_ims` or Atlas `mongodb+srv://...` (secret) |
| `PORT` | server | `5000` |
| `NODE_ENV` | server | `development` / `production` |
| `CLIENT_ORIGIN` | server | `http://localhost:5173` (dev CORS allow-list) |
| `VITE_API_BASE_URL` | client | `/api` (default) |
| `VITE_SITE_URL` | client | `https://<deployed-host>` (sitemap, canonical, OG) |
| `VITE_GA_ID` | client | optional GA4 id (`G-XXXXXXX`); analytics loads only if set |
| `VITE_GSC_TOKEN` | client | optional Search Console verification token |
| `VITE_PORT` | client (dev only) | Vite dev port, default `5173`; set per agent worktree |
| `API_PROXY_TARGET` | client (dev only) | Vite proxy target for `/api`, default `http://localhost:5000`; set per agent worktree |

`.env` files are git-ignored. `.env.example` files are committed.

## 8. Sample data requirements (consumed by Agent D, relied on by everyone)

| Item | Requirement |
|---|---|
| Products | **210** across the 8 categories (about 26 each), SKU `MB-<CODE>-<####>`, realistic automotive tape specs, brand names are fictional (for example "Motobond ProSeries") |
| Vendors | **12** fictional Indian suppliers (name, contact person, phone, email on a reserved example domain, address, GST-style number), clearly sample data |
| Rolls | 2 to 6 per product (about 700), 30 to 45 days of receipt history, mixed remaining lengths, about 10 damaged, about 40 depleted |
| Low stock | 10 to 12 percent of active products below `minStockM` so alerts are visible; a few CRITICAL |
| Transactions | one RECEIPT per roll plus consistent CUT history, a few DAMAGE and ADJUSTMENT. Replaying the ledger must give each roll's current remaining length. |
| Determinism | seeded RNG; same data on every run; `npm run seed` wipes and recreates |
| Report | prints counts, available metres and inventory value; the same numbers must match `GET /dashboard/summary` |
| Company data | landing-page contact details come from `client/src/config/company.js` and are marked as sample values to be confirmed (do not invent real-looking addresses, certifications or customers) |

## 9. Change protocol

1. Agent writes a change request in its `STATUS/<id>.md` (what, why, which task is blocked).
2. Manager decides. Additive changes (new optional field, new endpoint) are cheap; renames and removals are avoided.
3. Manager edits this file, merges, tells affected agents to rebase and re-run `npm run verify`.

## 10. Changelog

- **v1.1**: added `stock.severity` (3.2, 4.7); public routes `/products /industries /capabilities /contact` (5.4); `usePortalBase` and deep-link parameters (5.8, 5.9); dev-only env `VITE_PORT`, `API_PROXY_TARGET` (7). All additive, nothing renamed.
