import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import toast from "react-hot-toast";
import Breadcrumb from "../components/ui/Breadcrumb.jsx";
import Button, { buttonStyles } from "../components/ui/Button.jsx";
import QuantityStepper from "../components/ui/QuantityStepper.jsx";
import Alert from "../components/ui/Alert.jsx";
import ProductGallery from "../components/shop/ProductGallery.jsx";
import ProductJsonLd from "../components/shop/ProductJsonLd.jsx";
import { DELIVERY, SITE } from "../config/site.js";
import { useCart } from "../hooks/useCart.js";
import { useProduct } from "../hooks/useProduct.js";
import { cn } from "../utils/cn.js";
import { getPricing } from "../utils/product.js";
import { formatPrice } from "../utils/money.js";
import { useSettings } from "../hooks/useSettings.js";
import BestSellerTag from "../components/shop/BestSellerTag.jsx";

const pulse = "animate-pulse rounded bg-line/70 motion-reduce:animate-none";

// Same shape as the real page, so nothing jumps when the data arrives
const ProductSkeleton = () => (
  <div className="flex flex-col gap-4">
    <p role="status" className="sr-only">
      Loading product
    </p>
    <div aria-hidden="true" className={cn(pulse, "h-5 w-48")} />
    <div aria-hidden="true" className="grid gap-6 lg:grid-cols-2 lg:gap-12">
      <div className={cn(pulse, "aspect-square w-full rounded-2xl")} />
      <div className="flex flex-col gap-4">
        <div className={cn(pulse, "h-6 w-24 rounded-full")} />
        <div className={cn(pulse, "h-10 w-4/5")} />
        <div className={cn(pulse, "h-9 w-1/3")} />
        <div className={cn(pulse, "h-20 w-full")} />
      </div>
    </div>
  </div>
);

const StockPill = ({ soldOut, lowStock, stock }) => {
  const style = "inline-block rounded-full px-3 py-1 text-sm font-medium";
  if (soldOut)
    return (
      <span className={cn(style, "bg-danger-soft text-danger")}>
        Out of stock
      </span>
    );
  if (lowStock)
    return (
      <span className={cn(style, "bg-warning-soft text-warning")}>
        Only {stock} left
      </span>
    );
  return (
    <span
      className={cn(
        style,
        "border border-success bg-success-soft text-success",
      )}
    >
      In stock
    </span>
  );
};

const PurchaseButtons = ({ soldOut, canAdd, onAdd, onBuy, className }) => (
  <div className={cn("grid grid-cols-2 gap-3", className)}>
    <Button onClick={onAdd} disabled={!canAdd}>
      {soldOut ? "Out of stock" : canAdd ? "Add to cart" : "All in cart"}
    </Button>
    <Button variant="accent" onClick={onBuy} disabled={soldOut}>
      Buy now
    </Button>
  </div>
);

