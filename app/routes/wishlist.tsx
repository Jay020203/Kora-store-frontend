// #region Imports
import { Link } from "react-router";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";

import { ProtectedRoute } from "~/shared/components/ProtectedRoute";
import { RatingStars } from "~/shared/components/RatingStars";
import {
  EmptyState,
  ErrorState,
  PageLoader,
} from "~/shared/components/StateViews";
import { resolveAssetUrl } from "~/shared/config/env";
import { formatINR } from "~/shared/utils/format";
import { useAddToCart } from "~/features/cart";
import {
  useToggleWishlist,
  useWishlist,
  wishlistFunctionService,
  type WishlistItem,
} from "~/features/wishlist";

import type { Route } from "./+types/wishlist";
// #endregion

// #region Route Meta
export function meta({}: Route.MetaArgs) {
  return [{ title: "Saved Wishlist — Kora Store" }];
}
// #endregion

// #region Content Component
function WishlistContent() {
  const wishlistQuery = useWishlist();
  const toggleWishlist = useToggleWishlist();
  const addToCart = useAddToCart();

  if (wishlistQuery.isLoading) return <PageLoader label="Loading your wishlist..." />;
  if (wishlistQuery.isError) {
    return (
      <ErrorState
        title="Could not load wishlist"
        error={wishlistQuery.error}
        onRetry={() => void wishlistQuery.refetch()}
      />
    );
  }

  const items = wishlistQuery.data ?? [];

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Heart size={26} />}
        title="Your wishlist is empty"
        description="Save items you love while browsing so you can quickly compare prices and move them to your cart later."
        action={
          <Link to="/" className="btn btn--primary">
            Explore products
          </Link>
        }
      />
    );
  }

  function handleMoveToCart(product: WishlistItem) {
    addToCart.mutate(
      { productId: product.id, quantity: 1 },
      {
        onSuccess: () => {
          toggleWishlist.mutate({ product, saved: true });
        },
      },
    );
  }

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-header__title">Saved for later</h1>
          <p className="page-header__subtitle">
            {items.length} {items.length === 1 ? "item" : "items"} saved in your
            wishlist
          </p>
        </div>
        <Link to="/" className="btn btn--secondary btn--sm">
          Continue shopping
        </Link>
      </header>

      <div className="product-grid">
        {items.map((product) => {
          const canMove = wishlistFunctionService.canMoveToCart(product);
          return (
            <article key={product.id} className="product-card">
              <div className="product-card__media">
                <Link to={`/products/${product.id}`}>
                  <img
                    src={resolveAssetUrl(product.imageUrl)}
                    alt={product.title}
                    loading="lazy"
                  />
                </Link>
                {!canMove && (
                  <span className="badge badge--danger product-card__stock-pill">
                    Out of stock
                  </span>
                )}
              </div>

              <div className="product-card__body">
                <div className="product-card__meta">
                  <span>{product.category.name}</span>
                  <RatingStars rating={product.rating} />
                </div>
                <Link to={`/products/${product.id}`} className="product-card__title">
                  {product.title}
                </Link>
                <span className="product-card__price mt-xs">
                  {formatINR(product.price)}
                </span>
                <div className="inline-gap wishlist-card__actions">
                  <button
                    type="button"
                    className="btn btn--primary btn--sm flex-1"
                    disabled={!canMove || addToCart.isPending}
                    onClick={() => handleMoveToCart(product)}
                  >
                    <ShoppingBag size={14} aria-hidden="true" />
                    {canMove ? "Move to cart" : "Out of stock"}
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger-outline btn--sm"
                    aria-label={`Remove ${product.title} from wishlist`}
                    disabled={toggleWishlist.isPending}
                    onClick={() => toggleWishlist.mutate({ product, saved: true })}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
// #endregion

// #region Page Component
export default function WishlistPage() {
  return (
    <div className="container">
      <ProtectedRoute>
        <WishlistContent />
      </ProtectedRoute>
    </div>
  );
}
// #endregion
