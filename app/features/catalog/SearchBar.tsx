// #region Imports
import { memo } from "react";
import { Controller } from "react-hook-form";
import { Search, X } from "lucide-react";

import { useSearchBar, type SearchBarProps } from "./useSearchBar";
// #endregion

// #region Component
/**
 * Reusable debounced search input powered by React Hook Form + Controller + useWatch + Yup.
 * Keeps desktop header search and mobile catalog search synchronized with URL ?q=.
 */
export const SearchBar = memo(function SearchBar({
  id,
  placeholder = "Search headphones, apparel, kitchen...",
  debounceMs,
  className = "",
  onAfterNavigate,
}: SearchBarProps) {
  const { control, queryValue, markEditing, handleClear, handleSubmit } =
    useSearchBar({ debounceMs, onAfterNavigate });

  return (
    <form
      role="search"
      aria-label="Search products"
      className={className || undefined}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="search-box">
        <Search size={16} className="search-box__icon" aria-hidden="true" />
        <Controller
          name="query"
          control={control}
          render={({ field }) => (
            <input
              id={id}
              type="search"
              className="search-box__input"
              placeholder={placeholder}
              aria-label="Search catalog"
              autoComplete="off"
              ref={field.ref}
              name={field.name}
              value={field.value ?? ""}
              onBlur={field.onBlur}
              onChange={(event) => {
                markEditing();
                field.onChange(event.target.value);
              }}
            />
          )}
        />
        {queryValue && (
          <button
            type="button"
            className="search-box__clear"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </form>
  );
});
// #endregion
