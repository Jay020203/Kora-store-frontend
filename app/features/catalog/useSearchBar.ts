// #region Imports
import { useCallback, useEffect, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useLocation, useNavigate } from "react-router";

import { APP_CONSTANTS } from "~/shared/constants/app.constants";
import { useDebounce } from "~/shared/hooks/useDebounce";

import { searchSchema } from "./catalog.schema";
import type { SearchFormValues } from "./catalog.types";
// #endregion

// #region Types
export interface SearchBarProps {
  id: string;
  placeholder?: string;
  debounceMs?: number;
  className?: string;
  onAfterNavigate?: () => void;
}
// #endregion

// #region Hook
export function useSearchBar({
  debounceMs = APP_CONSTANTS.SearchDebounceMs,
  onAfterNavigate,
}: Pick<SearchBarProps, "debounceMs" | "onAfterNavigate">) {
  const location = useLocation();
  const navigate = useNavigate();

  const urlQuery =
    location.pathname === "/"
      ? (new URLSearchParams(location.search).get("q") ?? "")
      : "";

  const isUserEditingRef = useRef(false);

  const { control, handleSubmit, setValue, getValues } =
    useForm<SearchFormValues>({
      resolver: yupResolver(searchSchema),
      defaultValues: { query: urlQuery },
      mode: "onChange",
    });

  const queryValue = useWatch({ control, name: "query", defaultValue: urlQuery });
  const debouncedQuery = useDebounce(queryValue ?? "", debounceMs);

  const pushQueryToUrl = useCallback(
    (raw: string, options?: { closeDrawer?: boolean }) => {
      const trimmed = raw.trim();
      const params =
        location.pathname === "/"
          ? new URLSearchParams(location.search)
          : new URLSearchParams();

      if (trimmed) {
        params.set("q", trimmed);
      } else {
        params.delete("q");
      }
      params.delete("page");

      const search = params.toString();
      const target = search ? `/?${search}` : "/";
      const current = `${location.pathname}${location.search}`;

      if (target !== current) {
        navigate(target, { replace: location.pathname === "/" });
      }
      if (options?.closeDrawer) {
        onAfterNavigate?.();
      }
    },
    [location.pathname, location.search, navigate, onAfterNavigate],
  );

  // Sync URL -> input whenever route/search params change externally.
  useEffect(() => {
    if (isUserEditingRef.current) return;
    if (getValues("query") !== urlQuery) {
      setValue("query", urlQuery, { shouldValidate: false, shouldDirty: false });
    }
  }, [urlQuery, getValues, setValue]);

  // Debounced input -> URL navigation (only when user actively edited the input).
  useEffect(() => {
    if (!isUserEditingRef.current) return;
    const trimmed = debouncedQuery.trim();
    if (trimmed !== urlQuery) {
      pushQueryToUrl(trimmed);
    }
    isUserEditingRef.current = false;
  }, [debouncedQuery, urlQuery, pushQueryToUrl]);

  const onSubmit = useCallback(
    (values: SearchFormValues) => {
      isUserEditingRef.current = false;
      pushQueryToUrl(values.query, { closeDrawer: true });
    },
    [pushQueryToUrl],
  );

  const markEditing = useCallback(() => {
    isUserEditingRef.current = true;
  }, []);

  const handleClear = useCallback(() => {
    isUserEditingRef.current = false;
    setValue("query", "", { shouldValidate: false, shouldDirty: false });
    pushQueryToUrl("");
  }, [setValue, pushQueryToUrl]);

  return {
    control,
    queryValue,
    markEditing,
    handleClear,
    handleSubmit: handleSubmit(onSubmit),
  };
}
// #endregion
