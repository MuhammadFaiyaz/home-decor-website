import { useState } from "react";
import { Link } from "react-router";
import { cn } from "../../utils/cn.js";
import Button from "../ui/Button.jsx";

const title =
  "font-sans text-xs font-bold uppercase tracking-wider text-ink-soft";
const checkRow =
  "flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink";
// text-base (16px) stops iPhones from zooming into the field
const priceInput =
  "h-11 w-full min-w-0 rounded-md border border-line bg-[#f8fafd] px-3 font-price text-base text-ink placeholder:text-ink-soft focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

const PriceFilter = ({ min, max, onApply }) => {
  const [low, setLow] = useState(min);
  const [high, setHigh] = useState(max);
  const invalid = low && high && Number(low) > Number(high);
  const digitsOnly = (setter) => (e) =>
    setter(e.target.value.replace(/\D/g, "").slice(0, 9));

  const submit = (e) => {
    e.preventDefault();
    if (!invalid) onApply(low, high);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <label htmlFor="price-min" className="sr-only">
          Minimum price in taka
        </label>
        <input
          id="price-min"
          inputMode="numeric"
          placeholder="Min ৳"
          value={low}
          onChange={digitsOnly(setLow)}
          aria-invalid={Boolean(invalid)}
          className={priceInput}
        />
        <span aria-hidden="true" className="text-ink-soft">
          –
        </span>
        <label htmlFor="price-max" className="sr-only">
          Maximum price in taka
        </label>
        <input
          id="price-max"
          inputMode="numeric"
          placeholder="Max ৳"
          value={high}
          onChange={digitsOnly(setHigh)}
          aria-invalid={Boolean(invalid)}
          className={priceInput}
        />
      </div>
      {invalid && (
        <p role="alert" className="text-sm text-danger">
          Minimum cannot be higher than maximum
        </p>
      )}
      <Button
        type="submit"
        size="xs"
        shape="square"
        disabled={Boolean(invalid)}
      >
        Apply
      </Button>
    </form>
  );
};

const FilterPanel = ({
  categories,
  currentSlug,
  carryQuery,
  values,
  update,
  clearFilters,
  activeCount,
}) => (
  <div className="flex flex-col divide-y divide-line [&>*]:py-4 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">
    <section aria-labelledby="f-category">
      <h2 id="f-category" className={title}>
        Category
      </h2>
      <ul className="mt-2 flex flex-col">
        {[{ _id: "all", name: "All products", slug: null }, ...categories].map(
          (c) => {
            const current = (c.slug ?? null) === (currentSlug ?? null);
            return (
              <li key={c._id}>
                <Link
                  to={`${c.slug ? `/category/${c.slug}` : "/shop"}${carryQuery}`}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "block border-l-4 px-3 py-2.5 text-sm transition rounded-md",
                    current
                      ? "border-brand bg-brand-soft font-semibold text-brand"
                      : "border-transparent text-ink hover:bg-muted",
                  )}
                >
                  {c.name}
                </Link>
              </li>
            );
          },
        )}
      </ul>
    </section>

    <section aria-labelledby="f-price">
      <h2 id="f-price" className={cn(title, "mb-2")}>
        Price
      </h2>
      {/* key: the fields restart from the URL after Back or Clear */}
      <PriceFilter
        key={`${values.min}-${values.max}`}
        min={values.min}
        max={values.max}
        onApply={(low, high) => update({ min: low, max: high })}
      />
    </section>

    <section aria-labelledby="f-show" className="flex flex-col">
      <h2 id="f-show" className={cn(title, "mb-1")}>
        Show only
      </h2>
      <label className={checkRow}>
        <input
          type="checkbox"
          checked={values.inStock}
          onChange={(e) => update({ inStock: e.target.checked })}
          className="size-5 accent-brand"
        />{" "}
        In stock
      </label>
      <label className={checkRow}>
        <input
          type="checkbox"
          checked={values.sale}
          onChange={(e) => update({ sale: e.target.checked })}
          className="size-5 accent-brand"
        />
        On sale
      </label>
    </section>

    {activeCount > 0 && (
      <Button
        variant="ghost"
        onClick={clearFilters}
        className="self-start py-2"
      >
        Clear all filters
      </Button>
    )}
  </div>
);
export default FilterPanel;