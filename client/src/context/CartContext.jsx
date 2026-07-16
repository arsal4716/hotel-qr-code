import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

export const CartContext = createContext(null);

const storageKey = (tableNumber) => `luxe-cart-table-${tableNumber}`;

export function CartProvider({ children }) {
  const [tableNumber, setTableNumberState] = useState(null);
  const [items, setItems] = useState([]);

  const setTableNumber = useCallback((num) => {
    if (num == null) return;
    setTableNumberState((prev) => (String(prev) === String(num) ? prev : String(num)));
  }, []);

  useEffect(() => {
    if (!tableNumber) return;
    try {
      const raw = localStorage.getItem(storageKey(tableNumber));
      setItems(raw ? JSON.parse(raw) : []);
    } catch {
      setItems([]);
    }
  }, [tableNumber]);

  useEffect(() => {
    if (!tableNumber) return;
    localStorage.setItem(storageKey(tableNumber), JSON.stringify(items));
  }, [items, tableNumber]);

  const addItem = useCallback((item) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.menuItemId === item.menuItemId);
      if (existing) {
        return prev.map((i) =>
          i.menuItemId === item.menuItemId
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        );
      }
      return [...prev, item];
    });
  }, []);

  const removeItem = useCallback((menuItemId) => {
    setItems((prev) => prev.filter((i) => i.menuItemId !== menuItemId));
  }, []);

  const updateQuantity = useCallback((menuItemId, quantity) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.menuItemId !== menuItemId)
        : prev.map((i) => (i.menuItemId === menuItemId ? { ...i, quantity } : i))
    );
  }, []);

  const updateNotes = useCallback((menuItemId, notes) => {
    setItems((prev) =>
      prev.map((i) => (i.menuItemId === menuItemId ? { ...i, notes } : i))
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    if (tableNumber) localStorage.removeItem(storageKey(tableNumber));
  }, [tableNumber]);

  const totalItems = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const totalAmount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity * i.price, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      tableNumber,
      setTableNumber,
      addItem,
      removeItem,
      updateQuantity,
      updateNotes,
      clearCart,
      totalItems,
      totalAmount,
    }),
    [
      items,
      tableNumber,
      setTableNumber,
      addItem,
      removeItem,
      updateQuantity,
      updateNotes,
      clearCart,
      totalItems,
      totalAmount,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
