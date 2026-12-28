import { Star } from "lucide-react";

export function RatingStars({ rating }: { rating: number }) {
  return (
    <span className="rating" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
      <Star size={14} fill="currentColor" className="rating__star" aria-hidden="true" />
      <span>{rating.toFixed(1)}</span>
    </span>
  );
}
