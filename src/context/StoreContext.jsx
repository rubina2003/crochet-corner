import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { apiFetch } from '../api/client';
import { useAuth } from './AuthContext';

const StoreContext = createContext(null);

const GUEST_CART_KEY = 'cc_guest_cart';
const GUEST_WISHLIST_KEY = 'cc_guest_wishlist';

function readStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function normalizeProduct(product) {
  return {
    product_id: Number(product.product_id ?? product.id),
    name: product.name,
    price: Number(product.price),
    price_unit: product.price_unit ?? null,
    image: product.image,
    category_slug: product.category_slug ?? '',
  };
}

export function StoreProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [zoomedImage, setZoomedImage] = useState(null);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    if (authLoading) return;
    let active = true;

    async function syncStore() {
      if (!user) {
        if (active) {
          setCart(readStorage(GUEST_CART_KEY));
          setWishlist(readStorage(GUEST_WISHLIST_KEY));
        }
        return;
      }

      const guestCart = readStorage(GUEST_CART_KEY);
      const guestWishlist = readStorage(GUEST_WISHLIST_KEY);

      try {
        let cartData;
        if (guestCart.length > 0) {
          cartData = await apiFetch('/cart.php', {
            method: 'POST',
            body: {
              items: guestCart.map((i) => ({
                product_id: i.product_id,
                quantity: i.quantity,
              })),
            },
          });
          localStorage.removeItem(GUEST_CART_KEY);
        } else {
          cartData = await apiFetch('/cart.php');
        }

        let wishData;
        if (guestWishlist.length > 0) {
          wishData = await apiFetch('/wishlist.php', {
            method: 'POST',
            body: {
              product_ids: guestWishlist.map((i) => i.product_id),
            },
          });
          localStorage.removeItem(GUEST_WISHLIST_KEY);
        } else {
          wishData = await apiFetch('/wishlist.php');
        }

        if (active) {
          setCart(cartData?.items ?? []);
          setWishlist(wishData?.items ?? []);
        }
      } catch {
        // fallback gracefully if server is unavailable
      }
    }

    syncStore();
    return () => {
      active = false;
    };
  }, [user, authLoading]);

  const addToCart = useCallback(
    async (product, quantity = 1) => {
      const normalized = normalizeProduct(product);
      if (user) {
        try {
          const data = await apiFetch('/cart.php', {
            method: 'POST',
            body: { product_id: normalized.product_id, quantity },
          });
          setCart(data.items);
          showToast(`Added "${normalized.name}" to cart`);
        } catch (err) {
          showToast(err.message, 'error');
        }
        return;
      }

      setCart((prev) => {
        const existing = prev.find((i) => i.product_id === normalized.product_id);
        const next = existing
          ? prev.map((i) =>
              i.product_id === normalized.product_id
                ? { ...i, quantity: i.quantity + quantity }
                : i
            )
          : [...prev, { ...normalized, quantity }];
        writeStorage(GUEST_CART_KEY, next);
        return next;
      });
      showToast(`Added "${normalized.name}" to cart`);
    },
    [user, showToast]
  );

  const updateCartQty = useCallback(
    async (productId, quantity) => {
      if (user) {
        try {
          const data = await apiFetch('/cart.php', {
            method: 'PUT',
            body: { product_id: productId, quantity },
          });
          setCart(data.items);
        } catch (err) {
          showToast(err.message, 'error');
        }
        return;
      }

      setCart((prev) => {
        const next =
          quantity <= 0
            ? prev.filter((i) => i.product_id !== productId)
            : prev.map((i) =>
                i.product_id === productId ? { ...i, quantity } : i
              );
        writeStorage(GUEST_CART_KEY, next);
        return next;
      });
    },
    [user, showToast]
  );

  const removeFromCart = useCallback(
    async (productId) => {
      if (user) {
        try {
          const data = await apiFetch(`/cart.php?product_id=${productId}`, {
            method: 'DELETE',
          });
          setCart(data.items);
          showToast('Item removed from cart');
        } catch (err) {
          showToast(err.message, 'error');
        }
        return;
      }

      setCart((prev) => {
        const next = prev.filter((i) => i.product_id !== productId);
        writeStorage(GUEST_CART_KEY, next);
        return next;
      });
      showToast('Item removed from cart');
    },
    [user, showToast]
  );

  const clearCart = useCallback(
    async (syncServer = true) => {
      if (user && syncServer) {
        try {
          const data = await apiFetch('/cart.php', { method: 'DELETE' });
          setCart(data.items);
        } catch (err) {
          showToast(err.message, 'error');
        }
        return;
      }

      setCart([]);
      localStorage.removeItem(GUEST_CART_KEY);
    },
    [user, showToast]
  );

  const toggleWishlist = useCallback(
    async (product) => {
      const normalized = normalizeProduct(product);
      if (user) {
        try {
          const data = await apiFetch('/wishlist.php', {
            method: 'POST',
            body: { product_id: normalized.product_id },
          });
          setWishlist(data.items);
          showToast(
            data.toggled === 'added'
              ? `Saved "${normalized.name}" to wishlist`
              : `Removed "${normalized.name}" from wishlist`
          );
        } catch (err) {
          showToast(err.message, 'error');
        }
        return;
      }

      const exists = wishlist.some((i) => i.product_id === normalized.product_id);
      const next = exists
        ? wishlist.filter((i) => i.product_id !== normalized.product_id)
        : [normalized, ...wishlist];
      setWishlist(next);
      writeStorage(GUEST_WISHLIST_KEY, next);
      showToast(
        exists
          ? `Removed "${normalized.name}" from wishlist`
          : `Saved "${normalized.name}" to wishlist`
      );
    },
    [user, wishlist, showToast]
  );

  const isWishlisted = useCallback(
    (productId) => wishlist.some((i) => i.product_id === Number(productId)),
    [wishlist]
  );

  const openZoom = useCallback((src, alt = 'Product preview') => {
    setZoomedImage({ src, alt });
  }, []);

  const closeZoom = useCallback(() => {
    setZoomedImage(null);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    [cart]
  );

  const wishlistCount = wishlist.length;

  const cartTotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
        0
      ),
    [cart]
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        cartCount,
        wishlistCount,
        cartTotal,
        zoomedImage,
        toasts,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
        openZoom,
        closeZoom,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return ctx;
}