const ProductView = ({ slug }) => {
  const {
    data: product,
    isPending,
    isError,
    error,
    refetch,
  } = useProduct(slug);
  const { items, add } = useCart();
  const { data: settings } = useSettings();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);

  if (isPending) return <ProductSkeleton />;

  if (isError) {
    if (error?.response?.status === 404) {
      return (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
          <title>{`Product not found | ${SITE.name}`}</title>
          <h1 className="font-serif text-2xl font-semibold text-ink">
            Product not found
          </h1>
          <p className="mt-2 text-ink-soft">
            This product does not exist or is not available.
          </p>
          <Link to="/shop" className={buttonStyles({ className: "mt-5" })}>
            Browse all products
          </Link>
        </div>
      );
    }
    return (
      <Alert variant="error" title="Could not load this product">
        <Button variant="ghost" onClick={() => refetch()}>
          Try again
        </Button>
      </Alert>
    );
  }

  const { hasDiscount, saving, soldOut, lowStock } = getPricing(product);

  // How many more the shopper can still add, counting what is already in the cart
  const inCart = items.find((i) => i.productId === product._id)?.qty ?? 0;
  const room = Math.max(0, product.stock - inCart);
  const canAdd = !soldOut && room > 0;
  const quantity = Math.min(qty, Math.max(1, room));

  const addToCart = () => {
    const result = add(product, quantity);
    if (!result.ok) {
      toast.error(result.message, { id: "cart-limit" });
      return false;
    }
    toast.success(
      result.limited
        ? `Added ${result.added}. That is all we have in stock.`
        : `Added ${result.added} to cart`,
      { id: "cart-added" },
    );

    setQty(1);
    return true;
  };

  const buyNow = () => {
    if (canAdd && !addToCart()) return;
    navigate("/checkout");
  };

  const category = product.category;
  const crumbs = [
    { label: "Home", to: "/" },
    ...(category
      ? [{ label: category.name, to: `/category/${category.slug}` }]
      : []),
    { label: product.name, to: null },
  ];

  const stepper = (
    <QuantityStepper
      value={quantity}
      onChange={setQty}
      max={Math.max(1, room)}
      bordered={false}
    />
  );

  return (
    <div className="flex flex-col gap-4">
      <title>{`${product.name} | ${SITE.name}`}</title>
      <meta name="description" content={product.description.slice(0, 155)} />
      <ProductJsonLd product={product} />

      <Breadcrumb items={crumbs} />

      <div className="grid gap-6 lg:grid-cols-2 lg:gap-12">
        <ProductGallery
          key={product._id}
          images={product.images}
          name={product.name}
        />

        <div className="flex flex-col gap-6">
          {hasDiscount && !soldOut && (
            <span className="self-start rounded-full bg-accent px-3 py-1 text-sm font-bold text-ink">
              Save {formatPrice(saving)}
            </span>
          )}

          {product.isBestSeller && <BestSellerTag className="self-start" />}

          <h1 className="font-serif text-3xl font-semibold leading-tight text-ink md:text-4xl">
            {product.name}
          </h1>

          <p className="flex flex-wrap items-baseline gap-x-3 font-price">
            <span className="sr-only">Price: </span>
            <span className="text-3xl font-bold text-ink md:text-4xl">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <>
                <span className="sr-only">Original price: </span>
                <span className="text-lg text-ink-faint line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <StockPill
              soldOut={soldOut}
              lowStock={lowStock}
              stock={product.stock}
            />
            {inCart > 0 && (
              <span className="text-sm text-ink-soft">
                {room === 0
                  ? `You have all ${inCart} in your cart`
                  : `${inCart} in your cart`}
              </span>
            )}
          </div>

          {/* whitespace-pre-line keeps the line breaks the admin typed */}
          <p className="whitespace-pre-line leading-relaxed text-ink-soft">
            {product.description}
          </p>

          {/* Phones: quantity sits in a card, the buttons are in the bar at the bottom */}
          {!soldOut && (
            <div className="flex items-center justify-between rounded-2xl border border-line bg-surface p-3 lg:hidden">
              <span className="font-semibold text-ink">Quantity</span>
              {stepper}
            </div>
          )}

          {/* Laptops: quantity and both buttons in one row */}
          <div className="hidden items-center gap-3 lg:flex">
            {!soldOut && (
              <QuantityStepper
                value={quantity}
                onChange={setQty}
                max={Math.max(1, room)}
              />
            )}
            <PurchaseButtons
              soldOut={soldOut}
              canAdd={canAdd}
              onAdd={addToCart}
              onBuy={buyNow}
              className="flex-1"
            />
          </div>

          <section className="rounded-2xl border border-line bg-surface p-4">
            <h2 className="font-sans text-base font-bold text-ink">
              {DELIVERY.title}
            </h2>
            <p className="mt-1 text-ink-soft">
              {" "}
              Cash on delivery
              {settings &&
                ` · Courier charge ${formatPrice(settings.deliveryInsideDhaka)} in Dhaka, ${formatPrice(settings.deliveryOutsideDhaka)} elsewhere`}
              {settings?.freeDeliveryThreshold > 0 &&
                ` · Free delivery from ${formatPrice(settings.freeDeliveryThreshold)}`}
            </p>
          </section>
        </div>
      </div>

      {/* Phones: sticks to the bottom while scrolling, and stops above the footer */}
      <div className="sticky bottom-0 z-20 -mx-3 mt-2 border-t border-line bg-surface px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:-mx-8 md:px-8 lg:hidden">
        <PurchaseButtons
          soldOut={soldOut}
          canAdd={canAdd}
          onAdd={addToCart}
          onBuy={buyNow}
        />
      </div>
    </div>
  );
};

// key: another product starts with a fresh quantity and gallery
const ProductDetails = () => {
  const { slug } = useParams();
  return <ProductView key={slug} slug={slug} />;
};

export default ProductDetails;
