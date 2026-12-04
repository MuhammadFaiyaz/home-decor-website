// Facts about the product for Google (price, availability). Nothing is shown on screen.
const ProductJsonLd = ({ product }) => {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    ...(product.sku && { sku: product.sku }),
    ...(product.images?.length && { image: product.images.map((i) => i.url) }),
    offers: {
      "@type": "Offer",
      priceCurrency: "BDT",
      price: (product.price / 100).toFixed(2), // paisa to taka
      availability:
        product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${window.location.origin}/product/${product.slug}`,
    }
  }

  // "<" is escaped so the text can never close the script tag early
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html: json}}/>
}
export default ProductJsonLd