import { Link } from "react-router";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div>
            <div className="site-footer__brand">Kora Store</div>
            <p className="site-footer__about">
              Thoughtfully crafted everyday essentials across electronics, apparel,
              home, kitchen, and travel — powered by a modern React &amp; TanStack
              Query storefront.
            </p>
          </div>
          <div>
            <h3 className="site-footer__heading">Shop</h3>
            <ul className="site-footer__list">
              <li><Link to="/">All Products</Link></li>
              <li><Link to="/?category=electronics">Electronics</Link></li>
              <li><Link to="/?category=clothing">Clothing</Link></li>
              <li><Link to="/?category=home-living">Home &amp; Living</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="site-footer__heading">Customer</h3>
            <ul className="site-footer__list">
              <li><Link to="/account">Account &amp; Addresses</Link></li>
              <li><Link to="/orders">Order History</Link></li>
              <li><Link to="/wishlist">Saved Wishlist</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="site-footer__heading">Demo Coupons</h3>
            <ul className="site-footer__list">
              <li><strong>WELCOME10</strong> — 10% off any order</li>
              <li><strong>SAVE20</strong> — 20% off ₹3,000+</li>
              <li>Free shipping on ₹1,500+</li>
            </ul>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>© {new Date().getFullYear()} Kora Store — React.js Technical Assessment</span>
          <span>Simulated payments only · All prices in INR (₹)</span>
        </div>
      </div>
    </footer>
  );
}
