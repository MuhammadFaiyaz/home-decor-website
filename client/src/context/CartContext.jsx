import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";

export const CartContext = createContext(null);

const KEY = "puron-cart";

// Anything that is not a real number becomes the fallback, so NaN can never get in
const num = (value, fallback = 0) =>
  Number.isFinite(Number(value)) ? Number(value) : fallback;

// A valid cart line: an object with an id, a price and a whole quantity above zero
const isValid = (i) =>
  i !== null &&
  typeof i === "object" &&
  typeof i.productId === "string" &&
  Number.isFinite(i.price) &&
  Number.isInteger(i.qty) &&
  i.qty > 0;

const read = () => {
  try {
    const items = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(items) ? items.filter(isValid) : [];
  } catch {
    return []; // storage blocked or the data is damaged: start with an empty cart
  }
};

// Keeps only what the cart needs to show. The server recalculates prices at checkout.
const toItem = (p) => ({
  productId: p._id,
  slug: p.slug,
  name: p.name,
  price: num(p.price), // paisa
  stock: num(p.stock),
  image: p.images?.[0]?.url ?? null,
  qty: 1,
});

// Pure function: never changes `items`, always returns a new, cleaned array
const reducer = (items, action) => {
  let next;

  switch (action.type) {
    case "add": {
      const { item, qty } = action;
      const index = items.findIndex((i) => i.productId === item.productId);
      if (index === -1) {
        next = [...items, { ...item, qty: Math.min(qty, item.stock) }];
      } else {
        next = items.map((existing, position) =>
          position === index
            ? {
                ...existing,
                qty: Math.min(existing.qty + qty, item.stock),
                stock: item.stock,
                price: item.price,
              }
            : existing,
        );
      }
      break;
    }
    case "setQty":
      next = items.map((item) =>
        item.productId === action.productId
          ? { ...item, qty: Math.max(1, Math.min(action.qty, item.stock)) }
          : item,
      );
      break;
    case "remove":
      next = items.filter((item) => item.productId !== action.productId);
      break;
    case "clear":
      next = [];
      break;
    case "sync": {
      const byId = new Map(action.lines.map((line) => [line.productId, line]));
      const synced = items.flatMap((item) => {
        const line = byId.get(item.productId);
        if (!line) return [item]; // the server said nothing about it: keep it
        if (line.status === "unavailable" || line.status === "soldOut")
          return [];
        return [
          {
            ...item,
            name: line.name,
            slug: line.slug,
            image: line.image,
            price: line.price,
            stock: line.stock,
            qty: line.qty,
          },
        ];
      });

      // Nothing changed: return the very same array so React does not render in a loop
      return JSON.stringify(synced) === JSON.stringify(items)
        ? items
        : synced.filter(isValid);
    }
    case "replace":
      next = Array.isArray(action.items) ? action.items : [];
      break;
    default:
      next = items;
  }

  return next.filter(isValid);
};

export const CartProvider = ({ children }) => {
  const [items, dispatch] = useReducer(reducer, undefined, read);

  // Always holds the latest cart, so the storage listener never reads an old copy
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Save, but only when the stored text is different. This stops two tabs from
  // writing the same cart back and forth and overwriting newer changes.
  useEffect(() => {
    try {
      const json = JSON.stringify(items);
      if (localStorage.getItem(KEY) !== json) localStorage.setItem(KEY, json);
    } catch {
      /* storage full or blocked: the cart still works until the tab closes */
    }
  }, [items]);

  // Another tab changed the cart: follow it, only if it really differs from ours
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== KEY && e.key !== null) return; // null means storage was cleared
      const next = read();
      if (JSON.stringify(next) !== JSON.stringify(itemsRef.current)) {
        dispatch({ type: "replace", items: next });
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback(
    (product, qty = 1) => {
      if (!(product.stock > 0)) {
        return { ok: false, message: "This product is out of stock" };
      }

      const wanted = Math.max(1, Math.floor(Number(qty)) || 1);
      const inCart = items.find((i) => i.productId === product._id)?.qty ?? 0;
      const room = product.stock - inCart;

      if (room <= 0)
        return { ok: false, message: `Only ${product.stock} available` };

      const added = Math.min(wanted, room);
      dispatch({ type: "add", item: toItem(product), qty: added });

      return { ok: true, added, limited: added < wanted };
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
  const sync = useCallback((lines) => dispatch({ type: "sync", lines }), []);
  const value = useMemo(
    () => ({
      items,
      count: items.reduce((n, i) => n + num(i.qty), 0),
      total: items.reduce((sum, i) => sum + num(i.price) * num(i.qty), 0), // paisa
      add,
      setQty,
      remove,
      clear,
      sync
    }),
    [items, add, setQty, remove, clear,sync],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
