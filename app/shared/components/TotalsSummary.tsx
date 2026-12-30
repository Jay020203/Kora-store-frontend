import type { ReactNode } from "react";

import type { Totals } from "~/shared/types/api";
import { formatINR } from "~/shared/utils/format";

interface TotalsSummaryProps {
  totals: Totals;
  subtotalLabel?: string;
  discountLabel?: string;
  totalLabel?: string;
  /** Extra rows shown above the subtotal. */
  children?: ReactNode;
}

export function TotalsSummary({
  totals,
  subtotalLabel = "Subtotal",
  discountLabel = "Discount",
  totalLabel = "Total",
  children,
}: TotalsSummaryProps) {
  return (
    <dl className="summary-list">
      {children}
      <div className="summary-row">
        <dt>{subtotalLabel}</dt>
        <dd>{formatINR(totals.subtotal)}</dd>
      </div>
      {totals.discount > 0 && (
        <div className="summary-row summary-row--discount">
          <dt>{discountLabel}</dt>
          <dd>−{formatINR(totals.discount)}</dd>
        </div>
      )}
      <div className="summary-row">
        <dt>Shipping</dt>
        <dd>{totals.shipping === 0 ? "Free" : formatINR(totals.shipping)}</dd>
      </div>
      <div className="summary-row summary-row--total">
        <dt>{totalLabel}</dt>
        <dd>{formatINR(totals.total)}</dd>
      </div>
    </dl>
  );
}
