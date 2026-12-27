import CouponForm from "../../components/admin/CouponForm.jsx";
import CouponTable from "../../components/admin/CouponTable.jsx";
import {
  useCoupons,
  useCreateCoupon,
  useDeleteCoupon,
  useToggleCoupon,
} from "../../hooks/useCoupons.js";

const AdminCoupons = () => {
  const { data: coupons = [], isLoading } = useCoupons();
  const createMutation = useCreateCoupon();
  const toggleMutation = useToggleCoupon();
  const deleteMutation = useDeleteCoupon();

  const handleCreate = (payload, resetForm) => {
    createMutation.mutate(payload, { onSuccess: resetForm });
  };

  return (
    <div className="flex flex-col gap-5">
      <title>Coupons | Admin</title>

      <div>
        <h1 className="font-serif text-2xl font-semibold text-admin-ink md:text-3xl">
          Coupons
        </h1>
        <p className="text-sm text-admin-soft">
          Create and manage promo codes for PURON.
        </p>
      </div>

      <CouponForm onSubmit={handleCreate} isPending={createMutation.isPending} />

      <CouponTable
        coupons={coupons}
        isLoading={isLoading}
        onToggle={toggleMutation.mutate}
        onDelete={deleteMutation.mutate}
      />
    </div>
  );
};

export default AdminCoupons;
