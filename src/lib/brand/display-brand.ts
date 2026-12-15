/**
 * Goldylium vitrininde görünen marka adı.
 * products.brand kiracı kolonudur; JSON-LD ve RSC yükünde "Dr. Şenol" sızmasın.
 * Dr. Şenol vitrini bu fonksiyonu çağırmaz.
 */
export function withGoldyliumBrandName<T extends { brand?: string | null }>(product: T): T {
  if (product.brand === 'Goldylium') return product
  return { ...product, brand: 'Goldylium' }
}
