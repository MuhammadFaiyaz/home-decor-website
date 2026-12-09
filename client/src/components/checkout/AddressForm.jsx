import { DISTRICTS } from "../../config/bangladesh.js";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";
import Textarea from "../ui/Textarea.jsx";

const AddressForm = ({ form, onSubmit, id = "checkout-form" }) => {
  const { register, formState } = form;
  const errors = formState.errors;

  return (
    <form
      id={id}
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 md:p-5"
    >
      <h2 className="font-sans text-lg font-bold text-ink">
        Delivery details
      </h2>

      <Input
        label="Full name"
        autoComplete="name"
        error={errors.customer?.name?.message}
        {...register("customer.name")}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="Mobile number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          hint="The courier will call this number"
          error={errors.customer?.phone?.message}
          {...register("customer.phone")}
        />
        <Input
          label="Email (optional)"
          type="email"
          autoComplete="email"
          error={errors.customer?.email?.message}
          {...register("customer.email")}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Select
          label="District"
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
          label="Area / Thana"
          autoComplete="address-level2"
          placeholder="e.g. Mirpur"
          error={errors.shippingAddress?.area?.message}
          {...register("shippingAddress.area")}
        />
      </div>

      <Textarea
        label="Full address"
        autoComplete="street-address"
        placeholder="House, road, block, landmark"
        error={errors.shippingAddress?.address?.message}
        {...register("shippingAddress.address")}
      />

      <Textarea
        label="Note for the courier (optional)"
        rows={2}
        error={errors.shippingAddress?.note?.message}
        {...register("shippingAddress.note")}
      />
    </form>
  );
};

export default AddressForm;