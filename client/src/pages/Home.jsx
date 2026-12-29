import { Link } from "react-router";
import Alert from "../components/ui/Alert.jsx";
import Button from "../components/ui/Button.jsx";
import HomeHero from "../components/shop/HomeHero.jsx";
import ProductGrid from "../components/shop/ProductGrid.jsx";
import { SITE } from "../config/site.js";
import { useProducts } from "../hooks/useProducts.js";


const COUNT = 8;

const Home = () => {
  const featured = useProducts({ featured: true, limit: COUNT });
  const noFeatured = featured.isSuccess && featured.data.products.length === 0;

  // Asked for only when nothing is featured, so a normal visit costs one request
  const latest = useProducts(
    { sort: "newest", limit: COUNT },
    { enabled: noFeatured },
  );

  const list = noFeatured ? latest : featured;
  const products = list.data?.products ?? [];

  // There is no sales data yet, so "Popular" means "picked by the store"
  const title = noFeatured ? "New arrivals" : "Popular this week";
  return (
    <div className="flex flex-col gap-8 md:gap-10">
      {<title>{`${SITE.name} | ${SITE.tagline}`}</title>}
      <HomeHero />
      <section aria-labelledby="home-products">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2
            id="home-products"
            className="font-sans text-xl font-bold text-ink md:text-2xl"
          >
            {title}
          </h2>
          <Link
            to="/shop"
            className="shrink-0 py-2 font-semibold text-brand hover:underline"
          >
            View all
          </Link>
        </div>

        {list.isError ? (
          <Alert variant="error" title="Could not load products">
            <Button variant="ghost" onClick={() => list.refetch()}>
              Try Again
            </Button>
          </Alert>
        ) : !list.isPending && products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
            <p className="font-semibold text-ink">Products are on their way</p>
            <p className="mt-1 text-sm text-ink-soft">
              Please check back soon.
            </p>
          </div>
        ) : (
          <ProductGrid
            products={products}
            loading={list.isPending}
            skeletons={COUNT}
          />
        )}
      </section>
    </div>
  );
};

export default Home;
