import { SearchInput } from '../../../components/common/SearchInput.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { CATEGORIES } from '../../../config/categories.js';

const SORTS = [
  { value: 'name', label: 'Name A–Z' },
  { value: '-name', label: 'Name Z–A' },
  { value: 'sku', label: 'SKU A–Z' },
  { value: '-sku', label: 'SKU Z–A' },
  { value: 'availableMetres', label: 'Stock low to high' },
  { value: '-availableMetres', label: 'Stock high to low' },
];

export function ProductFilters({ search, category, status, sort, onSearch, onCategory, onStatus, onSort }) {
  return (
    <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
      <div>
        <label className="sr-only" htmlFor="products-search">
          Search products
        </label>
        <SearchInput
          value={search}
          onChange={onSearch}
          placeholder="Search name or SKU…"
          className="w-full"
        />
      </div>
      <div>
        <label className="sr-only" htmlFor="products-category">
          Filter by category
        </label>
        <Select id="products-category" value={category} onChange={(event) => onCategory(event.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label className="sr-only" htmlFor="products-status">
          Filter by status
        </label>
        <Select id="products-status" value={status} onChange={(event) => onStatus(event.target.value)}>
          <option value="active">Active only</option>
          <option value="inactive">Inactive only</option>
          <option value="all">All statuses</option>
        </Select>
      </div>
      <div>
        <label className="sr-only" htmlFor="products-sort">
          Sort products
        </label>
        <Select id="products-sort" value={sort} onChange={(event) => onSort(event.target.value)}>
          {SORTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
