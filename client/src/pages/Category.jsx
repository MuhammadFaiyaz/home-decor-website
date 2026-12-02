import { useParams } from "react-router";
import ProductListing from "../components/shop/ProductListing.jsx";

// key: another category starts with a fresh screen (drawer closed, focus reset)
const Category = () => {
  const { slug } = useParams();

  return <ProductListing key={slug} categorySlug={slug} />;
};

export default Category;
