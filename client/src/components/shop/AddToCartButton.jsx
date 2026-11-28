import toast from "react-hot-toast";
import Button from "../ui/Button.jsx";

const AddToCartButton = ({ product }) => {
  const soldOut = product.soldOut<=0;

  const handleClick = ()=> {
    toast("The cart is coming in the next step")
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      fullWidth
      disabled={soldOut}
      onClick={handleClick}
    >
      {soldOut ? (
        "Out of stock"
      ) : (
        <>
          Add to cart<span className="sr-only"> {product.name}</span>
        </>
      )}
    </Button>
  )
}

export default AddToCartButton;