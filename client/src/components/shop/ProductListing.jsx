import { keepPreviousData } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useCategories } from "../../hooks/useCategories.js";
import { useCategory } from "../../hooks/useCategory.js";
import { useListingParams } from "../../hooks/useListingParams.js";
import { useOnLaptop } from "../../hooks/useOnLaptop.js";
import { useProducts } from "../../hooks/useProducts.js";
import { SITE } from "../../config/site.js";
import { takaToPaisa } from "../../utils/money.js";
import Alert from "../ui/Alert.jsx";
import Breadcrumb from "../ui/Breadcrumb.jsx";
import Button, { buttonStyles } from "../ui/Button.jsx";
import Drawer from "../ui/Drawer.jsx";
import FilterPanel from "./FilterPanel.jsx";
import PageNumbers from "./PageNumbers.jsx";
import ProductGrid from "./ProductGrid.jsx";
import SortSelect from "./SortSelect.jsx";

// 12 fills whole rows with 2, 3 and 4 columns
const LIMIT = 12;
const ProductListing = ({ categorySlug }) => {
  const { searchParams, values, update, clearFilters, activeCount } =
    useListingParams();
  const { data: categories = [] } = useCategories();
  const categoryQuery = useCategory(categorySlug);
  const category = categoryQuery.data;
  const categoryMissing =
    categoryQuery.isError && categoryQuery.error?.response?.status === 404;

  // Prices are typed in taka, the API wants paisa
  const params = {
    page: values.page,
    limit: LIMIT,
    sort: values.sort,
    ...(categorySlug && { category: categorySlug }),
    ...(values.q && { q: values.q }),
    ...(values.min && { minPrice: takaToPaisa(values.min) }),
    ...(values.max && { maxPrice: takaToPaisa(values.max) }),
    ...(values.inStock && { inStock: "true" }),
    ...(values.sale && { sale: "true" }),
  };
  

  const list = useProducts(params, {
    placeholderData: keepPreviousData,
    enabled: !categoryMissing,
  });

  
  const products = list.data?.products ?? [];
  console.log("products: ", products);
  const total = list.data?.meta.total ?? 0;
  const totalPages = list.data?.meta.totalPages ?? 0;


  console.log('start: ',{
  params,
  status: list.status,
  isPending: list.isPending,
  isFetching: list.isFetching,
  isError: list.isError,
  error: list.error,
  data: list.data,
  products,
});
  // Filters drawer (phones and tablets)
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersButtonRef = useRef(null);
  const closeFilters = useCallback(() => {
    setFiltersOpen(false);
    filtersButtonRef.current?.focus();
  }, []);

  const closeSilently = useCallback(() => setFiltersOpen(false), []);
  useOnLaptop(closeSilently);

  // New page: move keyboard and screen reader focus to the heading and scroll up
  const headingRef = useRef(null);
  const previousPage = useRef(values.page);
  useEffect(() => {
    if (previousPage.current === values.page) return;
    previousPage.current = values.page;
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: "start" });
  }, [values.page]);

  // The page no longer exists (for example the last product was hidden): go to the last one
  useEffect(() => {
    if (!list.data || list.isPlaceholderData) return;
    if (values.page > totalPages) {
      update({ page: totalPages||1 }, { resetPage: false, replace: true });
    }
  }, [list.data, list.isPlaceholderData, values.page, totalPages, update]);

  // Links for the page numbers keep every other filter
  const hrefFor = (page) => {
    const next = new URLSearchParams(searchParams);
    if (page > 1) next.set("page", String(page));
    else next.delete("page");
    const query = next.toString();
    return query ? `?${query}` : "";
  };

  // Links to other categories keep the filters but drop the page and the search words
  const carry = new URLSearchParams(searchParams);
  carry.delete("page");
  carry.delete("q");
  const carryQuery = carry.toString() ? `?${carry}` : "";

  if (categoryMissing) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
        <title>{`Category not found | ${SITE.name}`}</title>
        <h1 className="font-serif text-2xl font-semibold text-ink">
          Category not found
        </h1>
        <p className="mt-2 text-ink-soft">
          This category does not exist or is not available.
        </p>
        <Link to="/shop" className={buttonStyles({ className: "mt-5" })}>
          Browse all products
        </Link>
      </div>
    );
  }

  const heading = category
    ? category.name
    : categorySlug
      ? "…"
      : values.q
        ? `Results for “${values.q}”`
        : values.sale
          ? "Deals"
          : "All products";

  const crumbs = [
    { label: "Home", to: "/" },
    ...(categorySlug
      ? [{ label: category?.name ?? "…", to: null }]
      : [{ label: "Shop", to: null }]),
  ];

  const panel = (
    <FilterPanel
      categories={categories}
      currentSlug={categorySlug}
      carryQuery={carryQuery}
      values={values}
      update={update}
      clearFilters={clearFilters}
      activeCount={activeCount}
    />
  );

  return (
    <div className="flex flex-col gap-4">
      <title>{`${heading} | ${SITE.name}`}</title>
      <Breadcrumb items={crumbs} />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="font-serif text-2xl font-semibold text-brand-navy outline-none md:text-3xl"
        >
          {heading}
          {total > 0 && (
            <span className="ml-2 font-sans text-sm font-semibold text-ink-soft">
              {total} {total === 1 ? "product" : "products"}
            </span>
          )}
        </h1>
        <SortSelect
          value={values.sort}
          onChange={(sort) => update({ sort: sort === "newest" ? "" : sort })}
          className="hidden min-w-52 lg:flex"
        />
      </div>

      {/* Phones and tablets: two buttons side by side, like the design */}
      <div className="grid grid-cols-2 gap-2 lg:hidden">
        <Button
          ref={filtersButtonRef}
          variant="secondary"
          size="sm"
          aria-expanded={filtersOpen}
          aria-controls="filters-drawer"
          onClick={() => setFiltersOpen(true)}
        >
          Filters{activeCount > 0 && `(${activeCount})`}
        </Button>

        <SortSelect
          value={values.sort}
          onChange={(sort) => update({ sort: sort === "newest" ? "" : sort })}
        />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[15rem_1fr]">
        <aside
          aria-label="Filters"
          className="sticky top-4 hidden rounded-2xl border border-line bg-surface p-4 lg:block"
        >
          {panel}
        </aside>

        <section aria-label="Products" className="min-w-0">
          <p role="status" className="sr-only">
            {list.isSuccess ? `${total} products found` : ""}
          </p>
          {list.isError ? (
            <Alert variant="error" title="Could not load products">
              <Button variant="ghost" onClick={() => list.refetch()}>
                Try again
              </Button>
            </Alert>
          ) : !list.isPending && products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
              <p className="font-semibold text-ink">No products match</p>
              <p className="mt-1 text-sm text-ink-soft">
                Try a different search or remove a filter.
              </p>
              {activeCount > 0 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={clearFilters}
                  className="mt-4"
                >
                  Clear all filters
                </Button>
              )}
            </div>
          ) : (
            <div
              aria-busy={list.isFetching}
              className={
                list.isPlaceholderData ? "opacity-60 transition-opacity" : ""
              }
            >
              {console.log("ProductGrid rendering:", {
                products,
                loading: list.isPending,
                productCount: products.length,
              })}
              {console.log("ProductGrid component executed")}
              <ProductGrid
                products={products}
                loading={list.isPending}
                skeletons={LIMIT}
                columns="withSidebar"
                eagerCount={values.page === 1 ? 4 : 0}
              />

            </div>
          )}
          <PageNumbers
            page={values.page}
            totalPages={totalPages}
            hrefFor={hrefFor}
          />
        </section>
      </div>

      <Drawer
        id="filters-drawer"
        open={filtersOpen}
        onClose={closeFilters}
        title="Filters"
      >
        {panel}
        <Button onClick={closeFilters} fullWidth className="mt-auto">
          Show {total} {total === 1 ? "result" : "results"}
        </Button>
      </Drawer>
    </div>
  );
};

export default ProductListing;
