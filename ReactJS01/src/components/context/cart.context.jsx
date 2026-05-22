import React, {
  createContext,
  useState,
  useCallback,
  useEffect,
  useContext,
} from "react";
import axios from "../../util/axios.customize";
import { AuthContext } from "./auth.context";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [], totalPrice: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { auth } = useContext(AuthContext);
  const isAuthenticated = Boolean(auth?.isAuthenticated);
  const cartStorageKey = "guest_cart";

  const normalizeItem = (item) => {
    if (!item) return item;
    if (item.productId && typeof item.productId === "object") {
      return item;
    }

    return {
      ...item,
      productId: {
        _id: item.productId,
        name: item.name || "Sản phẩm",
        images: item.images || [],
        price: item.price,
      },
    };
  };

  const calculateTotal = (items = []) =>
    items.reduce(
      (sum, item) => sum + (item.price || 0) * (item.quantity || 0),
      0,
    );

  const readGuestCart = () => {
    try {
      const raw = localStorage.getItem(cartStorageKey);
      if (!raw) return { items: [], totalPrice: 0 };

      const parsed = JSON.parse(raw);
      const items = Array.isArray(parsed?.items)
        ? parsed.items.map(normalizeItem)
        : [];
      return { items, totalPrice: calculateTotal(items) };
    } catch {
      return { items: [], totalPrice: 0 };
    }
  };

  const saveGuestCart = (items) => {
    const normalizedItems = items.map(normalizeItem);
    const nextCart = {
      items: normalizedItems,
      totalPrice: calculateTotal(normalizedItems),
    };

    localStorage.setItem(cartStorageKey, JSON.stringify(nextCart));
    setCart(nextCart);
    return nextCart;
  };

  const toCartState = (responseCart) => ({
    ...responseCart,
    items: (responseCart?.items || []).map(normalizeItem),
  });

  const fetchServerCart = useCallback(async () => {
    const response = await axios.get("/v1/api/cart");
    if (response.errorCode === 0) {
      setCart(toCartState(response.data));
      return;
    }

    throw new Error(response.message || "Failed to fetch cart");
  }, []);

  const mergeGuestCartToServer = useCallback(
    async (guestCart) => {
      if (!guestCart?.items?.length || !isAuthenticated) return;

      for (const item of guestCart.items) {
        await axios.post("/v1/api/cart/add", {
          productId: item.productId._id,
          quantity: item.quantity,
        });
      }

      localStorage.removeItem(cartStorageKey);
    },
    [isAuthenticated],
  );

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (!isAuthenticated) {
        setCart(readGuestCart());
        return;
      }

      const guestCart = readGuestCart();
      if (guestCart.items.length > 0) {
        await mergeGuestCartToServer(guestCart);
      }

      await fetchServerCart();
    } catch (err) {
      setError(err.message);
      console.error("Fetch cart error:", err);
    } finally {
      setLoading(false);
    }
  }, [fetchServerCart, isAuthenticated, mergeGuestCartToServer]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = useCallback(
    async (product, quantity = 1) => {
      try {
        setError(null);

        if (!isAuthenticated) {
          const currentCart = readGuestCart();
          const existingItem = currentCart.items.find(
            (item) => item.productId._id === product._id,
          );

          const nextItems = existingItem
            ? currentCart.items.map((item) =>
                item.productId._id === product._id
                  ? { ...item, quantity: item.quantity + quantity }
                  : item,
              )
            : [
                ...currentCart.items,
                normalizeItem({
                  productId: product._id,
                  name: product.name,
                  images: product.images || [],
                  price: product.price,
                  quantity,
                }),
              ];

          const nextCart = saveGuestCart(nextItems);
          return {
            success: true,
            message: "Added to cart successfully",
            data: nextCart,
          };
        }

        const response = await axios.post("/v1/api/cart/add", {
          productId: product._id,
          quantity,
        });

        if (response.errorCode === 0) {
          setCart(toCartState(response.data));
          return { success: true, message: response.message };
        }

        setError(response.message || "Add to cart failed");
        return {
          success: false,
          message: response.message || "Add to cart failed",
        };
      } catch (err) {
        setError(err.message);
        return { success: false, message: err.message };
      }
    },
    [isAuthenticated],
  );

  const updateCartItem = useCallback(
    async (productId, quantity) => {
      try {
        setError(null);

        if (!isAuthenticated) {
          const currentCart = readGuestCart();
          const nextItems = currentCart.items
            .map((item) =>
              item.productId._id === productId ? { ...item, quantity } : item,
            )
            .filter((item) => item.quantity > 0);

          const nextCart = saveGuestCart(nextItems);
          return {
            success: true,
            message: "Updated cart successfully",
            data: nextCart,
          };
        }

        const response = await axios.put("/v1/api/cart/update", {
          productId,
          quantity,
        });

        if (response.errorCode === 0) {
          setCart(toCartState(response.data));
          return { success: true, message: response.message };
        }

        setError(response.message || "Update cart failed");
        return {
          success: false,
          message: response.message || "Update cart failed",
        };
      } catch (err) {
        setError(err.message);
        return { success: false, message: err.message };
      }
    },
    [isAuthenticated],
  );

  const removeFromCart = useCallback(
    async (productId) => {
      try {
        setError(null);

        if (!isAuthenticated) {
          const currentCart = readGuestCart();
          const nextItems = currentCart.items.filter(
            (item) => item.productId._id !== productId,
          );
          const nextCart = saveGuestCart(nextItems);
          return {
            success: true,
            message: "Removed from cart successfully",
            data: nextCart,
          };
        }

        const response = await axios.post("/v1/api/cart/remove", { productId });

        if (response.errorCode === 0) {
          setCart(toCartState(response.data));
          return { success: true, message: response.message };
        }

        setError(response.message || "Remove from cart failed");
        return {
          success: false,
          message: response.message || "Remove from cart failed",
        };
      } catch (err) {
        setError(err.message);
        return { success: false, message: err.message };
      }
    },
    [isAuthenticated],
  );

  const clearCart = useCallback(async () => {
    try {
      setError(null);

      if (!isAuthenticated) {
        const nextCart = saveGuestCart([]);
        return {
          success: true,
          message: "Cart cleared successfully",
          data: nextCart,
        };
      }

      const response = await axios.post("/v1/api/cart/clear");

      if (response.errorCode === 0) {
        setCart(toCartState(response.data));
        return { success: true, message: response.message };
      }

      setError(response.message || "Clear cart failed");
      return {
        success: false,
        message: response.message || "Clear cart failed",
      };
    } catch (err) {
      setError(err.message);
      return { success: false, message: err.message };
    }
  }, [isAuthenticated]);

  const getCartTotals = () => ({
    itemCount: cart?.items?.length || 0,
    totalQuantity:
      (cart?.items || []).reduce((s, it) => s + (it.quantity || 0), 0) || 0,
    totalPrice: cart?.totalPrice || 0,
  });

  const value = {
    cart,
    loading,
    error,
    fetchCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    getCartTotals,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = React.useContext(CartContext);
  if (!context) {
    console.warn(
      "useCart called outside CartProvider — returning fallback API",
    );
    const noop = async () => ({ success: false, message: "No cart provider" });
    return {
      cart: { items: [], totalPrice: 0 },
      loading: false,
      error: null,
      fetchCart: () => {},
      addToCart: noop,
      updateCartItem: noop,
      removeFromCart: noop,
      clearCart: noop,
      getCartTotals: () => ({ itemCount: 0, totalQuantity: 0, totalPrice: 0 }),
    };
  }

  return context;
};
