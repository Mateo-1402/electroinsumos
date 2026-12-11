import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

export interface CartItem {
  id: string;
  code: string;
  name: string;
  specifications: string | null;
  quantity: number;
  price: number;
  unit?: string | null;
  /** Stock disponible al momento de agregar; limita la cantidad. */
  stock?: number;
}

type NewCartItem = Omit<CartItem, "quantity">;

interface CartContextType {
  items: CartItem[];
  addItem: (item: NewCartItem, quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
  openCart: () => void;
  setOpen: (open: boolean) => void;
}

const STORAGE_KEY = "electroinsumos.cart.v1";
const MAX_QUANTITY = 1000;

const CartContext = createContext<CartContextType | undefined>(undefined);

const clampQuantity = (quantity: number, stock?: number) => {
  const max = stock && stock > 0 ? Math.min(stock, MAX_QUANTITY) : MAX_QUANTITY;
  return Math.max(0, Math.min(Math.floor(quantity), max));
};

const loadCart = (): CartItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i): i is CartItem =>
        i && typeof i.id === "string" && typeof i.name === "string" &&
        typeof i.price === "number" && typeof i.quantity === "number" && i.quantity > 0
    );
  } catch {
    return [];
  }
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(loadCart);
  const [isOpen, setOpen] = useState(false);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  // La cotización se conserva aunque el cliente recargue o vuelva desde WhatsApp.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* almacenamiento lleno o bloqueado: el carrito sigue en memoria */
    }
  }, [items]);

  const openCart = useCallback(() => setOpen(true), []);

  const addItem = useCallback((item: NewCartItem, quantity = 1) => {
    const current = itemsRef.current.find((i) => i.id === item.id)?.quantity ?? 0;
    const limited = clampQuantity(current + quantity, item.stock) < current + quantity;
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      const next = clampQuantity((existing?.quantity ?? 0) + quantity, item.stock);
      if (next <= 0) return prev;
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, ...item, quantity: next } : i));
      }
      return [...prev, { ...item, quantity: next }];
    });
    toast.success(`${item.name} agregado a tu cotización`, {
      description: limited ? `Solo hay ${item.stock} disponibles.` : undefined,
      action: { label: "Ver cotización", onClick: () => setOpen(true) },
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    setItems((prev) =>
      prev.flatMap((i) => {
        if (i.id !== id) return [i];
        const next = clampQuantity(quantity, i.stock);
        return next > 0 ? [{ ...i, quantity: next }] : [];
      })
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      totalItems: items.reduce((sum, i) => sum + i.quantity, 0),
      totalPrice: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      isOpen,
      openCart,
      setOpen,
    }),
    [items, addItem, removeItem, updateQuantity, clearCart, isOpen, openCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
