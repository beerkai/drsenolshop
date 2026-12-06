import Image from 'next/image'
import { H2, P, Eyebrow, FAQItem } from '@/components/StaticContent'
import { BlogParagraph } from '@/lib/blog/inline-links'
import type { BlogSection, MirasJournalPost } from '@/lib/blog/types'

export default function BlogPostBody({ post }: { post: MirasJournalPost }) {
  const sections: BlogSection[] = post.sections?.length
    ? post.sections
    : (post.body?.map((paragraph) => ({ paragraphs: [paragraph] }) satisfies BlogSection) ?? [])

  return (
    <>
      {post.coverImage ? (
        <figure style={{ margin: '0 0 32px' }}>
          <Image
            src={post.coverImage}
            alt={post.coverImageAlt ?? post.title}
            width={1600}
            height={900}
            priority
            sizes="(max-width: 640px) 100vw, 720px"
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
          {post.coverCredit ? (
            <figcaption
              style={{
                marginTop: '8px',
                fontSize: '12px',
                color: 'var(--color-on-surface-variant)',
                fontFamily: 'var(--font-body-md)',
              }}
            >
              Fotoğraf: {post.coverCredit}
              {post.coverLicense ? ` · ${post.coverLicense}` : ''}
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      {sections.map((section, si) => (
        <div key={si}>
          {section.heading ? <H2>{section.heading}</H2> : null}
          {section.paragraphs.map((para, pi) => (
            <P key={pi}>
              <BlogParagraph text={para} />
            </P>
          ))}
          {section.image ? (
            <figure style={{ margin: '24px 0 32px' }}>
              <Image
                src={section.image.src}
                alt={section.image.alt}
                width={1200}
                height={800}
                loading="lazy"
                sizes="(max-width: 640px) 100vw, 720px"
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
              {section.image.credit ? (
                <figcaption
                  style={{
                    marginTop: '8px',
                    fontSize: '12px',
                    color: 'var(--color-on-surface-variant)',
                  }}
                >
                  Fotoğraf: {section.image.credit}
                  {section.image.license ? ` · ${section.image.license}` : ''}
                </figcaption>
              ) : null}
            </figure>
          ) : null}
        </div>
      ))}

      {post.faq?.length ? (
        <>
          <Eyebrow>Sık sorulan sorular</Eyebrow>
          {post.faq.map((item) => (
            <FAQItem key={item.question} question={item.question} answer={item.answer} />
          ))}
        </>
      ) : null}
    </>
  )
}