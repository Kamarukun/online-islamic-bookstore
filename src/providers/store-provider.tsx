"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  bookId: string;
  variantId: string | null;
  quantity: number;
};

type StoreContextValue = {
  cartCount: number;
  cartItems: CartItem[];
  cartReady: boolean;
  cartStorageError: string | null;
  addToCart: (bookId: string, variantId?: string, quantity?: number) => boolean;
  updateCartItem: (bookId: string, variantId: string | null, quantity: number) => void;
  removeCartItem: (bookId: string, variantId: string | null) => void;
  clearCart: () => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);
const STORAGE_KEY = "darul-ilmi-cart-v1";

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.bookId === "string" &&
    (typeof item.variantId === "string" || item.variantId === null) &&
    Number.isSafeInteger(item.quantity) &&
    Number(item.quantity) > 0
  );
}

function readStoredCart(): CartItem[] {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isCartItem)) {
    throw new Error("Data keranjang tersimpan tidak valid.");
  }
  return parsed;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartReady, setCartReady] = useState(false);
  const [cartStorageError, setCartStorageError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setCartItems(readStoredCart());
    } catch (error) {
      setCartStorageError(
        error instanceof Error ? error.message : "Keranjang lokal tidak dapat dibaca."
      );
    } finally {
      setCartReady(true);
    }
  }, []);

  useEffect(() => {
    if (!cartReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
      setCartStorageError(null);
    } catch {
      setCartStorageError("Perubahan keranjang tidak dapat disimpan di browser ini.");
    }
  }, [cartItems, cartReady]);

  const value = useMemo(
    () => ({
      cartCount: cartItems.reduce((total, item) => total + item.quantity, 0),
      cartItems,
      cartReady,
      cartStorageError,
      addToCart: (bookId: string, variantId?: string, quantity = 1) => {
        if (!bookId.trim() || !Number.isSafeInteger(quantity) || quantity < 1) {
          throw new RangeError("Barang keranjang harus memiliki ID dan jumlah positif.");
        }
        const existing = cartItems.find(
          (item) => item.bookId === bookId && item.variantId === (variantId ?? null)
        );
        if (quantity + (existing?.quantity ?? 0) > 100) return false;
        setCartItems((current) => {
          const existingIndex = current.findIndex(
            (item) => item.bookId === bookId && item.variantId === (variantId ?? null)
          );
          if (existingIndex < 0) {
            return [...current, { bookId, variantId: variantId ?? null, quantity }];
          }
          return current.map((item, index) =>
            index === existingIndex ? { ...item, quantity: item.quantity + quantity } : item
          );
        });
        return true;
      },
      updateCartItem: (bookId: string, variantId: string | null, quantity: number) => {
        if (!Number.isSafeInteger(quantity) || quantity < 1) {
          throw new RangeError("Jumlah keranjang harus bilangan bulat positif.");
        }
        setCartItems((current) =>
          current.map((item) =>
            item.bookId === bookId && item.variantId === variantId
              ? { ...item, quantity }
              : item
          )
        );
      },
      removeCartItem: (bookId: string, variantId: string | null) =>
        setCartItems((current) =>
          current.filter(
            (item) => item.bookId !== bookId || item.variantId !== variantId
          )
        ),
      clearCart: () => setCartItems([])
    }),
    [cartItems, cartReady, cartStorageError]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore harus digunakan di dalam StoreProvider.");
  return context;
}
