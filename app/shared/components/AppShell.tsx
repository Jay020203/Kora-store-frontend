import { useCallback, useState, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import {
  Heart,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useAuth } from "~/features/auth/AuthContext";
import { useCart } from "~/features/cart/hooks";
import { SearchBar } from "~/features/catalog/SearchBar";
import { useWishlist } from "~/features/wishlist/hooks";
import { useToast } from "./ToastProvider";

export function AppShell({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { data: cart } = useCart();
  const { data: wishlist } = useWishlist();
  const toast = useToast();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = isAuthenticated ? (cart?.itemCount ?? 0) : 0;
  const wishlistCount = isAuthenticated ? (wishlist?.length ?? 0) : 0;

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  const handleLogout = useCallback(async () => {
    await logout();
    setMobileOpen(false);
    toast.info("You have been signed out.");
    navigate("/");
  }, [logout, toast, navigate]);

  return (
    <div className="app-shell">
      <div className="promo-bar">
        <div className="container promo-bar__inner">
          <span>Free shipping on orders above ₹1,500 after discount</span>
          <span>
            Use <span className="promo-bar__code">WELCOME10</span> for 10% off or{" "}
            <span className="promo-bar__code">SAVE20</span> on ₹3,000+
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand-mark" aria-label="Kora Store Home">
            <span className="brand-mark__badge" aria-hidden="true">
              K
            </span>
            <span>Kora</span>
          </Link>

          <SearchBar id="header-search-input" className="header-search" />

          <nav className="desktop-nav" aria-label="Primary navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
            >
              Shop
            </NavLink>
            {isAuthenticated && (
              <NavLink
                to="/orders"
                className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
              >
                <Package size={15} aria-hidden="true" />
                Orders
              </NavLink>
            )}
          </nav>

          <div className="header-actions">
            <Link
              to="/wishlist"
              className="icon-action"
              aria-label={`Wishlist (${wishlistCount} saved items)`}
            >
              <Heart size={19} aria-hidden="true" />
              <span className="icon-action__label">Wishlist</span>
              {wishlistCount > 0 && (
                <span className="icon-action__badge">{wishlistCount}</span>
              )}
            </Link>

            <Link
              to="/cart"
              className="icon-action"
              aria-label={`Shopping cart (${cartCount} items)`}
            >
              <ShoppingBag size={19} aria-hidden="true" />
              <span className="icon-action__label">Cart</span>
              {cartCount > 0 && <span className="icon-action__badge">{cartCount}</span>}
            </Link>

            {isAuthenticated ? (
              <Link to="/account" className="icon-action" aria-label="Account profile">
                <User size={19} aria-hidden="true" />
                <span className="icon-action__label">
                  {user?.name.split(" ")[0] || "Account"}
                </span>
              </Link>
            ) : (
              <Link to="/login" className="btn btn--primary btn--sm">
                Sign in
              </Link>
            )}

            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="mobile-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeMobile();
          }}
        >
          <aside className="mobile-drawer">
            <div className="mobile-drawer__head">
              <span className="brand-mark">
                <span className="brand-mark__badge" aria-hidden="true">
                  K
                </span>
                Kora
              </span>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={closeMobile}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            <SearchBar
              id="drawer-search-input"
              placeholder="Search products..."
              onAfterNavigate={closeMobile}
            />

            <nav className="mobile-drawer__nav" aria-label="Mobile navigation">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `mobile-drawer__link${isActive ? " is-active" : ""}`
                }
                onClick={closeMobile}
              >
                Shop Catalog
              </NavLink>
              <NavLink
                to="/wishlist"
                className={({ isActive }) =>
                  `mobile-drawer__link${isActive ? " is-active" : ""}`
                }
                onClick={closeMobile}
              >
                <span>Wishlist</span>
                {wishlistCount > 0 && (
                  <span className="badge badge--brand">{wishlistCount}</span>
                )}
              </NavLink>
              <NavLink
                to="/cart"
                className={({ isActive }) =>
                  `mobile-drawer__link${isActive ? " is-active" : ""}`
                }
                onClick={closeMobile}
              >
                <span>Shopping Cart</span>
                {cartCount > 0 && <span className="badge badge--brand">{cartCount}</span>}
              </NavLink>
              <NavLink
                to="/orders"
                className={({ isActive }) =>
                  `mobile-drawer__link${isActive ? " is-active" : ""}`
                }
                onClick={closeMobile}
              >
                Order History
              </NavLink>
              <NavLink
                to="/account"
                className={({ isActive }) =>
                  `mobile-drawer__link${isActive ? " is-active" : ""}`
                }
                onClick={closeMobile}
              >
                My Account
              </NavLink>
            </nav>

            <div style={{ marginTop: "auto" }}>
              {isAuthenticated ? (
                <button
                  type="button"
                  className="btn btn--secondary btn--block"
                  onClick={() => void handleLogout()}
                >
                  <LogOut size={16} aria-hidden="true" />
                  Sign out ({user?.email})
                </button>
              ) : (
                <div className="stack-sm">
                  <Link
                    to="/login"
                    className="btn btn--primary btn--block"
                    onClick={closeMobile}
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="btn btn--secondary btn--block"
                    onClick={closeMobile}
                  >
                    Create account
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      <main id="main-content" className="main-content">
        {children}
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="site-footer__grid">
            <div>
              <div className="site-footer__brand">Kora Store</div>
              <p style={{ fontSize: "0.875rem", maxWidth: "34ch", color: "#94a3b8" }}>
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
    </div>
  );
}
