import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getDashboardData } from "../services/api.js";

const DataContext = createContext(null);

// Loads products, users and orders once and shares them with every page.
export function DataProvider({ children }) {
  const [data, setData] = useState({ products: [], users: [], carts: [] });
  const [status, setStatus] = useState("loading"); // "loading" | "success" | "error"
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    setStatus("loading");
    getDashboardData()
      .then((result) => {
        if (ignore) return;
        setData(result);
        setStatus("success");
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.message);
        setStatus("error");
      });
    return () => {
      ignore = true;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  // The demo API does not store changes, so we keep them in local state
  const addProduct = useCallback((product) => {
    setData((current) => ({ ...current, products: [product, ...current.products] }));
  }, []);

  const removeProduct = useCallback((id) => {
    setData((current) => ({ ...current, products: current.products.filter((p) => p.id !== id) }));
  }, []);

  const value = useMemo(
    () => ({ ...data, status, error, retry, addProduct, removeProduct }),
    [data, status, error, retry, addProduct, removeProduct]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used inside DataProvider");
  return context;
}
