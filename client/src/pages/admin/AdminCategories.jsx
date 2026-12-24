import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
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
  "h-12 w-full rounded-lg border border-admin-line bg-surface px-4 text-base text-admin-text focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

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
          <p className="mt-0.5 text-sm text-admin-soft">
            {categories.length}{" "}
            {categories.length === 1 ? "category" : "categories"} total
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          Add category
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
        <div>
          <label htmlFor="category-search" className="sr-only">
            Search categories
          </label>
          <input
            id="category-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or slug"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="category-status" className="sr-only">
            Status
          </label>
          <select
            id="category-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={fieldClass}
          >
            <option value="">Active and inactive</option>
            <option value="active">Active only</option>
            <option value="inactive">Inactive only</option>
          </select>
        </div>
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
