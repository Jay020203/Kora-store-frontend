// #region Imports
import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { PackageSearch, SlidersHorizontal, Sparkles } from "lucide-react";

import type { ProductQueryParams } from "~/shared/api";
import { APP_CONSTANTS } from "~/shared/constants/app.constants";
import { BooleanFilterEnum, ProductSortEnum } from "~/shared/enums";
import {
  EmptyState,
  ErrorState,
  ProductGridSkeleton,
} from "~/shared/components/StateViews";
import {
  catalogFunctionService,
  PRODUCT_SORT_OPTIONS,
  useCategories,
  useProducts,
} from "~/features/catalog";
import { FilterSidebar } from "~/features/catalog/FilterSidebar";
import { Pagination } from "~/features/catalog/Pagination";
import { ProductCard } from "~/features/catalog/ProductCard";
import { SearchBar } from "~/features/catalog/SearchBar";

import type { Route } from "./+types/home";
// #endregion

// #region Route Meta
export function meta({}: Route.MetaArgs) {
  return [
    { title: "Kora Store — Modern Everyday Essentials" },
    {
      name: "description",
      content:
        "Discover curated products across 10 categories with fast search, filters, and seamless checkout.",
    },
  ];
}
// #endregion

// #region Component
export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const urlQ = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
  const minPriceParam = searchParams.get("minPrice") ?? "";
  const maxPriceParam = searchParams.get("maxPrice") ?? "";
  const inStockParam = searchParams.get("inStock") === BooleanFilterEnum.TRUE;
  const sortParam = catalogFunctionService.parseSortOption(
    searchParams.get("sort"),
  );
  const pageParam = Math.max(
    APP_CONSTANTS.DefaultFirstPage,
    Number(searchParams.get("page") || APP_CONSTANTS.DefaultFirstPage) ||
      APP_CONSTANTS.DefaultFirstPage,
  );

  const updateParams = useCallback(
    (patch: Record<string, string | null>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            if (value === null || value === "") {
              next.delete(key);
            } else {
              next.set(key, value);
            }
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const clearAllFilters = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true });
    setMobileFiltersOpen(false);
  }, [setSearchParams]);

  const closeMobileFilters = useCallback(() => {
    setMobileFiltersOpen(false);
  }, []);

  const queryParams = useMemo<ProductQueryParams>(
    () => ({
      page: pageParam,
      limit: APP_CONSTANTS.DefaultCatalogPageSize,
      q: urlQ || undefined,
      category: category || undefined,
      minPrice: minPriceParam ? Number(minPriceParam) : undefined,
      maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
      inStock: inStockParam ? BooleanFilterEnum.TRUE : undefined,
      sort: sortParam,
    }),
    [pageParam, urlQ, category, minPriceParam, maxPriceParam, inStockParam, sortParam],
  );

  const categoriesQuery = useCategories();
  const productsQuery = useProducts(queryParams);

  const categories = categoriesQuery.data ?? [];
  const products = productsQuery.data?.data ?? [];
  const pagination = productsQuery.data?.pagination;

  const activeCategoryName = useMemo(
    () => catalogFunctionService.getCategoryDisplayName(categories, category),
    [categories, category],
  );

  const hasFilters = Boolean(
    urlQ || category || minPriceParam || maxPriceParam || inStockParam,
  );

  return (
    <div className="container">
      {!hasFilters && pageParam === APP_CONSTANTS.DefaultFirstPage && (
        <section className="hero-banner" aria-label="Featured promotion">
          <div>
            <span className="hero-banner__eyebrow">
              <Sparkles size={13} aria-hidden="true" />
              New Season Collection
            </span>
            <h1 className="hero-banner__title">
              Everyday essentials designed to last.
            </h1>
            <p className="hero-banner__subtitle">
              Explore 200 curated items across electronics, apparel, home, kitchen,
              and travel with transparent INR pricing and instant checkout quotes.
            </p>
            <div className="hero-banner__actions">
              <a href="#catalog" className="btn btn--accent btn--lg">
                Browse catalog
              </a>
              <button
                type="button"
                className="btn btn--secondary btn--lg"
                onClick={() =>
                  updateParams({ sort: ProductSortEnum.RATING_DESC, page: null })
                }
              >
                Top rated picks
              </button>
            </div>
          </div>

          <div className="hero-banner__stats">
            <div className="hero-stat">
              <div className="hero-stat__value">200+</div>
              <div className="hero-stat__label">Products</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat__value">{categories.length || 10}</div>
              <div className="hero-stat__label">Categories</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat__value">20%</div>
              <div className="hero-stat__label">Code SAVE20</div>
            </div>
          </div>
        </section>
      )}

      <nav className="category-strip" aria-label="Product categories">
        <button
          type="button"
          className={`category-pill${!category ? " is-active" : ""}`}
          onClick={() => updateParams({ category: null, page: null })}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`category-pill${category === cat.slug ? " is-active" : ""}`}
            onClick={() => updateParams({ category: cat.slug, page: null })}
          >
            <span>{cat.name}</span>
            <span className="category-pill__count">{cat.productCount}</span>
          </button>
        ))}
      </nav>

      <div className="mobile-catalog-search">
        <SearchBar id="mobile-catalog-search" placeholder="Search products, brands..." />
      </div>

      <section id="catalog" className="catalog-layout" aria-label="Product catalog">
        <FilterSidebar
          categories={categories}
          category={category}
          minPrice={minPriceParam}
          maxPrice={maxPriceParam}
          inStockOnly={inStockParam}
          hasFilters={hasFilters}
          isOpenMobile={mobileFiltersOpen}
          onUpdateParams={updateParams}
          onClearAll={clearAllFilters}
          onCloseMobile={closeMobileFilters}
        />

        <div>
          <div className="catalog-toolbar">
            <div className="catalog-toolbar__left">
              <h2 className="catalog-heading">
                {urlQ ? `Results for “${urlQ}”` : activeCategoryName}
              </h2>
              {pagination && (
                <span className="badge badge--neutral">
                  {pagination.total} {pagination.total === 1 ? "item" : "items"}
                </span>
              )}
              {hasFilters && (
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={clearAllFilters}
                >
                  Clear filters
                </button>
              )}
            </div>

            <div className="catalog-toolbar__right">
              <button
                type="button"
                className="btn btn--secondary btn--sm filters-toggle-mobile"
                onClick={() => setMobileFiltersOpen((open) => !open)}
                aria-expanded={mobileFiltersOpen}
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
                Filters
              </button>

              <label htmlFor="sort-select" className="sr-only">
                Sort products
              </label>
              <select
                id="sort-select"
                className="field__select sort-select"
                value={sortParam}
                onChange={(e) => updateParams({ sort: e.target.value, page: null })}
              >
                {PRODUCT_SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {productsQuery.isLoading ? (
            <ProductGridSkeleton count={APP_CONSTANTS.DefaultCatalogPageSize} />
          ) : productsQuery.isError ? (
            <ErrorState
              title="Could not load products"
              error={productsQuery.error}
              onRetry={() => void productsQuery.refetch()}
            />
          ) : products.length === 0 ? (
            <EmptyState
              icon={<PackageSearch size={26} />}
              title="No matching products found"
              description="Try adjusting your search keywords, clearing price bounds, or selecting another category."
              action={
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={clearAllFilters}
                >
                  Reset filters
                </button>
              }
            />
          ) : (
            <>
              <div
                className={`product-grid${productsQuery.isPlaceholderData ? " is-refetching" : ""}`}
              >
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {pagination && (
                <Pagination
                  pagination={pagination}
                  onPageChange={(nextPage) => {
                    updateParams({
                      page:
                        nextPage === APP_CONSTANTS.DefaultFirstPage
                          ? null
                          : String(nextPage),
                    });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
// #endregion
