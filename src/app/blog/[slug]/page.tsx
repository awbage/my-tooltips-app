'use client'

import { useParams } from 'next/navigation'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Header from '../../components/header'
import { getPostBySlug } from '../data'

export default function BlogArticlePage() {
  const params = useParams()
  const slug = typeof params.slug === 'string' ? params.slug : ''
  const post = getPostBySlug(slug)

  if (!post) {
    return (
      <>
        <Header />
        <main style={s.main}>
          <div style={s.notFound}>
            <h1 style={s.notFoundTitle}>Article not found</h1>
            <p style={s.notFoundText}>No article with this address.</p>
            <Link href="/blog" style={s.backLink}>← Back to Blog</Link>
          </div>
        </main>
      </>
    )
  }

  const getCategoryBadgeStyle = (category: string) => {
    const base = { padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 600 as const, textTransform: 'uppercase' as const }
    switch (category) {
      case 'guide': return { ...base, background: '#dbeafe', color: '#1e40af' }
      case 'tutorial': return { ...base, background: '#fce7f3', color: '#be185d' }
      case 'update': return { ...base, background: '#d1fae5', color: '#065f46' }
      case 'seo': return { ...base, background: '#fef3c7', color: '#92400e' }
      default: return { ...base, background: '#f3f4f6', color: '#374151' }
    }
  }

  return (
    <>
      <Header />
      <main style={s.main}>
        <article style={s.article}>
          <Link href="/blog" style={s.backLink}>← Back to Blog</Link>
          <header style={s.header}>
            <span style={getCategoryBadgeStyle(post.category)}>{post.category}</span>
            <h1 style={s.title}>{post.title}</h1>
            <div style={s.meta}>
              <time style={s.date}>
                {new Date(post.publishedAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </time>
              <span style={s.readTime}>{post.readTime} min read</span>
            </div>
            {post.tags.length > 0 && (
              <div style={s.tags}>
                {post.tags.map((tag) => (
                  <span key={tag} style={s.tag}>#{tag}</span>
                ))}
              </div>
            )}
          </header>
          <div style={s.content}>
            {post.content ? (
              <div style={s.contentBody}>
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ children }) => <h2 style={s.h1}>{children}</h2>,
                    h2: ({ children }) => <h3 style={s.h2}>{children}</h3>,
                    h3: ({ children }) => <h4 style={s.h3}>{children}</h4>,
                    p: ({ children }) => <p style={s.p}>{children}</p>,
                    ul: ({ children }) => <ul style={s.ul}>{children}</ul>,
                    ol: ({ children }) => <ol style={s.ol}>{children}</ol>,
                    li: ({ children }) => <li style={s.li}>{children}</li>,
                    strong: ({ children }) => <strong style={s.strong}>{children}</strong>,
                    code: ({ children }) => <code style={s.code}>{children}</code>,
                    pre: ({ children }) => <pre style={s.pre}>{children}</pre>,
                    table: ({ children }) => <table style={s.table}>{children}</table>,
                    th: ({ children }) => <th style={s.th}>{children}</th>,
                    td: ({ children }) => <td style={s.td}>{children}</td>,
                    blockquote: ({ children }) => <blockquote style={s.blockquote}>{children}</blockquote>,
                    a: ({ href, children }) => (
                      <a
                        href={href}
                        style={s.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {children}
                      </a>
                    ),
                    img: ({ src, alt }) => <img src={src} alt={alt ?? ''} style={s.img} />,
                  }}
                >
                  {post.content}
                </ReactMarkdown>
              </div>
            ) : (
              <p style={s.excerpt}>{post.excerpt}</p>
            )}
          </div>
        </article>
      </main>
    </>
  )
}

const s: Record<string, React.CSSProperties> = {
  main: {
    minHeight: 'calc(100vh - 73px)',
    padding: '24px',
    maxWidth: '720px',
    margin: '0 auto',
  },
  notFound: {
    textAlign: 'center',
    padding: '60px 20px',
  },
  notFoundTitle: {
    fontSize: '28px',
    fontWeight: 700,
    marginBottom: '12px',
    color: '#0f172a',
  },
  notFoundText: {
    fontSize: '16px',
    color: '#64748b',
    marginBottom: '24px',
  },
  backLink: {
    display: 'inline-block',
    fontSize: '14px',
    fontWeight: 600,
    color: '#6366f1',
    textDecoration: 'none',
    marginBottom: '32px',
  },
  article: {
    paddingBottom: '60px',
  },
  header: {
    marginBottom: '32px',
  },
  title: {
    fontSize: '36px',
    fontWeight: 700,
    lineHeight: 1.2,
    marginTop: '16px',
    marginBottom: '16px',
    color: '#0f172a',
    letterSpacing: '-0.02em',
  },
  meta: {
    display: 'flex',
    gap: '16px',
    alignItems: 'center',
    marginBottom: '16px',
  },
  date: {
    fontSize: '14px',
    color: '#64748b',
  },
  readTime: {
    fontSize: '14px',
    color: '#94a3b8',
  },
  tags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  tag: {
    fontSize: '12px',
    color: '#6366f1',
    background: '#eef2ff',
    padding: '4px 10px',
    borderRadius: '6px',
    fontWeight: 500,
  },
  content: {
    fontSize: '18px',
    lineHeight: 1.7,
    color: '#334155',
  },
  contentBody: {
    marginTop: 0,
  },
  h1: { fontSize: '24px', fontWeight: 700, marginTop: '28px', marginBottom: '12px', color: '#0f172a' },
  h2: { fontSize: '20px', fontWeight: 700, marginTop: '24px', marginBottom: '10px', color: '#1e293b' },
  h3: { fontSize: '17px', fontWeight: 600, marginTop: '20px', marginBottom: '8px', color: '#334155' },
  p: { margin: '0 0 12px 0' },
  ul: { margin: '0 0 16px 0', paddingLeft: '24px' },
  ol: { margin: '0 0 16px 0', paddingLeft: '24px' },
  li: { marginBottom: '6px' },
  strong: { fontWeight: 700, color: '#0f172a' },
  code: { background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', fontSize: '15px' },
  pre: { background: '#f8fafc', padding: '16px', borderRadius: '8px', overflow: 'auto', margin: '16px 0' },
  table: { width: '100%', borderCollapse: 'collapse', margin: '16px 0', fontSize: '15px' },
  th: { border: '1px solid #e2e8f0', padding: '10px 12px', textAlign: 'left', background: '#f8fafc', fontWeight: 600 },
  td: { border: '1px solid #e2e8f0', padding: '10px 12px' },
  blockquote: { borderLeft: '4px solid #6366f1', paddingLeft: '16px', margin: '16px 0', color: '#64748b', fontStyle: 'italic' },
  link: { color: '#6366f1', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: '2px' },
  img: { maxWidth: '100%', borderRadius: '8px', margin: '16px 0', display: 'block' },
  excerpt: {
    margin: 0,
    color: '#64748b',
  },
}
