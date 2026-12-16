import { useTrackOrder } from "../hooks/useTrackOrder.js";
import { useForm } from "react-hook-form";
import { trackOrderSchema } from "../utils/validators.js";
import { zodResolver } from "@hookform/resolvers/zod";
import OrderDetailsView from "../components/orders/OrderDetailsView.jsx";
import Alert from "../components/ui/Alert.jsx";
import Button from "../components/ui/Button.jsx";
import Input from "../components/ui/Input.jsx";
import { parseAxiosError } from "../api/axios.js";
import { SITE } from "../config/site.js";

const TrackOrder = () => {
  const { mutate, data: order, isPending, error, reset } = useTrackOrder();
  const form = useForm({
    resolver: zodResolver(trackOrderSchema),
    defaultValues: { orderNumber: "", phone: "" },
  });

  const { register, formState } = form;
  const submit = form.handleSubmit((values) => mutate(values));

  const another = () => {
    reset();
    form.reset();
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <title>{`Track order | ${SITE.name}`}</title>
      <meta name="robots" content="noindex" />

      {order ? (
        <>
          <OrderDetailsView order={order} />
          <Button variant="secondary" onClick={another} fullWidth>
            Track another order
          </Button>
        </>
      ):(
        <>
          <h1 className="font-serif text-2xl font-semibold text-brand-navy md:text-3xl">
            Track your order
          </h1>
          <p className="text-ink-soft">
            Enter the order number from your confirmation page and the mobile
            number you used when ordering.
          </p>

          {error && (
            <Alert variant="error">{parseAxiosError(error).message}</Alert>
          )}

          <form
            onSubmit={submit}
            noValidate
            className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 md:p-5"
          >
            <Input
              label="Order number"
              placeholder="PUR-261213-1234"
              autoComplete="off"
              error={formState.errors.orderNumber?.message}
              {...register("orderNumber")}
            />
            <Input
              label="Mobile number"
              type="tel"
              inputMode="tel"
              placeholder="01XXXXXXXXX"
              error={formState.errors.phone?.message}
              {...register("phone")}
            />
            <Button type="submit" loading={isPending} fullWidth>
              Track order
            </Button>
          </form>
        </>
      )}
    </div>
  )
};

export default TrackOrder;
