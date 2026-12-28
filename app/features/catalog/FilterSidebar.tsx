// #region Imports
import { memo } from "react";
import { RotateCcw } from "lucide-react";

import { BooleanFilterEnum } from "~/shared/enums";
import { FormInput } from "~/shared/components/FormInput";

import {
  useFilterSidebar,
  type FilterSidebarProps,
} from "./useFilterSidebar";
// #endregion

// #region Component
export const FilterSidebar = memo(function FilterSidebar({
  categories,
  category,
  minPrice,
  maxPrice,
  inStockOnly,
  hasFilters,
  isOpenMobile,
  onUpdateParams,
  onClearAll,
  onCloseMobile,
}: FilterSidebarProps) {
  const { control, hasPriceChanged, priceError, handleSubmit } = useFilterSidebar({
    minPrice,
    maxPrice,
    onUpdateParams,
    onCloseMobile,
  });

  return (
    <aside
      className={`filters-aside${isOpenMobile ? " is-open" : ""}`}
      aria-label="Catalog filters"
    >
      <div className="card card--padded filters-panel">
        <div className="row-between">
          <h2 className="card-heading--sm">Filters</h2>
          {hasFilters && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={onClearAll}>
              <RotateCcw size={13} aria-hidden="true" />
              Reset
            </button>
          )}
        </div>

        <div className="stack-sm">
          <label htmlFor="filter-category" className="field__label">
            Category
          </label>
          <select
            id="filter-category"
            className="field__select"
            value={category}
            onChange={(event) =>
              onUpdateParams({ category: event.target.value || null, page: null })
            }
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name} ({cat.productCount})
              </option>
            ))}
          </select>
        </div>

        <form onSubmit={handleSubmit} className="stack-sm" noValidate>
          <span className="field__label">Price range (₹)</span>
          <div className="price-range-row">
            <FormInput
              id="filter-min-price"
              name="minPrice"
              control={control}
              label="Min"
              type="number"
              min={0}
              placeholder="0"
              aria-label="Minimum price in INR"
              hideError
            />
            <FormInput
              id="filter-max-price"
              name="maxPrice"
              control={control}
              label="Max"
              type="number"
              min={0}
              placeholder="Any"
              aria-label="Maximum price in INR"
              hideError
            />
          </div>
          {priceError && (
            <span className="field__error" role="alert">
              {priceError}
            </span>
          )}
          <button
            type="submit"
            className="btn btn--secondary btn--sm btn--block"
            disabled={!hasPriceChanged}
          >
            Apply price
          </button>
        </form>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) =>
              onUpdateParams({
                inStock: event.target.checked ? BooleanFilterEnum.TRUE : null,
                page: null,
              })
            }
          />
          <span>In stock only</span>
        </label>
      </div>
    </aside>
  );
});
// #endregion
