// #region Imports
import { useCallback, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import { priceFilterSchema } from "./catalog.schema";
import type { CategoryCount, PriceFilterValues } from "./catalog.types";
// #endregion

// #region Types
export interface FilterSidebarProps {
  categories: CategoryCount[];
  category: string;
  minPrice: string;
  maxPrice: string;
  inStockOnly: boolean;
  hasFilters: boolean;
  isOpenMobile: boolean;
  onUpdateParams: (patch: Record<string, string | null>) => void;
  onClearAll: () => void;
  onCloseMobile: () => void;
}
// #endregion

// #region Hook
export function useFilterSidebar({
  minPrice,
  maxPrice,
  onUpdateParams,
  onCloseMobile,
}: Pick<
  FilterSidebarProps,
  "minPrice" | "maxPrice" | "onUpdateParams" | "onCloseMobile"
>) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PriceFilterValues>({
    resolver: yupResolver(priceFilterSchema),
    defaultValues: { minPrice, maxPrice },
    mode: "onSubmit",
  });

  useEffect(() => {
    reset({ minPrice, maxPrice });
  }, [minPrice, maxPrice, reset]);

  const [watchedMin, watchedMax] = useWatch({
    control,
    name: ["minPrice", "maxPrice"],
  });

  const onApplyPrice = useCallback(
    (values: PriceFilterValues) => {
      onUpdateParams({
        minPrice: values.minPrice.trim() || null,
        maxPrice: values.maxPrice.trim() || null,
        page: null,
      });
      onCloseMobile();
    },
    [onUpdateParams, onCloseMobile],
  );

  const hasPriceChanged =
    (watchedMin ?? "").trim() !== minPrice ||
    (watchedMax ?? "").trim() !== maxPrice;

  return {
    control,
    hasPriceChanged,
    priceError: errors.minPrice?.message || errors.maxPrice?.message,
    handleSubmit: handleSubmit(onApplyPrice),
  };
}
// #endregion
