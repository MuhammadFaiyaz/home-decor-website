import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router";
import { parseAxiosError } from "../../api/axios.js";
import {
  deleteProductPermanently,
  fetchProductDeleteCheck,
} from "../../api/product.api.js";
import Alert from "../ui/Alert.jsx";
import Button from "../ui/Button.jsx";
import ConfirmDialog from "../ui/ConfirmDialog.jsx";

const fieldClass =
  "mt-1 h-12 w-full rounded-lg border border-admin-line bg-surface px-4 text-base text-admin-text focus:border-danger focus:outline-none focus:ring-2 focus:ring-danger/20";

// Render it with key={product?._id}, so the typed name starts empty for every product
const ProductDeleteDialog = ({ product, onClose }) => {
  const queryClient = useQueryClient();
  const [typed, setTyped] = useState("");

  // Asked every time the dialog opens: the answer must be current
  const check = useQuery({
    queryKey: ["product-delete-check", product?._id],
    queryFn: () => fetchProductDeleteCheck(product._id),
    enabled: Boolean(product),
    staleTime: 0,
    gcTime: 0,
  });

  const remove = useMutation({
    mutationFn: () => deleteProductPermanently(product._id, typed.trim()),
    onSuccess: () => {
      toast.success(`${product.name} deleted`);
      for (const key of [
        "admin-products",
        "products",
        "inventory",
        "inventory-summary",
      ]) {
        queryClient.invalidateQueries({ queryKey: [key] });
      }
      onClose();
    },
    onError: (error) => {
      toast.error(parseAxiosError(error).message);
      // A 409 means something changed: show the new answer
      if (error.response?.status === 409) check.refetch();
    },
  });

  const data = check.data;
  const matches = typed.trim() === product?.name;

  return (
    <ConfirmDialog
      open={Boolean(product)}
      title="Delete this product permanently?"
      confirmLabel="Delete permanently"
      danger
      loading={remove.isPending}
      confirmDisabled={!data?.canDelete || !matches}
      onConfirm={() => remove.mutate()}
      onCancel={onClose}
    >
      {check.isPending ? (
        <p aria-busy="true">Checking what this would affect…</p>
      ) : check.isError ? (
        <Alert variant="error" title="Could not check this product">
          <Button variant="ghost" onClick={() => check.refetch()}>
            Try again
          </Button>
        </Alert>
      ) : (
        <>
          <p>
            <strong className="text-admin-ink">{data.product.name}</strong>
            {data.product.sku ? ` (${data.product.sku})` : ""}
          </p>

          <ul className="mt-2 list-disc pl-5">
            <li>{data.product.isActive ? "Active" : "Inactive"}</li>
            <li>{data.product.stock} in stock</li>
            <li>
              In {data.orderCount} {data.orderCount === 1 ? "order" : "orders"}
            </li>
            <li>
              {data.imageCount} {data.imageCount === 1 ? "picture" : "pictures"}{" "}
              will be deleted
            </li>
            <li>
              {data.historyCount} stock history{" "}
              {data.historyCount === 1 ? "row stays" : "rows stay"} (with the
              name)
            </li>
          </ul>

          {data.blockers.length > 0 ? (
            <Alert
              variant="warning"
              title="You cannot delete this product yet"
              className="mt-3"
            >
              <ul className="list-disc pl-4">
                {data.blockers.map((b) => (
                  <li key={b.code}>{b.message}</li>
                ))}
              </ul>
              {data.blockers.some((b) => b.code === "stock") && (
                <Link
                  to={`/admin/inventory?filter=inactive&q=${encodeURIComponent(data.product.name)}`}
                  className="mt-2 inline-block font-semibold underline"
                >
                  Go to Inventory
                </Link>
              )}
            </Alert>
          ) : (
            <>
              <p className="mt-3 font-medium text-danger">
                This deletes the product and its pictures for good. It cannot be
                undone.
              </p>
              <label
                htmlFor="delete-confirm"
                className="mt-3 block font-medium text-admin-ink"
              >
                Type <span className="font-semibold">{data.product.name}</span>{" "}
                to confirm
              </label>
              <input
                id="delete-confirm"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                autoComplete="off"
                className={fieldClass}
              />
            </>
          )}
        </>
      )}
    </ConfirmDialog>
  );
};

export default  ProductDeleteDialog