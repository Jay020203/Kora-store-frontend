// #region Imports
import { memo, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ShoppingBag } from "lucide-react";

import { useAuth } from "~/features/auth";
import { useAddToCart } from "~/features/cart";
import { WishlistButton } from "~/features/wishlist/WishlistButton";
import { RatingStars } from "~/shared/components/RatingStars";
import { useToast } from "~/shared/components/ToastProvider";
import { resolveAssetUrl } from "~/shared/config/env";
import { formatINR } from "~/shared/utils/format";

import { catalogFunctionService } from "./catalog.function.service";
import type { Product } from "./catalog.types";
// #endregion

// #region Component
export const ProductCard = memo(function ProductCard({ product }: { product: Product }) {
  const { isAuthenticated } = useAuth();
  const addToCart = useAddToCart();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const outOfStock = catalogFunctionService.isOutOfStock(product);
  const lowStock = catalogFunctionService.isLowStock(product);

  const handleAddToCart = useCallback(() => {
    if (!isAuthenticated) {
      const target = `${location.pathname}${location.search}`;
      navigate(`/login?redirect=${encodeURIComponent(target)}`);
      return;
    }
    addToCart.mutate(
      { productId: product.id, quantity: 1 },
      { onSuccess: () => toast.success("Added to cart") },
    );
  }, [
    isAuthenticated,
    location.pathname,
    location.search,
    navigate,
    addToCart,
    product.id,
    toast,
  ]);

  return (
    <article className="product-card">
      <div className="product-card__media">
        <Link to={`/products/${product.id}`} aria-label={`View ${product.title}`}>
          <img
            src={resolveAssetUrl(product.imageUrl)}
            alt={product.title}
            loading="lazy"
          />
        </Link>
        <WishlistButton product={product} />
        {outOfStock ? (
          <span className="badge badge--danger product-card__stock-pill">
            Out of stock
          </span>
        ) : lowStock ? (
          <span className="badge badge--warning product-card__stock-pill">
            Only {product.stock} left
          </span>
        ) : null}
      </div>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span>{product.category.name}</span>
          <RatingStars rating={product.rating} />
        </div>

        <Link to={`/products/${product.id}`} className="product-card__title">
          {product.title}
        </Link>

        <span className="product-card__brand">{product.brand}</span>

        <div className="product-card__footer">
          <span className="product-card__price">{formatINR(product.price)}</span>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={handleAddToCart}
            disabled={outOfStock || addToCart.isPending}
          >
            <ShoppingBag size={14} aria-hidden="true" />
            {outOfStock ? "Sold out" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
});
// #endregion
