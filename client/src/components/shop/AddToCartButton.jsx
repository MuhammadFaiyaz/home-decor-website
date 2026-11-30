import toast from "react-hot-toast";
import { useCart } from "../../hooks/useCart.js";
import Button from "../ui/Button.jsx";
import { CartIcon } from "../ui/icons.jsx";

const AddToCartButton = ({ product }) => {
  const { add } = useCart();
  const soldOut = !(product.stock > 0)

  const handleClick = () => {
    const result = add(product);
    // result.ok is false when the cart already holds all the stock
    if (!result.ok) toast.error(result.message, { id: `cart-${product._id}` });
  };

  return (
    <Button
      variant="cart"
      shape="square"
      size="xs"
      fullWidth
      disabled={soldOut}
      onClick={handleClick}
    >
      {soldOut ? (
        "Out of stock"
      ) : (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <CartIcon className="size-[18px] shrink-0" />
          <span>
            Add to cart<span className="sr-only"> {product.name}</span>
          </span>
        </span>
      )}
    </Button>
  );
};

export default AddToCartButton;