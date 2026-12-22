// next-intl dışında bırakılan kök dosya yolları (proxy.ts ile paylaşılır).

/**
 * app/ true root'ta yaşayan, [locale] dışı özel dosyalar — next-intl
 * middleware'ine hiç girmemeli, aksi halde /tr/sitemap.xml gibi olmayan
 * bir path'e rewrite edilip 404'e düşerler.
 */
export function isLocaleExemptRootFile(pathname: string): boolean {
  return (
    pathname === '/sitemap.xml' ||
    pathname === '/robots.txt' ||
    pathname === '/feed.xml' ||
    pathname === '/meta-products.csv' ||
    pathname === '/blog/rss.xml' ||
    pathname === '/admin-sw.js' ||
    pathname === '/sw-reset' ||
    pathname === '/dev/brand-ui' ||
    pathname.startsWith('/dev/')
  )
}