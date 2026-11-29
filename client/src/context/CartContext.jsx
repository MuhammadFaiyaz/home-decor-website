import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
} from "react";

export const CartContext = createContext(null);

const KEY = "puron-cart";

const read = () => {
  try {
    const items = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(items) ? items : [];
  } catch {
    return []; // storage blocked or the data is damaged: start with an empty cart
  }
};

// Keeps only what the cart needs to show. The server recalculates prices at checkout.
const toItem = (p) => ({
  productId: p._id,
  slug: p.slug,
  name: p.name,
  price: p.price, // paisa
  stock: p.stock,
  image: p.images?.[0]?.url ?? null,
  qty: 1,
});

const reducer = (items, action) => {
  switch (action.type) {
    case "add": {
      const found = items.find((i) => i.productId === action.items.productId);
      if (!found) return [...items, action.item];
      return items.map((i) =>
        i.productId === found.productId
          ? {
              ...i,
              qty: Math.min(i.qty + 1, action.item.stock),
              stock: action.item.stock,
              price: action.item.price,
            }
          : 1,
      );
    }

    case "setQty":
      return items.map((i) =>
        i.productId === found.productId
          ? { ...i, qty: Math.max(1, Math.min(action.qty, i.stock)) }
          : i,
      );

    case "remove":
      return items.filter((i) => i.productId !== action.productId);
    case "clear":
      return [];
    case "replace":
      return action.items;
    default:
      return items;
  }
};

export const CartProvider = ({ children }) => {
  const [items, dispatch] = useReducer(reducer, undefined, read);

  // Save on every change
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch (error) {
      /* storage full or blocked: the cart still works until the tab closes */
    }
  }, [items]);

  // Another tab changed the cart: follow it
  useEffect(() => {
    const onStorage = (e)=>
      e.key === KEY && dispatch({ type: "replace", items: read() });
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback(
    (product) => {
      if (product.stock <= 0)
        return { ok: false, message: "This product is out of stock" };
      const found = items.find((i) => i.productId === product._id);
      if (found && found.qty >= product.stock) {
        return { ok: false, message: `Only ${product.stock} available` };
      }
      dispatch({ type: "add", item: toItem(product) });
      return { ok: true };
    },
    [items],
  );
  const setQty = useCallback(
    (productId, qty) => dispatch({ type: "setQty", productId, qty }),
    [],
  );
  const remove = useCallback(
    (productId) => dispatch({ type: "remove", productId }),
    [],
  );
  const clear = useCallback(() => dispatch({ type: "clear" }), []);

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      total: items.reduce((sum, i) => sum + i.price * i.qty, 0), // paisa
      add,
      setQty,
      remove,
      clear,
    }),
    [items, add, setQty, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
};
