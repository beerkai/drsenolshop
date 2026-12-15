// ═══════════════════════════════════════════════════════════════
// Miras — statik blog / hasat günlüğü. Liste: /blog, yazı: /blog/[slug]
// ═══════════════════════════════════════════════════════════════

import type { MirasJournalPost } from '@/lib/blog/types'
import { SEO_BLOG_POSTS } from '@/lib/blog/seo-posts'
import { withExtraSections } from '@/lib/blog/merge-posts'

export type { MirasJournalPost } from '@/lib/blog/types'

export const MIRAS_JOURNAL_POSTS: MirasJournalPost[] = [
  {
    slug: 'saitabat-2026-ilkbahar-hasadi',
    title: 'Saitabat 2026 ilkbahar hasadı',
    excerpt:
      '1.100 metre rakımda kekik ve erken çiçek florasının açtığı ilkbaharın hasat notları.',
    publishedAt: '2026-04-12',
    category: 'Hasat günlüğü',
    body: [
      'Nisanın ikinci haftasında Saitabat yamaçlarında kekik ve erken çiçek kuşağı açıldı. Kovanlar, gece serinliği ve gündüz güneşinin net ayrıldığı 1.100 metre hattında; salgı henüz koyulaşmadan alındı.',
      'Petekler süzüldükten sonra bal cam kavanozlara alındı.',
      'Bu yazı bir hasat notudur; yayımlanan analiz raporları analizler sayfasında yer alır.',
      'İlkbahar seçkisi sınırlıdır. Flora kapandığında o mevsimin kavanozu da kapanır; sonraki damla bir sonraki çiçeklenmeyi bekler.',
    ],
  },
  {
    slug: 'laboratuvar-prolin-olcumu',
    title: 'Laboratuvar notu: prolin, diastaz ve HMF',
    excerpt:
      'Bal analiz raporlarında sık görülen prolin, diastaz ve HMF değerlerinin ne anlama geldiğine dair genel bilgi.',
    publishedAt: '2026-03-08',
    category: 'Bilim',
    body: [
      'Bal analiz raporlarında sık görülen üç parametre prolin, diastaz ve HMF değeridir. Bu yazı genel bilgi içindir; belirli bir ürünün sonucu için ilgili analiz raporuna bakın.',
      'Prolin, balın olgunluğuna dair bir göstergedir. Çok düşük prolin, erken hasat veya sulandırma şüphesini gündeme getirebilir. Diastaz (amilaz) bir enzim göstergesidir; aşırı ısı veya uzun depolama aktiviteyi düşürebilir.',
      'HMF, ısıl işlem veya uzun beklemeyle artabilen bir değerdir; mevzuatta üst sınır tanımlıdır. Raporlarda sonuç ve sınır birlikte okunmalıdır.',
      'Yayımladığımız raporlar (çiçek, kestane ve çam balı için besin değeri analizleri) analizler sayfasındadır; bu raporlarda HMF, prolin ve diastaz değerleri bulunmaz.',
    ],
  },
  ...SEO_BLOG_POSTS.map(withExtraSections),
]

export function getMirasJournalPost(slug: string): MirasJournalPost | undefined {
  const post = MIRAS_JOURNAL_POSTS.find((p) => p.slug === slug)
  if (!post || post.status === 'draft') return undefined
  return post
}

export function listMirasJournalPosts(): MirasJournalPost[] {
  return [...MIRAS_JOURNAL_POSTS].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  )
}

export function listPublishedMirasJournalPosts(): MirasJournalPost[] {
  return listMirasJournalPosts().filter((post) => post.status !== 'draft')
}

export function formatMirasJournalDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`)
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
}
