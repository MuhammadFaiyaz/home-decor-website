import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { parseAxiosError } from "../../api/axios.js";
import { createCategory, updateCategory } from "../../api/category.api.js";
import { uploadImage } from "../../api/upload.api.js";
import Alert from "../../components/ui/Alert.jsx";
import Button from "../../components/ui/Button.jsx";
import { resized } from "../../utils/imageUrl.js";

const fieldClass =
  "h-12 w-full rounded-lg border border-admin-line bg-surface px-4 text-base text-admin-text focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

const textareaClass =
  "w-full rounded-lg border border-admin-line bg-surface p-4 text-base text-admin-text focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

const CategoryFormModal = ({ open, category, onClose, onSaved }) => {
  const isEditing = Boolean(category);
  const fileInputRef = useRef(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(category?.name ?? "");
    setDescription(category?.description ?? "");
    setIsActive(category?.isActive ?? true);
    setImage(category?.image?.url ? category.image : null);
    setErrorMsg("");
  }, [open, category]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const mutation = useMutation({
    mutationFn: (payload) =>
      isEditing ? updateCategory(category._id, payload) : createCategory(payload),
    onSuccess: () => {
      toast.success(
        isEditing ? `${name.trim()} updated` : `${name.trim()} created`,
      );
      onSaved();
      onClose();
    },
    onError: (err) => setErrorMsg(parseAxiosError(err).message),
  });

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please select a valid image file.");
      return;
    }

    setErrorMsg("");
    setUploading(true);
    try {
      const uploaded = await uploadImage(file, "/categories");
      setImage(uploaded);
    } catch (err) {
      setErrorMsg(err.message || "Image upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 60) {
      setErrorMsg("Category name must be between 2 and 60 characters.");
      return;
    }

    setErrorMsg("");
    mutation.mutate({
      name: trimmedName,
      description: description.trim(),
      isActive,
      image: image ?? null,
    });
  };

  if (!open) return null;

  const busy = mutation.isPending || uploading;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-admin-line bg-surface p-6 shadow-xl">
        <div className="flex items-center justify-between gap-2 border-b border-admin-line pb-4">
          <h2
            id="category-modal-title"
            className="font-serif text-xl font-semibold text-admin-ink"
          >
            {isEditing ? "Edit category" : "Add category"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex size-9 items-center justify-center rounded-lg text-admin-soft hover:bg-admin-bg hover:text-admin-ink"
          >
            <svg
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

          <div>
            <label
              htmlFor="cat-name"
              className="mb-1.5 block text-sm font-medium text-admin-ink"
            >
              Name <span className="text-danger">*</span>
            </label>
            <input
              id="cat-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Wall Decor"
              minLength={2}
              maxLength={60}
              required
              autoFocus
              className={fieldClass}
            />
          </div>

          {isEditing && category?.slug && (
            <div>
              <span className="mb-1 block text-xs font-medium text-admin-soft">
                Slug (immutable after creation)
              </span>
              <p className="rounded-lg bg-admin-bg px-3 py-2 font-mono text-xs text-admin-text">
                {category.slug}
              </p>
            </div>
          )}

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="cat-desc"
                className="text-sm font-medium text-admin-ink"
              >
                Description
              </label>
              <span className="text-xs text-admin-soft">
                {description.length}/500
              </span>
            </div>
            <textarea
              id="cat-desc"
              rows={3}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description shown on the category page (optional)"
              className={textareaClass}
            />
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-admin-ink">
              Category image
            </span>
            <div className="flex items-center gap-4">
              {image?.url ? (
                <img
                  src={resized(image.url, 160)}
                  alt="Category preview"
                  className="size-16 rounded-lg border border-admin-line bg-admin-bg object-cover"
                />
              ) : (
                <div className="grid size-16 place-items-center rounded-lg border border-dashed border-admin-line bg-admin-bg text-[10px] text-admin-soft">
                  No image
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="secondary"
                  disabled={busy}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploading
                    ? "Uploading..."
                    : image?.url
                      ? "Replace image"
                      : "Upload image"}
                </Button>
                {image?.url && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setImage(null)}
                    className="inline-flex h-10 items-center rounded-lg px-3 text-sm font-medium text-danger hover:bg-danger-soft disabled:opacity-50"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <label className="mt-1 flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="size-4 rounded border-admin-line accent-brand"
            />
            <span className="text-sm font-medium text-admin-ink">
              Active (visible in shop navigation)
            </span>
          </label>

          <div className="mt-3 flex items-center justify-end gap-2 border-t border-admin-line pt-4">
            <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {mutation.isPending
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Create category"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryFormModal;
