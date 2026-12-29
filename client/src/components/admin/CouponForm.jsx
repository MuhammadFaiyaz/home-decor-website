import { useState } from "react";
import {takaToPaisa} from "../../utils/money.js"
const emptyForm = {
  code: "",
  type: "percentage",
  value: 10,
  minOrderAmount: 0,
  maxDiscount: "",
  expiresAt: "",
  usageLimit: "",
  isActive: true,
};

const CouponForm = ({ onSubmit, isPending }) => {
  const [form, setForm] = useState(emptyForm);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(
      {
        ...form,
        value:
          form.type === "fixed" ? takaToPaisa(form.value) : Number(form.value),
        minOrderAmount: takaToPaisa(form.minOrderAmount),
        maxDiscount:
          form.maxDiscount === "" ? null : takaToPaisa(form.maxDiscount),
        usageLimit: form.usageLimit === "" ? null : Number(form.usageLimit),
        expiresAt: form.expiresAt || null,
      },
      () => setForm(emptyForm),
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl border border-[#e6ebf3] bg-surface p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4"
    >
      <input
        required
        placeholder="Code (e.g. PURON10)"
        value={form.code}
        onChange={(e) =>
          setForm({ ...form, code: e.target.value.toUpperCase() })
        }
        className="rounded-xl border border-admin-line px-3 py-2 text-sm"
      />
      <select
        value={form.type}
        onChange={(e) => setForm({ ...form, type: e.target.value })}
        className="rounded-xl border border-admin-line px-3 py-2 text-sm"
      >
        <option value="percentage">Percentage (%)</option>
        <option value="fixed">Fixed (৳)</option>
      </select>
      <input
        type="number"
        min={1}
        required
        placeholder="Discount value"
        value={form.value}
        onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
        className="rounded-xl border border-admin-line px-3 py-2 text-sm"
      />
      <input
        type="number"
        min={0}
        placeholder="Min order (৳)"
        value={form.minOrderAmount}
        onChange={(e) =>
          setForm({ ...form, minOrderAmount: Number(e.target.value) })
        }
        className="rounded-xl border border-admin-line px-3 py-2 text-sm"
      />
      <input
        type="number"
        min={0}
        placeholder="Max discount cap (optional)"
        value={form.maxDiscount}
        onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
        className="rounded-xl border border-admin-line px-3 py-2 text-sm"
      />
      <input
        type="number"
        min={1}
        placeholder="Usage limit (optional)"
        value={form.usageLimit}
        onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
        className="rounded-xl border border-admin-line px-3 py-2 text-sm"
      />
      <input
        type="date"
        value={form.expiresAt}
        onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
        className="rounded-xl border border-admin-line px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60"
      >
        {isPending ? "Saving..." : "Add coupon"}
      </button>
    </form>
  );
};

export default CouponForm;
