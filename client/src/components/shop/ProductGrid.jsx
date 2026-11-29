import ProductCard, { ProductCardSkeleton } from "./ProductCard.jsx";

const COLUMNS = {
  wide: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
  withSidebar: "grid-cols-2 md:grid-cols-3", // Shop and Category pages
};

const ProductGrid = ({
  products = [],
  loading = false,
  skeleton = 8,
  columns = "wide",
  eagerCount = 0, // how many cards sit above the fold and should load at once
}) => {
  const grid = `grid gap-1.5 md:gap-2.5 lg:gap-3 ${COLUMNS[columns]}`;

  if (loading) {
    return (
      <>
        <p role="status" className="sr-only">
          Loading products
        </p>
        <ul aria-hidden="true" className={grid}>
          {Array.from({ length: skeleton }).map((_, i) => {
            <ProductCardSkeleton key={i} />;
          })}
        </ul>
      </>
    );
  }

  return (
    <ul className={grid}>
      {products.map((product, i) => (
        <ProductCard key={product._id} product={product} eager={i < eagerCount} />
      ))}
    </ul>
  )
};
export default ProductGrid;
