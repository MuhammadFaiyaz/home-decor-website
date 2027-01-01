import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  ChevronDown,
  Eye,
  EyeOff,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { parseAxiosError } from "../../api/axios.js";
import { fetchAdminCategories } from "../../api/category.api.js";
import { fetchAdminProducts, setProductActive } from "../../api/product.api.js";
import {
  StatusBadge,
  StockBadge,
} from "../../components/admin/ProductBadges.jsx";
import Alert from "../../components/ui/Alert.jsx";
import Button from "../../components/ui/Button.jsx";
import ConfirmDialog from "../../components/ui/ConfirmDialog.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import ProductDeleteDialog from "../../components/admin/ProductDeleteDialog.jsx";
import { useDebounce } from "../../hooks/useDebounce.js";
import { resized } from "../../utils/imageUrl.js";
import { formatPrice } from "../../utils/money.js";
import ProductFlagsCell from "../../components/admin/ProductFlagsCell.jsx";
import { cn } from "../../utils/cn.js";

const LIMIT = 10;

const fieldClass =
  "h-10 w-full rounded-[10px] border border-admin-line bg-[#f8fafd] text-sm text-admin-ink transition-colors hover:border-brand/40 focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20";

const selectClass = `${fieldClass} cursor-pointer appearance-none pl-3 pr-9 font-medium`;

const chevronClass =
  "pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-admin-soft";

const Thumb = ({ product, className }) => {
  const image = product.images?.[0];
  if (!image) {
    return (
      <div
        aria-hidden="true"
        className={`grid shrink-0 place-items-center rounded-lg bg-admin-bg text-[10px] text-admin-soft ${className}`}
      >
        No image
      </div>
    );
  }
  return (
    <img
      src={resized(image.url, 160)}
      alt=""
      width="64"
      height="64"
      loading="lazy"
      decoding="async"
      className={`shrink-0 rounded-lg bg-admin-bg object-cover ${className}`}
    />
  );
};

const Price = ({ product }) => (
  <div className="whitespace-nowrap">
    <span className="font-medium text-admin-ink">
      {formatPrice(product.price)}
    </span>
    {product.compareAtPrice > 0 && (
      <span className="ml-2 text-xs text-admin-soft line-through">
        {formatPrice(product.compareAtPrice)}
      </span>
    )}
  </div>
);

// bar: full-width footer on phone cards. Otherwise icon buttons for the table.
const Actions = ({
  product,
  onDeactivate,
  onActivate,
  onDelete,
  busy,
  bar = false,
}) => {
  const button = (tone) =>
    cn(
      "cursor-pointer transition disabled:opacity-50",
      bar
        ? "flex min-h-11 flex-1 items-center justify-center gap-1.5 text-xs font-semibold"
        : "inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-lg border border-admin-line text-xs font-semibold lg:px-2.5",
      tone,
    );

  const content = (Icon, text) => (
    <>
      <Icon className="size-4" aria-hidden="true" />
      <span className={bar ? undefined : "hidden lg:inline"}>{text}</span>
    </>
  );

  return (
    <div
      className={
        bar
          ? "flex divide-x divide-admin-line border-t border-admin-line"
          : "flex justify-end gap-1.5"
      }
    >
      <Link
        to={`/admin/products/${product._id}/edit`}
        aria-label={`Edit ${product.name}`}
        title="Edit"
        className={button("text-brand hover:bg-brand-soft")}
      >
        {content(Pencil, "Edit")}
      </Link>
      {product.isActive ? (
        <button
          type="button"
          onClick={() => onDeactivate(product)}
          aria-label={`Deactivate ${product.name}`}
          title="Deactivate"
          className={button("text-danger hover:bg-danger-soft")}
        >
          {content(EyeOff, "Deactivate")}
        </button>
      ) : (
        <>
          <button
            type="button"
            disabled={busy}
            onClick={() => onActivate(product)}
            aria-label={`Activate ${product.name}`}
            title="Activate"
            className={button("text-success hover:bg-success-soft")}
          >
            {content(Eye, "Activate")}
          </button>
          <button
            type="button"
            onClick={() => onDelete(product)}
            aria-label={`Delete ${product.name} permanently`}
            title="Delete"
            className={button("text-danger hover:bg-danger-soft")}
          >
            {content(Trash2, "Delete")}
          </button>
        </>
      )}
    </div>
  );
};

