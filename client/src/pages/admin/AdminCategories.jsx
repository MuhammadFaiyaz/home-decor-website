import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ChevronDown, Search, X } from "lucide-react";
import { parseAxiosError } from "../../api/axios.js";
import {
  deleteCategory,
  fetchAdminCategories,
  updateCategory,
} from "../../api/category.api.js";
import CategoryFormModal from "../../components/admin/CategoryFormModal.jsx";
import CategoryTable from "../../components/admin/CategoryTable.jsx";
import Alert from "../../components/ui/Alert.jsx";
import Button from "../../components/ui/Button.jsx";
import ConfirmDialog from "../../components/ui/ConfirmDialog.jsx";

const fieldClass =
  "h-10 w-full rounded-[10px] border border-admin-line bg-[#f8fafd] text-sm text-admin-ink transition-colors hover:border-brand/40 focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20";

const ListSkeleton = () => (
  <div className="flex flex-col gap-3">
    <span role="status" className="sr-only">
      Loading categories
    </span>
    {Array.from({ length: 4 }).map((_, i) => (
      <div
        key={i}
        aria-hidden="true"
        className="h-20 animate-pulse rounded-xl bg-admin-line/60 motion-reduce:animate-none"
      />
    ))}
  </div>
);

const AdminCategories = () => {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    data: categories = [],
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: fetchAdminCategories,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter((c) => {
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q);
      const matchesStatus =
        !status ||
        (status === "active" && c.isActive) ||
        (status === "inactive" && !c.isActive);
      return matchesSearch && matchesStatus;
    });
  }, [categories, search, status]);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
    queryClient.invalidateQueries({ queryKey: ["categories"] });
  };

  const toggleActive = useMutation({
    mutationFn: (category) =>
      updateCategory(category._id, { isActive: !category.isActive }),
    onSuccess: (updated) => {
      toast.success(
        updated.isActive
          ? `${updated.name} is active again`
          : `${updated.name} deactivated`,
      );
      invalidateAll();
    },
    onError: (err) => toast.error(parseAxiosError(err).message),
  });

  const removeMutation = useMutation({
    mutationFn: (category) => deleteCategory(category._id),
    onSuccess: (_, category) => {
      toast.success(`${category.name} deleted`);
      invalidateAll();
      setDeleteTarget(null);
    },
    onError: (err) => {
      toast.error(parseAxiosError(err).message);
      setDeleteTarget(null);
    },
  });

  const filtering = Boolean(search.trim() || status);
  const busy = toggleActive.isPending || removeMutation.isPending;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-admin-ink md:text-3xl">
            Categories
          </h1>
          <p className="mt-0.5 ml-1 text-sm text-admin-soft">
            {categories.length}{" "}
            {categories.length === 1 ? "category" : "categories"} total
          </p>
        </div>
        <Button
          shape="square"
          size="xs"
          className="lg:h-12 lg:px-5"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          Add category
        </Button>
      </div>

      <div className="grid gap-2 rounded-xl border border-admin-line bg-surface p-2 shadow-xs sm:grid-cols-2 lg:flex lg:items-center">
        <div className="relative lg:flex-1">
          <label htmlFor="category-search" className="sr-only">
            Search categories
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-admin-soft" />
          <input
            id="category-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or slug"
            className={`${fieldClass} pl-9 pr-3`}
          />
        </div>

        <div className="relative lg:w-52">
          <label htmlFor="category-status" className="sr-only">
            Status
          </label>
          <select
            id="category-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={`${fieldClass} cursor-pointer appearance-none pl-3 pr-9 font-medium`}
          >
            <option value="">All statuses</option>
            <option value="active">Active only</option>
            <option value="inactive">Inactive only</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-admin-soft" />
        </div>

        {filtering && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatus("");
            }}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-3 text-sm font-semibold text-danger transition-colors hover:bg-danger-soft sm:col-span-2"
          >
            <X className="size-4" />
            Clear
          </button>
        )}
      </div>

      {isPending ? (
        <ListSkeleton />
      ) : isError ? (
        <Alert variant="error" title="Could not load categories">
          <Button variant="ghost" onClick={() => refetch()}>
            Try again
          </Button>
        </Alert>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-admin-line bg-surface p-10 text-center">
          <p className="font-medium text-admin-ink">
            {filtering
              ? "No categories match these filters"
              : "No categories yet"}
          </p>
          <p className="mt-1 text-sm text-admin-soft">
            {filtering
              ? "Try a different search or clear the filters."
              : "Create your first category to organize products."}
          </p>
        </div>
      ) : (
        <CategoryTable
          categories={filtered}
          busy={busy}
          onEdit={(category) => {
            setEditing(category);
            setModalOpen(true);
          }}
          onToggleActive={(category) => toggleActive.mutate(category)}
          onDelete={setDeleteTarget}
        />
      )}

      <CategoryFormModal
        open={modalOpen}
        category={editing}
        onClose={() => setModalOpen(false)}
        onSaved={invalidateAll}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this category?"
        confirmLabel="Delete"
        danger
        loading={removeMutation.isPending}
        onConfirm={() => removeMutation.mutate(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      >
        Are you sure you want to permanently delete{" "}
        <strong className="text-admin-ink">{deleteTarget?.name}</strong>? If it
        still has products assigned, deactivate it instead.
      </ConfirmDialog>
    </div>
  );
};

export default AdminCategories;