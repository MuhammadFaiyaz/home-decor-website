import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { cn } from "../../utils/cn.js";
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

// bar: full-width footer on phone cards. Otherwise bordered buttons for the table.
const RowActions = ({
  category,
  onEdit,
  onToggleActive,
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

  const toggleText = category.isActive ? "Deactivate" : "Activate";

  return (
    <div
      className={
        bar
          ? "flex divide-x divide-admin-line border-t border-admin-line"
          : "flex justify-end gap-1.5"
      }
    >
      <button
        type="button"
        onClick={() => onEdit(category)}
        aria-label={`Edit ${category.name}`}
        title="Edit"
        className={button("text-brand hover:bg-brand-soft")}
      >
        {content(Pencil, "Edit")}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => onToggleActive(category)}
        aria-label={`${toggleText} ${category.name}`}
        title={toggleText}
        className={button(
          category.isActive
            ? "text-admin-text hover:bg-admin-bg"
            : "text-success hover:bg-success-soft",
        )}
      >
        {content(category.isActive ? EyeOff : Eye, toggleText)}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => onDelete(category)}
        aria-label={`Delete ${category.name}`}
        title="Delete"
        className={button("text-danger hover:bg-danger-soft")}
      >
        {content(Trash2, "Delete")}
      </button>
    </div>
  );
};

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
          className="overflow-hidden rounded-xl border border-admin-line bg-surface"
        >
          <div className="flex items-start gap-3 p-3">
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
            <StatusBadge isActive={c.isActive} />
          </div>
          <RowActions
            bar
            category={c}
            busy={busy}
            onEdit={onEdit}
            onToggleActive={onToggleActive}
            onDelete={onDelete}
          />
        </li>
      ))}
    </ul>

    {/* Tablet and up: table */}
    <div className="hidden overflow-x-auto rounded-xl border border-admin-line bg-surface md:block">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Categories</caption>
        <thead className="bg-brand text-xs font-semibold uppercase tracking-wider text-white">
          <tr>
            <th scope="col" className="w-px py-3 pl-3">
              Category
            </th>
            <th scope="col" className="hidden w-full px-2 py-3 lg:table-cell">
              Description
            </th>
            <th scope="col" className="px-2 py-3">
              Status
            </th>
            <th scope="col" className="w-px py-3 pl-2 pr-3 text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c._id} className="border-t border-admin-line">
              <td className="py-2.5 pl-3 ">
                <div className="flex items-center gap-3">
                  <Thumb category={c} className="size-11" />
                  <div className="w-40 min-w-0 xl:w-60">
                    <p className="truncate font-medium text-admin-ink">
                      {c.name}
                    </p>
                    <p className="truncate text-xs text-admin-soft">{c.slug}</p>
                  </div>
                </div>
              </td>
              <td className="hidden max-w-0 px-2 py-2.5 lg:table-cell">
                <p className="truncate text-admin-text">
                  {c.description || "—"}
                </p>
              </td>
              <td className="px-2 py-2.5">
                <StatusBadge isActive={c.isActive} />
              </td>
              <td className="py-2.5 pl-2 pr-3">
                <RowActions
                  category={c}
                  busy={busy}
                  onEdit={onEdit}
                  onToggleActive={onToggleActive}
                  onDelete={onDelete}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>
);

export default CategoryTable;