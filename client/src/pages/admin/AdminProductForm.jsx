import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router";
import { parseAxiosError } from "../../api/axios.js";
import { fetchAdminCategories } from "../../api/category.api.js";
import {
  createProduct,
  fetchAdminProduct,
  updateProduct,
} from "../../api/product.api.js";
import ProductImages from "../../components/admin/ProductImages.jsx";
import Alert from "../../components/ui/Alert.jsx";
import Button from "../../components/ui/Button.jsx";
import Input from "../../components/ui/Input.jsx";
import Select from "../../components/ui/Select.jsx";
import Textarea from "../../components/ui/Textarea.jsx";
import { paisaToTaka } from "../../utils/money.js";
import { productSchema } from "../../utils/validators.js";

const card = "rounded-xl border border-admin-line bg-surface p-4 md:p-5";
const h2 = "mb-4 font-sans text-base font-bold text-admin-ink";

const EMPTY = {
  name: "",
  description: "",
  price: "",
  compareAtPrice: "",
  category: "",
  sku: "",
  stock: "0",
  isActive: true,
  isFeatured: false,
};

const toDefaults = (p) =>
  p
    ? {
        name: p.name,
        description: p.description,
        price: paisaToTaka(p.price),
        compareAtPrice: p.compareAtPrice ? paisaToTaka(p.compareAtPrice) : "",
        category: p.category?._id ?? "",
        sku: p.sku ?? "",
        isActive: p.isActive,
        isFeatured: p.isFeatured,
      }
    : EMPTY;

const Check = ({ label, hint, ...props }) => (
  <label className="flex cursor-pointer items-start gap-3">
    <input type="checkbox" className="mt-1 size-5 accent-brand" {...props} />
    <span>
      <span className="block text-sm font-medium text-admin-ink">{label}</span>
      <span className="block text-xs text-admin-soft">{hint}</span>
    </span>
  </label>
);

