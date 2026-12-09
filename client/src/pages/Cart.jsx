import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router";
import CartLine from "../components/cart/CartLine.jsx";
import OrderSummary from "../components/cart/OrderSummary.jsx";
import Alert from "../components/ui/Alert.jsx";
import Button, { buttonStyles } from "../components/ui/Button.jsx";
import { CartIcon } from "../components/ui/icons.jsx";
import { SITE } from "../config/site.js";
import { useCart } from "../hooks/useCart.js";
import { useCartQuote } from "../hooks/useCartQuote.js";
import { formatPrice } from "../utils/money.js";

const Cart = () => {
  const { items, count, total, setQty, remove, sync } = useCart();
  const quote = useCartQuote(items);
  const [notices, setNotices] = useState([]);

  // The latest cart, readable inside the effect below without re-running it
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // The server answered: tell the shopper what changed, then fix the cart
  useEffect(() => {
    if (!quote.data || quote.isPlaceholderData) return;

    const messages = [];
    for (const line of quote.data.lines) {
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
    sync(quote.data.lines);
  }, [quote.data, quote.isPlaceholderData, sync]);

  const handleRemove = (item) => {
    remove(item.productId);
    toast(`${item.name} removed from cart`, { id: "cart-removed" });
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
        <title>{`Cart | ${SITE.name}`}</title>
        <meta name="robots" content="noindex" />
        <CartIcon className="size-12 text-ink-soft" />
        <h1 className="font-serif text-2xl font-semibold text-ink">
          Your cart is empty
        </h1>
        <p className="text-ink-soft">
          Add something you like and it will wait for you here.
        </p>
        {notices.length > 0 && (
          <div role="status" className="w-full text-left">
            <Alert variant="warning">{notices.join(" ")}</Alert>
          </div>
        )}
        <Link to="/shop" className={buttonStyles({ className: "mt-2" })}>
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 pb-20 lg:pb-0">
      <title>{`Cart | ${SITE.name}`}</title>
      <meta name="robots" content="noindex" />

      <h1 className="font-serif text-2xl font-semibold text-brand-navy md:text-3xl">
        Your cart{" "}
        <span className="font-sans text-sm font-semibold text-ink-soft">
          {count} {count === 1 ? "item" : "items"}
        </span>
      </h1>

      {notices.length > 0 && (
        <div role="status">
          <Alert variant="warning" title="Your cart was updated">
            <ul className="list-disc pl-4">
              {notices.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
            <Button
              variant="ghost"
              onClick={() => setNotices([])}
              className="mt-1"
            >
              Dismiss
            </Button>
          </Alert>
        </div>
      )}

      {quote.isError && (
        <Alert variant="info">
          We could not check the latest prices. They will be checked again at
          checkout.
        </Alert>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_22rem] lg:gap-6">
        <ul
          aria-label="Items in your cart"
          className="border border-line bg-surface"
        >
          {items.map((item) => (
            <CartLine
              key={item.productId}
              item={item}
              onQty={setQty}
              onRemove={handleRemove}
            />
          ))}
        </ul>

        <OrderSummary
          count={count}
          subtotal={total}
          checking={quote.isFetching}
        />
      </div>

         {/* Phones: the checkout button sits at the bottom of the screen */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface p-3 lg:hidden">
        <Link
          to="/checkout"
          className={buttonStyles({ fullWidth: true, className: "rounded-none" })}
        >
          Checkout · {formatPrice(total)}
        </Link>
      </div>
    </div>
  );
};
export default Cart;
