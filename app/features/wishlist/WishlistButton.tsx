// #region Imports
import { memo, useCallback } from "react";
import { useLocation, useNavigate } from "react-router";
import { Heart } from "lucide-react";

import { useAuth } from "~/features/auth";
import type { Product } from "~/features/catalog/catalog.types";

import { wishlistFunctionService } from "./wishlist.function.service";
import { useToggleWishlist, useWishlistIds } from "./wishlist.tanstack.query.hook";
// #endregion

// #region Types
interface WishlistButtonProps {
  product: Product;
  variant?: "icon" | "button";
}
// #endregion

// #region Component
export const WishlistButton = memo(function WishlistButton({
  product,
  variant = "icon",
}: WishlistButtonProps) {
  const { isAuthenticated } = useAuth();
  const wishlistIds = useWishlistIds();
  const toggleMutation = useToggleWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const saved =
    isAuthenticated && wishlistFunctionService.isSaved(wishlistIds, product.id);

  const handleClick = useCallback(() => {
    if (!isAuthenticated) {
      const target = `${location.pathname}${location.search}`;
      navigate(`/login?redirect=${encodeURIComponent(target)}`);
      return;
    }
    toggleMutation.mutate({ product, saved });
  }, [
    isAuthenticated,
    location.pathname,
    location.search,
    navigate,
    toggleMutation,
    product,
    saved,
  ]);

  if (variant === "button") {
    return (
      <button
        type="button"
        className={`btn btn--secondary btn--lg wishlist-btn${saved ? " is-saved" : ""}`}
        onClick={handleClick}
        disabled={toggleMutation.isPending}
        aria-pressed={saved}
      >
        <Heart
          size={18}
          fill={saved ? "currentColor" : "none"}
          aria-hidden="true"
        />
        {saved ? "Saved" : "Save for later"}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`product-card__wishlist${saved ? " is-saved" : ""}`}
      onClick={handleClick}
      disabled={toggleMutation.isPending}
      aria-label={
        saved
          ? `Remove ${product.title} from wishlist`
          : `Save ${product.title} to wishlist`
      }
      aria-pressed={saved}
    >
      <Heart size={17} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
    </button>
  );
});
// #endregion
