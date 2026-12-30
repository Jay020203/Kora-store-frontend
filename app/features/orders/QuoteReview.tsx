import { Clock } from "lucide-react";

import { APP_CONSTANTS } from "~/shared/constants/app.constants";
import { formatCountdown } from "~/shared/utils/format";

import { OrderItemRow } from "./OrderItemRow";
import type { Quote } from "./orders.types";

function getTimerClass(secondsLeft: number): string {
  if (secondsLeft === 0) return "quote-timer is-expired";
  if (secondsLeft < APP_CONSTANTS.QuoteWarningThresholdSeconds) {
    return "quote-timer is-expiring";
  }
  return "quote-timer";
}

interface QuoteReviewProps {
  quote: Quote;
  secondsLeft: number;
}

export function QuoteReview({ quote, secondsLeft }: QuoteReviewProps) {
  const { address, items } = quote;

  return (
    <section className="card card--padded stack-md" aria-labelledby="quote-review">
      <div className="row-between">
        <h2 id="quote-review" className="card-heading">
          3. Verified order quote
        </h2>
        <span className={getTimerClass(secondsLeft)}>
          <Clock size={13} aria-hidden="true" />
          {secondsLeft === 0
            ? "Quote expired"
            : `Valid for ${formatCountdown(secondsLeft)}`}
        </span>
      </div>

      <p className="muted-text text-xs">
        Delivering to <strong>{address.recipient}</strong> — {address.line1},{" "}
        {address.city} {address.postalCode}
      </p>

      <div>
        {items.map((item) => (
          <OrderItemRow key={item.productId} item={item} />
        ))}
      </div>
    </section>
  );
}
