import { DISTRICTS } from "../../config/bangladesh.js";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";

const AddressForm = ({ form, onSubmit, id = "checkout-form" }) => {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <form
      id={id}
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-2 rounded-xl border border-line/80 border-l-3 border-l-brand bg-surface/90 p-5 shadow-sm md:p-6"
    >
      <h2 className="relative border-b border-brand/50 pb-3 pl-4 text-lg font-semibold text-ink">
        <span className="absolute bottom-3 left-0 top-0 w-1 rounded-full bg-brand" />
        Delivery Address
      </h2>

      <div className="grid gap-2 sm:grid-cols-2">
        <Input
          placeholder="Your name"
          autoComplete="name"
          error={errors.customer?.name?.message}
          {...register("customer.name")}
        />

        <Input
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="Your mobile number"
          error={errors.customer?.phone?.message}
          {...register("customer.phone")}
        />
      </div>

      <Input
        type="email"
        autoComplete="email"
        placeholder="Email address (optional)"
        error={errors.customer?.email?.message}
        {...register("customer.email")}
      />

      <Select
        placeholder="Select district"
        error={errors.shippingAddress?.district?.message}
        {...register("shippingAddress.district")}
      >
        {DISTRICTS.map((district) => (
          <option key={district} value={district}>
            {district}
          </option>
        ))}
      </Select>

      <Input
        autoComplete="street-address"
        placeholder="Thana, house/flat number, road/area"
        error={errors.shippingAddress?.address?.message}
        {...register("shippingAddress.address")}
      />
    </form>
  );
};

export default AddressForm;
