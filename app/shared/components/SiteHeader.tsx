import { Heart, Menu, Package, ShoppingBag, User } from "lucide-react";
import { Link, NavLink } from "react-router";

import { useAuth } from "~/features/auth";
import { SearchBar } from "~/features/catalog/SearchBar";
import { getNavLinkClass } from "~/shared/utils/navLink";

interface SiteHeaderProps {
  cartCount: number;
  wishlistCount: number;
  isMenuOpen: boolean;
  onOpenMenu: () => void;
}

export function SiteHeader({
  cartCount,
  wishlistCount,
  isMenuOpen,
  onOpenMenu,
}: SiteHeaderProps) {
  const { user, isAuthenticated } = useAuth();

  return (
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
            className={getNavLinkClass("nav-link")}
          >
            Shop
          </NavLink>
          {isAuthenticated && (
            <NavLink
              to="/orders"
              className={getNavLinkClass("nav-link")}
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
            aria-expanded={isMenuOpen}
            onClick={onOpenMenu}
          >
            <Menu size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
