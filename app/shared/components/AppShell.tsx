import { useCallback, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "~/features/auth";
import { useCart } from "~/features/cart";
import { useWishlist } from "~/features/wishlist";

import { MobileMenu } from "./MobileMenu";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { useToast } from "./ToastProvider";

export function AppShell({ children }: { children: ReactNode }) {
  const { logout } = useAuth();
  const { data: cart } = useCart();
  const { data: wishlist } = useWishlist();
  const toast = useToast();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const cartCount = cart?.itemCount ?? 0;
  const wishlistCount = wishlist?.length ?? 0;

  const closeMenu = useCallback(() => setIsMenuOpen(false), []);

  async function handleLogout() {
    await logout();
    closeMenu();
    toast.info("You have been signed out.");
    navigate("/");
  }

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

      <SiteHeader
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isMenuOpen={isMenuOpen}
        onOpenMenu={() => setIsMenuOpen(true)}
      />

      {isMenuOpen && (
        <MobileMenu
          cartCount={cartCount}
          wishlistCount={wishlistCount}
          onClose={closeMenu}
          onLogout={() => void handleLogout()}
        />
      )}

      <main id="main-content" className="main-content">
        {children}
      </main>

      <SiteFooter />
    </div>
  );
}
