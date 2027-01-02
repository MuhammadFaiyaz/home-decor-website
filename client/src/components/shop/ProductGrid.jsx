import ProductCard, { ProductCardSkeleton } from "./ProductCard.jsx";

const COLUMNS = {
  wide: "grid-cols-2 md:grid-cols-3 lg:grid-cols-5",
  withSidebar: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5", // Shop and Category pages
};

const ProductGrid = ({
  products = [],
  loading = false,
  skeletons = 8,
  columns = "wide",
  eagerCount = 0, // how many cards sit above the fold and should load at once
}) => {
  const grid = `grid gap-1 md:gap-2.5 lg:gap-3 ${COLUMNS[columns]}`;

  if (loading) {
    return (
      <>
        <p role="status" className="sr-only">
          Loading products
        </p>
        <ul aria-hidden="true" className={grid}>
          {Array.from({ length: skeletons }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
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