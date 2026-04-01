"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { PRODUCTS } from "@/lib/products";

type CartMap = Record<number, number>;

type CartContextValue = {
  cart: CartMap;
  addToCart: (productId: number) => void;
  setQty: (productId: number, qty: number) => void;
  count: number;
  subtotal: number;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartMap>({});

  const addToCart = (productId: number) => {
    setCart((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + 1 }));
  };

  const setQty = (productId: number, qty: number) => {
    setCart((prev) => ({ ...prev, [productId]: Math.max(0, qty) }));
  };

  const count = useMemo(() => Object.values(cart).reduce((a, b) => a + b, 0), [cart]);
  const subtotal = useMemo(
    () =>
      PRODUCTS.reduce((sum, p) => {
        return sum + (cart[p.id] || 0) * p.priceXaf;
      }, 0),
    [cart]
  );

  return (
    <CartContext.Provider value={{ cart, addToCart, setQty, count, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return value;
}
