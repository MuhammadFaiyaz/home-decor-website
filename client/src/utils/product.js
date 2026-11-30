export const LOW_STOCK = 5

// Everything a card needs to know about money and stock
export const getPricing = (product) => {
  const hasDiscount = product.compareAtPrice > product.price
  return {
    hasDiscount,
    saving: hasDiscount ? product.compareAtPrice - product.price : 0,
    soldOut: !(product.stock > 0),
    lowStock: product.stock > 0 && product.stock <= LOW_STOCK,
  }
}