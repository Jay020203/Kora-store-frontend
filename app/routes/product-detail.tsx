// #region Imports
import { useState } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";

import { APP_CONSTANTS } from "~/shared/constants/app.constants";
import { QuantityStepper } from "~/shared/components/QuantityStepper";
import { RatingStars } from "~/shared/components/RatingStars";
import { ErrorState, PageLoader } from "~/shared/components/StateViews";
import { resolveAssetUrl } from "~/shared/config/env";
import { formatINR } from "~/shared/utils/format";
import { cartFunctionService, useAddToCartAction } from "~/features/cart";
import {
  catalogFunctionService,
  useProduct,
  useProducts,
} from "~/features/catalog";
import { ProductCard } from "~/features/catalog/ProductCard";
import { WishlistButton } from "~/features/wishlist/WishlistButton";

import type { Route } from "./+types/product-detail";
// #endregion

// #region Route Meta
export function meta({}: Route.MetaArgs) {
  return [{ title: "Product Details — Kora Store" }];
}
// #endregion

// #region Content Component
function ProductDetailContent({ productId }: { productId: number }) {
  const { addToCart, isAdding } = useAddToCartAction(productId);
  const [quantity, setQuantity] = useState<number>(
    APP_CONSTANTS.MinCartItemQuantity,
  );

  const productQuery = useProduct(productId);
  const product = productQuery.data;

  const relatedQuery = useProducts(
    {
      category: product?.category.slug,
      limit: APP_CONSTANTS.RelatedProductsLimit,
    },
    { enabled: product !== undefined },
  );

  if (productQuery.isLoading) {
    return (
      <div className="container">
        <PageLoader label="Loading product details..." />
      </div>
    );
  }

  if (productQuery.isError || !product) {
    return (
      <div className="container">
        <ErrorState
          title="Product not found"
          error={productQuery.error ?? new Error("We couldn't find this product.")}
          onRetry={() => void productQuery.refetch()}
        />
        <div className="center-actions">
          <Link to="/" className="btn btn--secondary">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to catalog
          </Link>
        </div>
      </div>
    );
  }

  const outOfStock = catalogFunctionService.isOutOfStock(product);
  const lowStock = catalogFunctionService.isLowStock(product);
  const maxQty = cartFunctionService.getMaxAllowedQuantity(product.stock);
  const relatedProducts = (relatedQuery.data?.data ?? [])
    .filter((item) => item.id !== product.id)
    .slice(0, APP_CONSTANTS.RelatedProductsDisplayCount);

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Shop</Link>
        <span>/</span>
        <Link to={`/?category=${encodeURIComponent(product.category.slug)}`}>
          {product.category.name}
        </Link>
        <span>/</span>
        <span aria-current="page">{product.title}</span>
      </nav>

      <article className="pdp-grid">
        <div className="pdp-media">
          <img src={resolveAssetUrl(product.imageUrl)} alt={product.title} />
        </div>

        <div className="pdp-info">
          <div className="inline-gap">
            <span className="badge badge--brand">{product.category.name}</span>
            <span className="badge badge--neutral">{product.brand}</span>
            <RatingStars rating={product.rating} />
          </div>

          <h1 className="pdp-title">{product.title}</h1>

          <div className="inline-gap pdp-price-row">
            <span className="pdp-price">{formatINR(product.price)}</span>
            <span className="muted-text text-xs">Inclusive of taxes · INR</span>
          </div>

          <div>
            {outOfStock ? (
              <span className="badge badge--danger">Currently out of stock</span>
            ) : lowStock ? (
              <span className="badge badge--warning">
                Low stock — only {product.stock} left
              </span>
            ) : (
              <span className="badge badge--success">
                <CheckCircle2 size={13} aria-hidden="true" />
                In stock ({product.stock} available)
              </span>
            )}
          </div>

          <p className="pdp-description">{product.description}</p>

          <div className="pdp-actions">
            <QuantityStepper
              label="Select quantity"
              value={quantity}
              max={maxQty}
              disabled={outOfStock}
              onChange={setQuantity}
            />

            <button
              type="button"
              className="btn btn--primary btn--lg pdp-add-btn"
              onClick={() => addToCart(quantity)}
              disabled={outOfStock || isAdding}
            >
              {isAdding ? (
                <span className="spinner" aria-hidden="true" />
              ) : (
                <ShoppingBag size={18} aria-hidden="true" />
              )}
              {outOfStock
                ? "Out of stock"
                : `Add to cart · ${formatINR(product.price * quantity)}`}
            </button>

            <WishlistButton product={product} variant="button" />
          </div>

          <div className="pdp-perks">
            <div className="perk-item">
              <Truck size={18} className="icon-brand" aria-hidden="true" />
              <span>Free shipping over ₹{APP_CONSTANTS.FreeShippingThresholdInr.toLocaleString("en-IN")}</span>
            </div>
            <div className="perk-item">
              <RefreshCw size={18} className="icon-brand" aria-hidden="true" />
              <span>Easy order cancellation</span>
            </div>
            <div className="perk-item">
              <ShieldCheck size={18} className="icon-brand" aria-hidden="true" />
              <span>Verified stock at checkout</span>
            </div>
          </div>
        </div>
      </article>

      {relatedProducts.length > 0 && (
        <section aria-labelledby="related-heading">
          <div className="row-between mb-md">
            <h2 id="related-heading" className="section-title mb-0">
              More in {product.category.name}
            </h2>
            <Link
              to={`/?category=${encodeURIComponent(product.category.slug)}`}
              className="btn btn--ghost btn--sm"
            >
              View all
            </Link>
          </div>
          <div className="product-grid">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
// #endregion

// #region Page Component
export default function ProductDetailPage() {
  const { id } = useParams();
  // The key resets the chosen quantity when moving between products.
  return <ProductDetailContent key={id} productId={Number(id)} />;
}
// #endregion
