import { Trash2 } from "lucide-react";
import { Link } from "react-router";

import { QuantityStepper } from "~/shared/components/QuantityStepper";
import { resolveAssetUrl } from "~/shared/config/env";
import { APP_CONSTANTS } from "~/shared/constants/app.constants";
import { formatINR } from "~/shared/utils/format";

import { cartFunctionService } from "./cart.function.service";
import type { CartItem } from "./cart.types";

interface CartItemRowProps {
  item: CartItem;
  /** The server reported that this item cannot be fulfilled as requested. */
  hasServerIssue: boolean;
  isUpdating: boolean;
  isRemoving: boolean;
  onQuantityChange: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
}

export function CartItemRow({
  item,
  hasServerIssue,
  isUpdating,
  isRemoving,
  onQuantityChange,
  onRemove,
}: CartItemRowProps) {
  const { product, quantity, availableStock } = item;
  const productPath = `/products/${product.id}`;
  const isOutOfStock = !item.available || availableStock <= 0;
  const exceedsStock = hasServerIssue || quantity > availableStock;

  function renderStockNotice() {
    if (isOutOfStock) {
      return (
        <span className="badge badge--danger self-start">
          Out of stock — remove to continue
        </span>
      );
    }
    if (exceedsStock) {
      return (
        <div className="inline-gap">
          <span className="badge badge--warning">
            Only {availableStock} available (you have {quantity})
          </span>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            disabled={isUpdating}
            onClick={() => onQuantityChange(product.id, availableStock)}
          >
            Adjust to {availableStock}
          </button>
        </div>
      );
    }
    if (availableStock <= APP_CONSTANTS.LowStockThreshold) {
      return (
        <span className="badge badge--warning self-start">
          Low stock: {availableStock} left
        </span>
      );
    }
    return null;
  }

  return (
    <article
      className={`cart-item${isOutOfStock || exceedsStock ? " has-issue" : ""}`}
    >
      <Link to={productPath}>
        <img
          src={resolveAssetUrl(product.imageUrl)}
          alt={product.title}
          className="cart-item__img"
        />
      </Link>

      <div className="cart-item__content">
        <div className="cart-item__top">
          <div className="stack-xs">
            <Link to={productPath} className="cart-item__title">
              {product.title}
            </Link>
            <span className="cart-item__meta">
              {product.brand} · {formatINR(product.price)} each
            </span>
          </div>
          <span className="cart-item__price">{formatINR(item.lineTotal)}</span>
        </div>

        {renderStockNotice()}

        <div className="cart-item__controls">
          <QuantityStepper
            label={`Quantity for ${product.title}`}
            value={quantity}
            max={cartFunctionService.getMaxAllowedQuantity(availableStock)}
            disabled={isUpdating}
            onChange={(next) => onQuantityChange(product.id, next)}
          />
          <button
            type="button"
            className="btn btn--ghost btn--sm btn--text-danger"
            disabled={isRemoving}
            onClick={() => onRemove(product.id)}
          >
            <Trash2 size={14} aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>
    </article>
  );
}
