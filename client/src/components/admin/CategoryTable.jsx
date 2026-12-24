import { StatusBadge } from "./ProductBadges.jsx";
import { resized } from "../../utils/imageUrl.js";

const Thumb = ({ category, className }) => {
  if (!category.image?.url) {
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
      src={resized(category.image.url, 160)}
      alt=""
      width="64"
      height="64"
      loading="lazy"
      decoding="async"
      className={`shrink-0 rounded-lg bg-admin-bg object-cover ${className}`}
    />
  );
};

const RowActions = ({ category, onEdit, onToggleActive, onDelete, busy }) => (
  <div className="flex flex-wrap items-center gap-1">
    <button
      type="button"
      onClick={() => onEdit(category)}
      aria-label={`Edit ${category.name}`}
      className="inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-medium text-brand hover:bg-brand-soft"
    >
      Edit
    </button>
    <button
      type="button"
      disabled={busy}
      onClick={() => onToggleActive(category)}
      aria-label={
        category.isActive
          ? `Deactivate ${category.name}`
          : `Activate ${category.name}`
      }
      className={`inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-medium disabled:opacity-50 ${
        category.isActive
          ? "text-admin-text hover:bg-admin-bg"
          : "text-success hover:bg-success-soft"
      }`}
    >
      {category.isActive ? "Deactivate" : "Activate"}
    </button>
    <button
      type="button"
      disabled={busy}
      onClick={() => onDelete(category)}
      aria-label={`Delete ${category.name}`}
      className="inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-medium text-danger hover:bg-danger-soft disabled:opacity-50"
    >
      Delete
    </button>
  </div>
);

const CategoryTable = ({
  categories,
  busy,
  onEdit,
  onToggleActive,
  onDelete,
}) => (
  <>
    {/* Mobile: cards */}
    <ul className="flex flex-col gap-3 md:hidden">
      {categories.map((c) => (
        <li
          key={c._id}
          className="rounded-xl border border-admin-line bg-surface p-3"
        >
          <div className="flex gap-3">
            <Thumb category={c} className="size-16" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-admin-ink">{c.name}</p>
              <p className="truncate text-xs text-admin-soft">{c.slug}</p>
              {c.description && (
                <p className="mt-1 line-clamp-2 text-xs text-admin-text">
                  {c.description}
                </p>
              )}
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <StatusBadge isActive={c.isActive} />
            <RowActions
              category={c}
              busy={busy}
              onEdit={onEdit}
              onToggleActive={onToggleActive}
              onDelete={onDelete}
            />
          </div>
        </li>
      ))}
    </ul>

    {/* Tablet and up: table */}
    <div className="hidden overflow-x-auto rounded-xl border border-admin-line bg-surface md:block">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Categories</caption>
        <thead className="bg-admin-bg text-xs font-medium text-admin-soft">
          <tr>
            <th scope="col" className="px-4 py-3">Category</th>
            <th scope="col" className="hidden px-4 py-3 lg:table-cell">
              Description
            </th>
            <th scope="col" className="px-4 py-3">Status</th>
            <th scope="col" className="px-4 py-3 text-right">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c._id} className="border-t border-admin-line">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Thumb category={c} className="size-11" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-admin-ink">
                      {c.name}
                    </p>
                    <p className="truncate text-xs text-admin-soft">{c.slug}</p>
                  </div>
                </div>
              </td>
              <td className="hidden max-w-xs px-4 py-3 lg:table-cell">
                <p className="truncate text-admin-text">
                  {c.description || "—"}
                </p>
              </td>
              <td className="px-4 py-3">
                <StatusBadge isActive={c.isActive} />
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end">
                  <RowActions
                    category={c}
                    busy={busy}
                    onEdit={onEdit}
                    onToggleActive={onToggleActive}
                    onDelete={onDelete}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>
);

export default CategoryTable;
