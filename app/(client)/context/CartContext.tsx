"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "samyra-cart";

export type CartItem = {
  key: string;
  productId: number;
  name: string;
  image: string;
  price: number;
  size?: string;
  color?: string;
  maxStock: number;
  quantity: number;
};

type AddInput = Omit<CartItem, "key" | "quantity"> & { quantity?: number };

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  hydrated: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (input: AddInput) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

function itemKey(productId: number, size?: string, color?: string) {
  return `${productId}::${size ?? ""}::${color ?? ""}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        // Hydrating from localStorage is an external-store read; there is no
        // server equivalent to initialise from.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (Array.isArray(parsed)) setItems(parsed as CartItem[]);
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, hydrated]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const addItem = useCallback((input: AddInput) => {
    const quantity = Math.max(1, input.quantity ?? 1);
    const key = itemKey(input.productId, input.size, input.color);
    const maxStock = Math.max(0, Math.floor(input.maxStock));

    if (maxStock <= 0) return;

    setItems((current) => {
      const existing = current.find((item) => item.key === key);
      if (existing) {
        const limit = Math.max(0, Math.floor(input.maxStock));
        if (limit <= 0) return current.filter((item) => item.key !== key);
        const nextQuantity = Math.min(existing.quantity + quantity, limit);
        return current.map((item) =>
          item.key === key
            ? { ...item, quantity: nextQuantity, maxStock: limit }
            : item,
        );
      }
      return [
        ...current,
        { ...input, maxStock, key, quantity: Math.min(quantity, maxStock) },
      ];
    });

    setIsOpen(true);
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setItems((current) =>
      current
        .map((item) => {
          if (item.key !== key) return item;
          const limit = Math.max(0, Math.floor(item.maxStock));
          if (limit <= 0) return { ...item, quantity: 0 };
          return {
            ...item,
            quantity: Math.max(0, Math.min(quantity, limit)),
          };
        })
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((current) => current.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((total, item) => total + item.quantity, 0);
    const subtotal = items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );

    return {
      items,
      count,
      subtotal,
      isOpen,
      hydrated,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      setQuantity,
      removeItem,
      clearCart,
    };
  }, [items, isOpen, hydrated, addItem, setQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
