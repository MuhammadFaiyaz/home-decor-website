import { useCallback, useEffect, useRef, useState } from "react";
import { formatPrice } from "../utils/money.js";
import { useCart } from "./useCart.js";
import { useCartQuote } from "./useCartQuote.js";

// Checks the cart against the server and reports what changed
export const useCartSync = () => {
  const { items, sync } = useCart();
  const { data, isError, isFetching, isPlaceholderData, isOutdated } =
    useCartQuote(items);
  const [notices, setNotices] = useState([]);

  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    if (!data || isPlaceholderData || isOutdated) return;

    const messages = [];
    for (const line of data.lines) {
      const local = itemsRef.current.find(
        (i) => i.productId === line.productId,
      );
      if (!local) continue;

      if (line.status === "unavailable") {
        messages.push(`${local.name} is no longer available and was removed.`);
      } else if (line.status === "soldOut") {
        messages.push(`${local.name} is out of stock and was removed.`);
      } else if (line.status === "reduced") {
        messages.push(
          `Only ${line.qty} of ${local.name} left. We updated the quantity.`,
        );
      } else if (line.price !== local.price) {
        messages.push(
          `The price of ${local.name} is now ${formatPrice(line.price)}.`,
        );
      }
    }

    if (messages.length)
      setNotices((old) => [...new Set([...old, ...messages])]);
    sync(data.lines);
  }, [data, isPlaceholderData, isOutdated, sync]);

  const dismiss = useCallback(() => setNotices([]), []);

  return { checking: isOutdated || isFetching, isError, notices, dismiss };
};