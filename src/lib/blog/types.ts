// Blog yazı tipleri — statik SSG, worker içinde metin olarak derlenir

export interface BlogFaqItem {
  question: string
  answer: string
}

export interface BlogImage {
  src: string
  alt: string
  /** Figcaption: “Fotoğraf: …” — yalnızca credit verilir */
  credit?: string
  license?: string
  /** Tam figcaption metni; varsa credit/license yerine kullanılır */
  caption?: string
}

export interface BlogSection {
  heading?: string
  paragraphs: string[]
  /** Bölüm sonunda gösterilecek görsel */
  image?: BlogImage
}

export interface MirasJournalPost {
  slug: string
  title: string
  excerpt: string
  /** ISO date YYYY-MM-DD */
  publishedAt: string
  category: string
  /** Eski düz paragraflar — sections yoksa kullanılır */
  body?: string[]
  sections?: BlogSection[]
  metaTitle?: string
  metaDescription?: string
  coverImage?: string
  coverImageAlt?: string
  coverCredit?: string
  coverLicense?: string
  /** Kapak figcaption tam metni */
  coverCaption?: string
  faq?: BlogFaqItem[]
  relatedSlugs?: string[]
  status?: 'published' | 'draft'
  reviewNote?: string
}