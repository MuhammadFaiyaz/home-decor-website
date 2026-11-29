import toast from "react-hot-toast";
import Button from "../ui/Button.jsx";
import { CartIcon } from "../ui/icons.jsx";

const AddToCartButton = ({ product }) => {
  const soldOut = product.soldOut<=0;

  const handleClick = ()=> {
    toast("The cart is coming in the next step")
  }

  return (
    <Button
      variant="secondary"
      shape="square"
      size="xs"
      fullWidth
      disabled={soldOut}
      onClick={handleClick}
    >
      {soldOut ? (
        "Out of stock"
      ) : (
        <>
        <CartIcon className="size-5"/>
          Add to cart<span className="sr-only"> {product.name}</span>
        </>
      )}
    </Button>
  )
}

export default AddToCartButton;