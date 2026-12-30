import { useRef } from "react";
import { LogOut, X } from "lucide-react";
import { Link, NavLink } from "react-router";

import { useAuth } from "~/features/auth";
import { SearchBar } from "~/features/catalog/SearchBar";
import { useDialogBehavior } from "~/shared/hooks/useDialogBehavior";
import { getNavLinkClass } from "~/shared/utils/navLink";

interface MobileMenuProps {
  cartCount: number;
  wishlistCount: number;
  onClose: () => void;
  onLogout: () => void;
}

/** Render this only while the menu is open. */
export function MobileMenu({
  cartCount,
  wishlistCount,
  onClose,
  onLogout,
}: MobileMenuProps) {
  const { user, isAuthenticated } = useAuth();
  const menuRef = useRef<HTMLDivElement>(null);
  useDialogBehavior(menuRef, { onClose });

  return (
    <div
      className="mobile-drawer-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={menuRef}
        className="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile menu"
        tabIndex={-1}
      >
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
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <SearchBar
          id="drawer-search-input"
          placeholder="Search products..."
          onAfterNavigate={onClose}
        />

        <nav className="mobile-drawer__nav" aria-label="Mobile navigation">
          <NavLink
            to="/"
            end
            className={getNavLinkClass("mobile-drawer__link")}
            onClick={onClose}
          >
            Shop Catalog
          </NavLink>
          <NavLink
            to="/wishlist"
            className={getNavLinkClass("mobile-drawer__link")}
            onClick={onClose}
          >
            <span>Wishlist</span>
            {wishlistCount > 0 && (
              <span className="badge badge--brand">{wishlistCount}</span>
            )}
          </NavLink>
          <NavLink
            to="/cart"
            className={getNavLinkClass("mobile-drawer__link")}
            onClick={onClose}
          >
            <span>Shopping Cart</span>
            {cartCount > 0 && <span className="badge badge--brand">{cartCount}</span>}
          </NavLink>
          <NavLink
            to="/orders"
            className={getNavLinkClass("mobile-drawer__link")}
            onClick={onClose}
          >
            Order History
          </NavLink>
          <NavLink
            to="/account"
            className={getNavLinkClass("mobile-drawer__link")}
            onClick={onClose}
          >
            My Account
          </NavLink>
        </nav>

        <div className="mobile-drawer__footer">
          {isAuthenticated ? (
            <button
              type="button"
              className="btn btn--secondary btn--block"
              onClick={onLogout}
            >
              <LogOut size={16} aria-hidden="true" />
              Sign out ({user?.email})
            </button>
          ) : (
            <div className="stack-sm">
              <Link
                to="/login"
                className="btn btn--primary btn--block"
                onClick={onClose}
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="btn btn--secondary btn--block"
                onClick={onClose}
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