const ProductForm = ({ product, categories }) => {
  const isEdit = Boolean(product);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [images, setImages] = useState(
    () =>
      product?.images?.map(({ url, publicId }) => ({ url, publicId })) ?? [],
  );
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState("");

  const schema = useMemo(() => productSchema(isEdit), [isEdit]);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: toDefaults(product),
  });
  const { register, formState } = form;
  const errors = formState.errors;

  // Active categories only (the server rejects inactive ones), plus the current one
  const options = categories.filter(
    (c) => c.isActive || c._id === product?.category?._id,
  );

  const save = useMutation({
    mutationFn: (payload) =>
      isEdit ? updateProduct(product._id, payload) : createProduct(payload),
    onSuccess: (saved) => {
      toast.success(isEdit ? "Product updated" : `${saved.name} added`);
      for (const key of [
        "admin-products",
        "admin-product",
        "products",
        "product",
        "inventory",
      ]) {
        queryClient.invalidateQueries({ queryKey: [key] });
      }
      navigate("/admin/products");
    },
    onError: (error) => {
      const { message, errors: fieldErrors } = parseAxiosError(error);
      let shown = false;
      for (const { field, message: text } of fieldErrors) {
        if (field && form.getValues(field) !== undefined) {
          form.setError(field, { message: text });
          shown = true;
        }
      }
      // A duplicate SKU comes as one message, not a field error
      if (/sku/i.test(message)) {
        form.setError("sku", { message: "This SKU is already used" });
        shown = true;
      }
      if (!shown) setFormError(message);
    },
  });

  const submit = form.handleSubmit((v) => {
    setFormError("");
    if (images.length === 0) {
      setFormError("Add at least one product image.");
      return;
    }

    save.mutate({
      name: v.name,
      description: v.description,
      price: v.price,
      compareAtPrice: v.compareAtPrice, // null clears the old price
      images,
      sku: v.sku || null,
      isActive: v.isActive,
      isFeatured: v.isFeatured,
      // Only send the category when it changed
      ...(v.category !== product?.category?._id && { category: v.category }),
      // Stock is set once here. Later changes go through Inventory, with a reason.
      ...(!isEdit && { stock: v.stock }),
    });
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <title>{`${isEdit ? "Edit" : "Add"} product | Admin`}</title>

      <div className="flex items-center justify-between gap-3">
        <div>
          <Link
            to="/admin/products"
            className="text-sm font-semibold text-brand hover:underline"
          >
            ← All products
          </Link>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-admin-ink md:text-3xl">
            {isEdit ? "Edit product" : "Add product"}
          </h1>
        </div>
      </div>

      {formError && <Alert variant="error">{formError}</Alert>}

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-4">
          <section className={card}>
            <h2 className={h2}>Details</h2>
            <div className="flex flex-col gap-4">
              <Input
                label="Product name"
                error={errors.name?.message}
                {...register("name")}
              />
              <Textarea
                label="Description"
                rows={6}
                hint="Line breaks are kept on the product page"
                error={errors.description?.message}
                {...register("description")}
              />
            </div>
          </section>

          <section className={card}>
            <h2 className={h2}>Pricing and stock</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Price (৳)"
                inputMode="decimal"
                placeholder="1499"
                error={errors.price?.message}
                {...register("price")}
              />
              <Input
                label="Original price (৳), optional"
                inputMode="decimal"
                placeholder="1999"
                hint="Shown struck through, to show a discount"
                error={errors.compareAtPrice?.message}
                {...register("compareAtPrice")}
              />
            </div>
          </section>

          <section className={card}>
            <h2 className={h2}>Pricing and stock</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Price (৳)"
                inputMode="decimal"
                placeholder="1499"
                error={errors.price?.message}
                {...register("price")}
              />
              <Input
                label="Original price (৳), optional"
                inputMode="decimal"
                placeholder="1999"
                hint="Shown struck through, to show a discount"
                error={errors.compareAtPrice?.message}
                {...register("compareAtPrice")}
              />
              {isEdit ? (
                <div className="rounded-xl bg-admin-bg p-3 text-sm text-admin-soft sm:col-span-2">
                  <span className="font-medium text-admin-ink">
                    {product.stock} in stock.
                  </span>{" "}
                  To change stock, use{" "}
                  <Link
                    to="/admin/inventory"
                    className="font-semibold text-brand hover:underline"
                  >
                    Inventory
                  </Link>
                  , so every change is recorded with a reason.
                </div>
              ) : (
                <Input
                  label="Starting stock"
                  inputMode="numeric"
                  hint="How many units you have now"
                  error={errors.stock?.message}
                  {...register("stock")}
                />
              )}
            </div>
          </section>

          <section className={card}>
            <h2 className={h2}>Organise</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Category"
                placeholder="Choose a category"
                error={errors.category?.message}
                {...register("category")}
              >
                {options.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              <Input
                label="SKU (optional)"
                hint="A unique code for your own records"
                error={errors.sku?.message}
                {...register("sku")}
              />
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-4">
          <section className={card}>
            <h2 className={h2}>Images</h2>
            <ProductImages
              images={images}
              onChange={setImages}
              onBusyChange={setUploading}
            />
          </section>

          <section className={card}>
            <h2 className={h2}>Visibility</h2>
            <div className="flex flex-col gap-4">
              <Check
                label="Active"
                hint="Inactive products are hidden from the shop"
                {...register("isActive")}
              />
              <Check
                label="Featured"
                hint="Shown in “Popular this week” on the home page"
                {...register("isFeatured")}
              />
            </div>
          </section>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          to="/admin/products"
          className="inline-flex h-12 items-center justify-center rounded-full border-2 border-brand px-6 font-semibold text-brand hover:bg-brand-soft"
        >
          Cancel
        </Link>
        <Button type="submit" loading={save.isPending} disabled={uploading}>
          {uploading
            ? "Uploading images…"
            : isEdit
              ? "Save changes"
              : "Add product"}
        </Button>
      </div>
    </form>
  );
};

// Loads what the form needs, then renders it (so the defaults are right from the start)
const AdminProductForm = () => {
  const { id } = useParams();

  const categories = useQuery({
    queryKey: ["admin-categories"],
    queryFn: fetchAdminCategories,
    staleTime: 5 * 60 * 1000,
  });
  const product = useQuery({
    queryKey: ["admin-product", id],
    queryFn: () => fetchAdminProduct(id),
    enabled: Boolean(id),
    staleTime: 0,
    gcTime: 0, // always start an edit from fresh data
    retry: (count, error) => error.response?.status !== 404 && count < 1,
  });

  if (categories.isPending || (id && product.isPending)) {
    return (
      <div aria-busy="true">
        <div className="h-72 animate-pulse rounded-xl bg-admin-line/60 motion-reduce:animate-none" />
      </div>
    );
  }

  if (product.isError && product.error.response?.status === 404) {
    return (
      <div className="rounded-xl border border-dashed border-admin-line bg-surface p-10 text-center">
        <p className="font-medium text-admin-ink">Product not found</p>
        <Link
          to="/admin/products"
          className="mt-2 inline-block font-semibold text-brand hover:underline"
        >
          Back to products
        </Link>
      </div>
    );
  }

  if (categories.isError || product.isError) {
    return (
      <Alert variant="error" title="Could not load the form">
        <Button
          variant="ghost"
          onClick={() => {
            categories.refetch();
            if (id) product.refetch();
          }}
        >
          Try again
        </Button>
      </Alert>
    );
  }

  if (categories.data.filter((c) => c.isActive).length === 0) {
    return (
      <Alert variant="warning" title="Create a category first">
        Products need an active category.{" "}
        <Link to="/admin/categories" className="font-semibold underline">
          Go to categories
        </Link>
      </Alert>
    );
  }

  return (
    <ProductForm
      key={product.data?._id ?? "new"}
      product={product.data}
      categories={categories.data}
    />
  );
};

export default AdminProductForm;
