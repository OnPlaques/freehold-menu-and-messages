import { createContext, useContext, useState, type ReactNode } from "react";

type Basket = Record<string, number>;
type BasketValue = {
  basket: Basket;
  count: number;
  change: (id: string, delta: number) => void;
  remove: (id: string) => void;
};

const BasketContext = createContext<BasketValue | null>(null);

// Kept in memory only: the privacy notice promises no browser storage.
export function BasketProvider({ children }: { children: ReactNode }) {
  const [basket, setBasket] = useState<Basket>({});
  const change = (id: string, delta: number) =>
    setBasket((prev) => ({ ...prev, [id]: Math.max(0, (prev[id] ?? 0) + delta) }));
  const remove = (id: string) => setBasket((prev) => ({ ...prev, [id]: 0 }));
  const count = Object.values(basket).reduce((sum, quantity) => sum + quantity, 0);
  return (
    <BasketContext.Provider value={{ basket, count, change, remove }}>
      {children}
    </BasketContext.Provider>
  );
}

export function useBasket() {
  const value = useContext(BasketContext);
  if (!value) throw new Error("useBasket must be used inside BasketProvider");
  return value;
}
