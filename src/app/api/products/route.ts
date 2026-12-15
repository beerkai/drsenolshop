import { NextRequest, NextResponse } from 'next/server'
import { getProducts } from '@/lib/products'
import { parseGridSort } from '@/lib/catalog-sort'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)

  const categorySlug = searchParams.get('category') || undefined
  const categoryTree = searchParams.get('categoryTree') || undefined
  const { evaluateStorefrontProductsApiQuery } = await import('@/lib/storefront-products-api')
  const { isGoldyliumStorefront } = await import('@/lib/brand/storefront')
  const inStockOnly = searchParams.get('inStock') === '1'
  const sortBy = parseGridSort(searchParams.get('sort'))
  const limit = parseInt(searchParams.get('limit') || '12', 10)
  const offset = parseInt(searchParams.get('offset') || '0', 10)
  const search = searchParams.get('q')?.trim() || searchParams.get('search')?.trim() || undefined

  try {
    const gate = await evaluateStorefrontProductsApiQuery(categorySlug, categoryTree)

    if (gate === 'return_empty') {
      return NextResponse.json({ products: [], total: 0 })
    }

    const goldylium = isGoldyliumStorefront()
    const { resolveStorefrontProductsQueryScope } = await import('@/lib/storefront-products-query')
    const scope = resolveStorefrontProductsQueryScope({
      goldylium,
      categorySlug,
      categoryTree,
      search,
    })
    const result = await getProducts({
      categorySlug,
      categorySubtreeRootSlug: scope.categorySubtreeRootSlug,
      excludeCategorySubtreeRootSlug: scope.excludeCategorySubtreeRootSlug,
      inStockOnly,
      orderBy: sortBy,
      limit,
      offset,
      search,
    })

    if (!goldylium) return NextResponse.json(result)
    const { withGoldyliumBrandName } = await import('@/lib/brand/display-brand')
    return NextResponse.json({
      ...result,
      products: result.products.map(withGoldyliumBrandName),
    })
  } catch (err) {
    console.error('[api/products] Hata:', err)
    return NextResponse.json(
      { products: [], total: 0, error: 'İç sunucu hatası' },
      { status: 500 }
    )
  }
}
