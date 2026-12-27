import { createContext, useContext, useState, type ReactNode } from "react";

import { MAX_PER_DISH } from "../../content/rules";

type Basket = Record<string, number>;
type BasketValue = {
  basket: Basket;
  count: number;
  change: (id: string, delta: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const BasketContext = createContext<BasketValue | null>(null);

// Kept in memory only: the privacy notice promises no browser storage.
export function BasketProvider({ children }: { children: ReactNode }) {
  const [basket, setBasket] = useState<Basket>({});
  const change = (id: string, delta: number) =>
    setBasket((prev) => ({
      ...prev,
      [id]: Math.min(MAX_PER_DISH, Math.max(0, (prev[id] ?? 0) + delta)),
    }));
  const remove = (id: string) => setBasket((prev) => ({ ...prev, [id]: 0 }));
  const clear = () => setBasket({});
  const count = Object.values(basket).reduce((sum, quantity) => sum + quantity, 0);
  return (
    <BasketContext.Provider value={{ basket, count, change, remove, clear }}>
      {children}
    </BasketContext.Provider>
  );
}

export function useBasket() {
  const value = useContext(BasketContext);
  if (!value) throw new Error("useBasket must be used inside BasketProvider");
  return value;
}
