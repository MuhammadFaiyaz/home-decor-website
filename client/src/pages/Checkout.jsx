import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, Navigate, useNavigate } from "react-router";
import { parseAxiosError } from "../api/axios.js";
import AddressForm from "../components/checkout/AddressForm.jsx";
import Alert from "../components/ui/Alert.jsx";
import Button from "../components/ui/Button.jsx";
import { estimateCourierFee } from "../config/bangladesh.js";
import { SITE } from "../config/site.js";
import { useAuth } from "../hooks/useAuth.js";
import { useCart } from "../hooks/useCart.js";
import { useCreateOrder } from "../hooks/useCreateOrder.js";
import { resized } from "../utils/imageUrl.js";
import { formatPrice } from "../utils/money.js";
import { checkoutSchema } from "../utils/validators.js";
import { useSettings } from "../hooks/useSettings.js";

const row = "flex items-center justify-between gap-3 text-ink";

const Checkout = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { items, count, total: subtotal, clear } = useCart();
  const { mutateAsync, isPending } = useCreateOrder();
  const [formError, setFormError] = useState("");
  const settingsQuery = useSettings();
  const [oldFee, setOldFee] = useState(null); // { district, fee }

  // One key per checkout: a double click or a retry sends the same key,
  // so the server returns the first order instead of creating a second one
  const keyRef = useRef(null);
  // After a successful order the cart is cleared: do not bounce to /cart
  const placedRef = useRef(false);

  const form = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customer: { name: "", phone: "", email: "" },
      shippingAddress: { district: "", area: "", address: "", note: "" },
    },
  });

  // Logged-in shoppers get name and email filled in, but never overwrite typing
  useEffect(() => {
    if (!user) return;
    if (!form.getValues("customer.name"))
      form.setValue("customer.name", user.name ?? "");
    if (!form.getValues("customer.email"))
      form.setValue("customer.email", user.email ?? "");
  }, [user, form]);

  const district = form.watch("shippingAddress.district");
  const courierFee = estimateCourierFee(district, subtotal, settingsQuery.data);

  if (items.length === 0 && !placedRef.current) {
    return <Navigate to="/cart" replace />;
  }

  const submit = form.handleSubmit(async (values) => {
    setFormError("");
    keyRef.current ??= crypto.randomUUID();

    try {
      const order = await mutateAsync({
        customer: {
          name: values.customer.name,
          phone: values.customer.phone,
          email: values.customer.email || undefined,
        },
        shippingAddress: {
          district: values.shippingAddress.district,
          area: values.shippingAddress.area,
          address: values.shippingAddress.address,
          note: values.shippingAddress.note || undefined,
        },
        items: items.map(({ productId, qty }) => ({ productId, qty })),
        expectedCourierFee: courierFee,
        expectedSubtotal: subtotal,
        idempotencyKey: keyRef.current,
      });

      placedRef.current = true;
      navigate(`/order-success/${order.orderNumber}`, {
        replace: true,
        state: { order },
      });
      clear();
    } catch (error) {
      const { message, errors } = parseAxiosError(error);

      if (errors.some((e) => e.field === "courierFee")) {
        const { district: chosen } = values.shippingAddress;
        const { data } = await settingsQuery.refetch();

        // Same fee after refetch: a product price changed, the cart will sync it
        if (estimateCourierFee(chosen, subtotal, data) === courierFee) {
          toast.error("Some prices have changed");
          navigate("/cart");
          return;
        }
        setOldFee({ district: chosen, fee: courierFee });
        setFormError(message);
        toast.error(message);
        return;
      }
      // Stock or price changed: the cart page re-checks and explains each item
      if (error.response?.status === 409) {
        toast.error("Some items in your cart have changed");
        navigate("/cart");
        return;
      }

      // Field errors from the server (e.g. "customer.phone") go under the field
      let shown = false;
      for (const { field, message: text } of errors) {
        if (field && form.getValues(field) !== undefined) {
          form.setError(field, { message: text });
          shown = true;
        }
      }
      if (!shown) setFormError(message);
      toast.error(message);
    }
  });

  return (
    <div className="flex flex-col gap-4">
      <title>{`Checkout | ${SITE.name}`}</title>
      <meta name="robots" content="noindex" />

      <h1 className="font-serif text-2xl font-semibold text-brand-navy md:text-3xl">
        Checkout
      </h1>

      {formError && (
        <div role="alert">
          <Alert variant="error">{formError}</Alert>
        </div>
      )}

      {settingsQuery.isError && !settingsQuery.data && (
        <Alert variant="error" title="Could not load delivery charges">
          <Button variant="ghost" onClick={() => settingsQuery.refetch()}>
            Try again
          </Button>
        </Alert>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_24rem] lg:gap-6">
        <div className="flex flex-col gap-4">
          <AddressForm form={form} onSubmit={submit} />

          <section className="rounded-2xl border border-line bg-surface p-4 md:p-5">
            <h2 className="font-sans text-lg font-bold text-ink">Payment</h2>
            <p className="mt-2 rounded-xl border border-brand bg-brand-tint p-3 text-sm text-brand-navy">
              <span className="font-semibold">Cash on Delivery.</span> Pay the
              courier when your order arrives.
            </p>
          </section>
        </div>

        <aside
          aria-label="Order summary"
          className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 md:p-5 lg:sticky lg:top-4"
        >
          <h2 className="font-sans text-lg font-bold text-ink">
            Order summary
          </h2>

          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3">
                {item.image ? (
                  <img
                    src={resized(item.image, 120)}
                    alt=""
                    width="56"
                    height="56"
                    className="size-14 rounded bg-muted object-cover"
                  />
                ) : (
                  <div
                    className="size-14 rounded bg-muted"
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-medium text-ink">
                    {item.name}
                  </p>
                  <p className="text-sm text-ink-soft">Qty {item.qty}</p>
                </div>
                <p className="font-price text-sm font-medium text-ink">
                  {formatPrice(item.price * item.qty)}
                </p>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2 border-t border-line pt-3">
            <p className={row}>
              <span>
                Subtotal{" "}
                <span className="text-sm text-ink-soft">
                  ({count} {count === 1 ? "item" : "items"})
                </span>
              </span>
              <span className="font-price font-medium">
                {formatPrice(subtotal)}
              </span>
            </p>
            <p className={row}>
              <span>Courier charge</span>
              {courierFee === null ? (
                <span className="text-sm text-ink-soft">
                  {district ? "Loading…" : "Select district"}
                </span>
              ) : (
                <span className="font-price font-medium">
                  {oldFee?.district === district &&
                    oldFee.fee !== courierFee && (
                      <s className="mr-2 text-ink-soft">
                        {formatPrice(oldFee.fee)}
                      </s>
                    )}
                  {courierFee === 0 ? "Free" : formatPrice(courierFee)}
                </span>
              )}
            </p>
            <p className={`${row} border-t border-line pt-3 text-lg font-bold`}>
              <span>Total to pay</span>
              <span className="font-price text-xl">
                {courierFee === null
                  ? formatPrice(subtotal)
                  : formatPrice(subtotal + courierFee)}
              </span>
            </p>
          </div>

          {/* The button lives outside the form, so it points to it by id */}
          <Button
            type="submit"
            form="checkout-form"
            fullWidth
            loading={isPending}
            disabled={authLoading || !settingsQuery.data}
            className="rounded-none"
          >
            Place order
          </Button>
          <Link
            to="/cart"
            className="text-center text-sm font-semibold text-brand hover:underline"
          >
            Back to cart
          </Link>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
