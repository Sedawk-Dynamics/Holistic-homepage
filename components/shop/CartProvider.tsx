"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, Sellable } from "@/lib/shop";
import { CartDrawer } from "./CartDrawer";

const STORAGE_KEY = "hhpf-cart-v1";

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  /** False until the saved cart has been read, so nothing flashes "empty". */
  ready: boolean;
  add: (item: Sellable, qty?: number) => void;
  setQty: (sku: string, qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readSaved(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((i) => i && typeof i.sku === "string" && i.qty > 0)
      : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setItems(readSaved());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Private mode / storage blocked: the cart still works for this visit.
    }
  }, [items, ready]);

  const add = useCallback((item: Sellable, qty = 1) => {
    setItems((current) => {
      const existing = current.find((i) => i.sku === item.sku);
      if (existing) {
        return current.map((i) => (i.sku === item.sku ? { ...i, qty: i.qty + qty } : i));
      }
      return [...current, { ...item, qty }];
    });
    setDrawerOpen(true);
  }, []);

  const setQty = useCallback((sku: string, qty: number) => {
    setItems((current) =>
      qty <= 0
        ? current.filter((i) => i.sku !== sku)
        : current.map((i) => (i.sku === sku ? { ...i, qty } : i))
    );
  }, []);

  const remove = useCallback(
    (sku: string) => setItems((current) => current.filter((i) => i.sku !== sku)),
    []
  );
  const clear = useCallback(() => setItems([]), []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      total: items.reduce((sum, i) => sum + i.qty * i.price, 0),
      ready,
      add,
      setQty,
      remove,
      clear,
      drawerOpen,
      openDrawer,
      closeDrawer,
    }),
    [items, ready, add, setQty, remove, clear, drawerOpen, openDrawer, closeDrawer]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDrawer />
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