const ListSkeleton = () => (
  <div className="flex flex-col gap-3">
    <span role="status" className="sr-only">
      Loading products
    </span>
    {Array.from({ length: 5 }).map((_, i) => (
      <div
        key={i}
        aria-hidden="true"
        className="h-20 animate-pulse rounded-xl bg-admin-line/60 motion-reduce:animate-none"
      />
    ))}
  </div>
);

const AdminProducts = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  // Filters and page live in the URL: Back button and shared links just work
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const status = searchParams.get("status") || ""; // "" | active | inactive

  const updateParams = (changes, { resetPage = true } = {}) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(changes).forEach(([key, value]) =>
          value ? next.set(key, value) : next.delete(key),
        );
        if (resetPage) next.delete("page");
        return next;
      },
      { replace: true },
    );
  };

  // Search box: wait until the user stops typing before asking the server
  const [search, setSearch] = useState(q);
  const debouncedSearch = useDebounce(search.trim());
  useEffect(() => {
    if (debouncedSearch !== q) updateParams({ q: debouncedSearch });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const params = {
    page,
    limit: LIMIT,
    ...(q && { q }),
    ...(category && { category }),
    ...(status && { isActive: status === "active" ? "true" : "false" }),
  };

  const { data, isPending, isError, isFetching, isPlaceholderData, refetch } =
    useQuery({
      queryKey: ["admin-products", params],
      queryFn: () => fetchAdminProducts(params),
      placeholderData: keepPreviousData, // keep the old list visible while loading the next
    });

  const { data: categories = [] } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: fetchAdminCategories,
    staleTime: 5 * 60 * 1000,
  });

  // If the current page no longer exists (e.g. last item removed), go back one
  useEffect(() => {
    if (!data || isPlaceholderData) return;
    const { totalPages } = data.meta;
    if (totalPages > 0 && page > totalPages) {
      updateParams({ page: String(totalPages) }, { resetPage: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, isPlaceholderData, page]);

  // Deactivate / activate
  const [target, setTarget] = useState(null); // product waiting for confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);

  const toggle = useMutation({
    mutationFn: ({ product, activate }) =>
      setProductActive(product._id, activate),
    onSuccess: (_, { product, activate }) => {
      toast.success(
        activate
          ? `${product.name} is active again`
          : `${product.name} deactivated`,
      );
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      setTarget(null);
    },
    onError: (error) => toast.error(parseAxiosError(error).message),
  });

  const products = data?.products ?? [];
  const meta = data?.meta;
  const filtering = Boolean(q || category || status);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-semibold text-admin-ink md:text-3xl">
          Products
        </h1>
        <Link
          to="/admin/products/new"
          className="inline-flex h-10 lg:h-12 items-center rounded-lg bg-brand px-3 lg:px-5 text-white text-md transition hover:bg-brand-dark active:bg-brand-deep"
        >
          Add product
        </Link>
      </div>

      {/* Filters */}
      <div className="grid gap-2 rounded-xl border border-admin-line bg-surface p-2 shadow-xs sm:grid-cols-2 lg:flex lg:items-center">
        <div className="relative sm:col-span-2 lg:flex-1">
          <label htmlFor="product-search" className="sr-only">
            Search products
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-admin-soft" />
          <input
            id="product-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products"
            className={`${fieldClass} pl-9 pr-3`}
          />
        </div>

        <div className="relative lg:w-52">
          <label htmlFor="product-category" className="sr-only">
            Category
          </label>
          <select
            id="product-category"
            value={category}
            onChange={(e) => updateParams({ category: e.target.value })}
            className={selectClass}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <ChevronDown className={chevronClass} />
        </div>

        <div className="relative lg:w-52">
          <label htmlFor="product-status" className="sr-only">
            Status
          </label>
          <select
            id="product-status"
            value={status}
            onChange={(e) => updateParams({ status: e.target.value })}
            className={selectClass}
          >
            <option value="">All statuses</option>
            <option value="active">Active only</option>
            <option value="inactive">Inactive only</option>
          </select>
          <ChevronDown className={chevronClass} />
        </div>

        {filtering && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              updateParams({ q: "", category: "", status: "" });
            }}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-3 text-sm font-semibold text-danger transition-colors hover:bg-danger-soft sm:col-span-2"
          >
            <X className="size-4" />
            Clear
          </button>
        )}
      </div>

      {/* Content: loading, error, empty, list */}
      {isPending ? (
        <ListSkeleton />
      ) : isError && !data ? (
        <Alert variant="error" title="Could not load products">
          <Button variant="ghost" onClick={() => refetch()}>
            Try again
          </Button>
        </Alert>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-admin-line bg-surface p-10 text-center">
          <p className="font-medium text-admin-ink">
            {filtering ? "No products match these filters" : "No products yet"}
          </p>
          <p className="mt-1 text-sm text-admin-soft">
            {filtering
              ? "Try a different search or clear the filters."
              : "Add your first product to see it here."}
          </p>
        </div>
      ) : (
        <div
          aria-busy={isFetching}
          className={isPlaceholderData ? "opacity-60 transition-opacity" : ""}
        >
          {/* Mobile: cards */}
          <ul className="flex flex-col gap-3 md:hidden">
            {products.map((p) => (
              <li
                key={p._id}
                className="overflow-hidden rounded-xl border border-admin-line bg-surface"
              >
                <div className="flex items-start gap-3 p-3">
                  <Thumb product={p} className="size-16" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-admin-ink">
                      {p.name}
                    </p>
                    <p className="truncate text-xs text-admin-soft">
                      {p.category?.name ?? "No category"}
                    </p>
                    <div className="mt-1 text-sm">
                      <Price product={p} />
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <StockBadge stock={p.stock} />
                      <StatusBadge isActive={p.isActive} />
                    </div>
                  </div>
                  <ProductFlagsCell product={p} />
                </div>
                <Actions
                  bar
                  product={p}
                  busy={toggle.isPending}
                  onDeactivate={setTarget}
                  onDelete={setDeleteTarget}
                  onActivate={(product) =>
                    toggle.mutate({ product, activate: true })
                  }
                />
              </li>
            ))}
          </ul>

          {/* Tablet and up: table */}
          <div className="hidden overflow-x-auto rounded-xl border border-admin-line bg-surface md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Products</caption>
              <thead className="bg-brand text-xs font-semibold uppercase tracking-wider text-white">
                <tr>
                  <th scope="col" className="w-px py-3 pl-3">
                    Product
                  </th>
                  <th scope="col" className="w-1/2 px-2 py-3">
                    Price
                  </th>
                  <th scope="col" className="w-px px-2 py-3">
                    Stock
                  </th>
                  <th scope="col" className="w-px px-2 py-3">
                    Status
                  </th>
                  {/* Desktop table header */}
                  <th scope="col" className="w-1/2 px-2 py-3">
                    Featured
                  </th>
                  <th scope="col" className="w-px py-3 pl-2 pr-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} className="border-t border-admin-line">
                    <td className="py-2.5 pl-3">
                      <div className="flex items-center gap-3">
                        <Thumb product={p} className="size-11" />
                        <div className="w-40 min-w-0 lg:w-48 xl:w-72">
                          <p className="truncate font-medium text-admin-ink">
                            {p.name}
                          </p>
                          <p className="truncate text-xs text-admin-soft">
                            {p.category?.name ?? "No category"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-2 py-2">
                      <Price product={p} />
                    </td>
                    <td className="whitespace-nowrap px-2 py-2.5">
                      <StockBadge stock={p.stock} />
                    </td>
                    <td className="px-2 py-2.5">
                      <StatusBadge isActive={p.isActive} />
                    </td>
                    {/* Desktop table row */}
                    <td className="px-2 py-2.5">
                      <ProductFlagsCell product={p} />
                    </td>
                    <td className="py-2.5 pl-2 pr-3">
                      <Actions
                        product={p}
                        busy={toggle.isPending}
                        onDeactivate={setTarget}
                        onDelete={setDeleteTarget}
                        onActivate={(product) =>
                          toggle.mutate({ product, activate: true })
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {meta && (
        <Pagination
          page={page}
          totalPages={meta.totalPages}
          total={meta.total}
          limit={LIMIT}
          onPageChange={(p) =>
            updateParams({ page: String(p) }, { resetPage: false })
          }
        />
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title="Deactivate this product?"
        confirmLabel="Deactivate"
        danger
        loading={toggle.isPending}
        onConfirm={() => toggle.mutate({ product: target, activate: false })}
        onCancel={() => setTarget(null)}
      >
        <strong className="text-admin-ink">{target?.name}</strong> will no
        longer appear in the shop. Past orders keep it, and you can activate it
        again any time.
      </ConfirmDialog>

      <ProductDeleteDialog
        key={deleteTarget?._id ?? "none"}
        product={deleteTarget}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default AdminProducts;
