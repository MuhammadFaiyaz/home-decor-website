import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { quoteCart } from "../api/cart.api.js";
import { useDebounce } from "./useDebounce.js";

// Asks the server for the real price and stock of everything in the cart.
// The request is built from the debounced text, so key and request always match.
export const useCartQuote = (items) => {
    const current = items.map((i) => `${i.productId}:${i.qty}`).join(",");
  // Waiting 500ms avoids one request for every click on "+"
  const signature = useDebounce(current, 500);

  const lines = signature
    ? signature.split(",").map((part) => {
        const [productId, qty] = part.split(":");
        return { productId, qty: Number(qty) };
      })
    : [];

  const query = useQuery({
    queryKey: ["cart-quote", signature],
    queryFn: () => quoteCart(lines),
    enabled: lines.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 0, // opening the cart always checks again
    retry: 1,
  });

  // True while the cart has changes that are not sent yet
  return { ...query, isOutdated: current !== signature };
};
