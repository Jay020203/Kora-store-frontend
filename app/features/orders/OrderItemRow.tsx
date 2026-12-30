import { Link } from "react-router";

import { resolveAssetUrl } from "~/shared/config/env";
import { formatINR } from "~/shared/utils/format";

import type { OrderItem } from "./orders.types";

interface OrderItemRowProps {
  item: OrderItem;
  /** Links the image and title to the product page. */
  linkToProduct?: boolean;
}

export function OrderItemRow({ item, linkToProduct = false }: OrderItemRowProps) {
  const productPath = `/products/${item.productId}`;
  const image = (
    <img
      src={resolveAssetUrl(item.imageUrl)}
      alt={item.title}
      className="order-thumb order-thumb--lg"
    />
  );

  return (
    <div className="order-item-row">
      {linkToProduct ? <Link to={productPath}>{image}</Link> : image}
      <div>
        <div className="order-item-row__title">
          {linkToProduct ? <Link to={productPath}>{item.title}</Link> : item.title}
        </div>
        <div className="muted-text text-xs">
          Qty {item.quantity} × {formatINR(item.unitPrice)}
        </div>
      </div>
      <strong className="tabular-nums">{formatINR(item.lineTotal)}</strong>
    </div>
  );
}
