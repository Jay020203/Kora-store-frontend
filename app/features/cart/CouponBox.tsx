// #region Imports
import { memo } from "react";
import { Controller } from "react-hook-form";
import { Tag, X } from "lucide-react";

import { formatINR } from "~/shared/utils/format";

import { DEMO_COUPONS } from "./cart.function.service";
import { useCouponForm, type CouponBoxProps } from "./useCouponForm";
// #endregion

// #region Component
export const CouponBox = memo(function CouponBox({
  coupon,
  discount,
}: CouponBoxProps) {
  const {
    control,
    watchedCode,
    isApplying,
    isRemoving,
    displayError,
    handleSelectChip,
    handleRemove,
    clearServerError,
    handleSubmit,
  } = useCouponForm();

  return (
    <section className="card card--padded stack-md" aria-labelledby="coupon-heading">
      <h2 id="coupon-heading" className="card-heading--sm">
        <span className="inline-gap">
          <Tag size={16} aria-hidden="true" />
          Promo code
        </span>
      </h2>

      {coupon ? (
        <div
          className={`alert coupon-applied ${coupon.valid ? "alert--success" : "alert--warning"}`}
        >
          <div>
            <strong>{coupon.code}</strong>
            <div className="text-xs">
              {coupon.valid
                ? `Saving ${formatINR(discount)}${coupon.percent ? ` (${coupon.percent}% off)` : ""}`
                : coupon.reason || "No longer eligible for this cart"}
            </div>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            aria-label="Remove coupon"
            disabled={isRemoving}
            onClick={handleRemove}
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div>
          <form className="coupon-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="coupon-input" className="sr-only">
              Coupon code
            </label>
            <Controller
              name="code"
              control={control}
              render={({ field }) => (
                <input
                  id="coupon-input"
                  ref={field.ref}
                  name={field.name}
                  value={field.value ?? ""}
                  onBlur={field.onBlur}
                  onChange={(event) => {
                    clearServerError();
                    field.onChange(event.target.value.toUpperCase());
                  }}
                  aria-invalid={Boolean(displayError)}
                  className={`field__input${displayError ? " is-invalid" : ""}`}
                  placeholder="Enter code (e.g. WELCOME10)"
                />
              )}
            />
            <button
              type="submit"
              className="btn btn--secondary"
              disabled={isApplying || !watchedCode.trim()}
            >
              {isApplying ? <span className="spinner" /> : "Apply"}
            </button>
          </form>

          {displayError && (
            <p className="field__error coupon-error" role="alert">
              {displayError}
            </p>
          )}

          <div className="coupon-hints">
            {DEMO_COUPONS.map((demo) => (
              <button
                key={demo.code}
                type="button"
                className="coupon-chip"
                onClick={() => handleSelectChip(demo.code)}
                title={demo.note}
              >
                {demo.code} ({demo.note})
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
});
// #endregion
