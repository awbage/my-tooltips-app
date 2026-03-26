'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Header from '../components/header'
import { blogPosts } from './data'

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  const categories = [
    { id: 'all',      label: 'All Articles', count: blogPosts.length },
    { id: 'guide',    label: 'Guides',       count: blogPosts.filter(p => p.category === 'guide').length },
    { id: 'tutorial', label: 'Tutorials',    count: blogPosts.filter(p => p.category === 'tutorial').length },
    { id: 'update',   label: 'Updates',      count: blogPosts.filter(p => p.category === 'update').length },
    { id: 'seo',      label: 'SEO',          count: blogPosts.filter(p => p.category === 'seo').length },
  ]

  const filteredPosts = blogPosts.filter(post => {
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory
    const matchesSearch = searchQuery === '' ||
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCategory && matchesSearch
  })

  const featuredPosts = blogPosts.filter(p => p.featured).slice(0, 3)

  const categoryLabel: Record<string, string> = {
    guide: 'Guide', tutorial: 'Tutorial', update: 'Update', seo: 'SEO',
  }

  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Mono:wght@300;400;500&family=Instrument+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

        :root {
          --black: #0a0a08;
          --surface: #111110;
          --surface-2: #181815;
          --border: rgba(255,255,255,0.07);
          --gold: #c9a84c;
          --gold-light: #e8c97a;
          --white: #f5f4ef;
          --muted: #6b6a62;
          --text: #d4d2c8;
        }

        html, body {
          background: var(--black);
          color: var(--text);
          font-family: 'Instrument Sans', sans-serif;
          -webkit-font-smoothing: antialiased;
          overflow-x: hidden;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .pu   { animation: fadeUp 0.8s cubic-bezier(0.16,1,0.3,1) both; }
        .pu-1 { animation-delay: 0.05s; }
        .pu-2 { animation-delay: 0.18s; }
        .pu-3 { animation-delay: 0.30s; }

        /* Blog cards */
        .blog-card {
          background: var(--surface);
          border: 1px solid var(--border);
          padding: 32px;
          cursor: pointer;
          transition: border-color 0.25s, transform 0.25s;
          display: flex;
          flex-direction: column;
        }
        .blog-card:hover {
          border-color: rgba(201,168,76,0.25);
          transform: translateY(-2px);
        }

        .featured-card {
          background: var(--surface);
          border: 1px solid var(--border);
          padding: 36px;
          cursor: pointer;
          transition: border-color 0.25s, transform 0.25s;
          display: flex;
          flex-direction: column;
        }
        .featured-card:hover {
          border-color: rgba(201,168,76,0.3);
          transform: translateY(-3px);
        }

        /* Category tabs */
        .cat-tab {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--muted);
          background: transparent;
          border: 1px solid var(--border);
          padding: 8px 18px;
          cursor: pointer;
          transition: border-color 0.2s, color 0.2s, background 0.2s;
          display: flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
        }
        .cat-tab:hover { border-color: rgba(201,168,76,0.3); color: var(--text); }
        .cat-tab.active { border-color: var(--gold); color: var(--gold); background: rgba(201,168,76,0.05); }

        /* Search */
        .blog-search {
          width: 100%;
          background: var(--surface);
          border: 1px solid var(--border);
          color: var(--text);
          font-family: 'Instrument Sans', sans-serif;
          font-size: 14px;
          padding: 14px 48px 14px 20px;
          outline: none;
          transition: border-color 0.2s;
        }
        .blog-search::placeholder { color: var(--muted); }
        .blog-search:focus { border-color: rgba(201,168,76,0.4); }

        /* Category badge on card */
        .cat-badge {
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--gold);
          border: 1px solid rgba(201,168,76,0.3);
          padding: 3px 10px;
          display: inline-block;
        }

        /* Tag */
        .post-tag {
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--muted);
          border: 1px solid var(--border);
          padding: 3px 8px;
        }

        /* Read more link */
        .read-link {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--gold);
          text-decoration: none;
          transition: color 0.2s;
        }
        .read-link:hover { color: var(--gold-light); }

        /* Reset button */
        .reset-btn {
          font-family: 'Instrument Sans', sans-serif;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #0a0a08;
          background: var(--gold);
          border: none;
          padding: 12px 28px;
          cursor: pointer;
          transition: background 0.2s;
        }
        .reset-btn:hover { background: var(--gold-light); }

        /* Newsletter */
        .newsletter-input {
          flex: 1;
          background: var(--surface-2);
          border: 1px solid var(--border);
          color: var(--white);
          font-family: 'Instrument Sans', sans-serif;
          font-size: 14px;
          padding: 13px 20px;
          outline: none;
          transition: border-color 0.2s;
        }
        .newsletter-input::placeholder { color: var(--muted); }
        .newsletter-input:focus { border-color: rgba(201,168,76,0.4); }

        .newsletter-btn {
          font-family: 'Instrument Sans', sans-serif;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #0a0a08;
          background: var(--gold);
          border: none;
          padding: 13px 28px;
          cursor: pointer;
          transition: background 0.2s;
          white-space: nowrap;
        }
        .newsletter-btn:hover { background: var(--gold-light); }

        /* Footer link hover */
        .footer-link {
          color: var(--muted);
          text-decoration: none;
          font-size: 13px;
          transition: color 0.2s;
        }
        .footer-link:hover { color: var(--white); }

        @media (max-width: 900px) {
          .featured-grid { grid-template-columns: 1fr !important; }
          .blog-grid     { grid-template-columns: 1fr !important; }
          .cat-tabs      { flex-wrap: wrap !important; }
          .newsletter-row { flex-direction: column !important; }
        }
        @media (max-width: 600px) {
          .hero-title { font-size: 40px !important; }
          .footer-inner { flex-direction: column !important; gap: 32px !important; }
        }
      `}</style>

      <Header />

      {/* ── HERO ── */}
      <section style={{
        background: 'var(--black)',
        borderBottom: '1px solid var(--border)',
        padding: '100px 60px 72px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* grid texture */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
        }} />

        <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div className="pu pu-1" style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '10px',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: 'var(--gold)',
            marginBottom: '20px',
          }}>Knowledge base</div>

          <h1 className="pu pu-1 hero-title" style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '64px',
            fontWeight: 300,
            lineHeight: 1.05,
            color: 'var(--white)',
            letterSpacing: '-0.01em',
            marginBottom: '16px',
          }}>Blog &amp; Documentation</h1>

          <p className="pu pu-2" style={{
            fontSize: '15px',
            color: 'var(--muted)',
            lineHeight: 1.7,
            maxWidth: '480px',
            marginBottom: '40px',
          }}>
            Guides, tutorials, and best practices for getting the most out of iClarus.
          </p>

          {/* Search */}
          <div className="pu pu-2" style={{ position: 'relative', maxWidth: '560px' }}>
            <input
              type="text"
              placeholder="Search articles, guides, tutorials..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="blog-search"
            />
            <span style={{
              position: 'absolute',
              right: '16px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--muted)',
              pointerEvents: 'none',
              fontSize: '14px',
            }}>⌕</span>
          </div>
        </div>
      </section>

      {/* ── FEATURED ── */}
      {searchQuery === '' && selectedCategory === 'all' && (
        <section style={{
          padding: '80px 60px',
          background: 'var(--surface)',
          borderBottom: '1px solid var(--border)',
        }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: '10px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: 'var(--gold)',
              marginBottom: '32px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}>
              Featured articles
              <span style={{ display: 'block', width: '40px', height: '1px', background: 'var(--gold)', opacity: 0.4 }} />
            </div>

            <div className="featured-grid" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '2px',
            }}>
              {featuredPosts.map(post => (
                <article
                  key={post.id}
                  className="featured-card"
                  onClick={() => router.push(`/blog/${post.slug}`)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <span className="cat-badge">{categoryLabel[post.category] ?? post.category}</span>
                    <span style={{
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '9px',
                      letterSpacing: '0.1em',
                      color: 'var(--muted)',
                      textTransform: 'uppercase',
                    }}>{post.readTime} min read</span>
                  </div>

                  <h3 style={{
                    fontFamily: 'Cormorant Garamond, serif',
                    fontSize: '22px',
                    fontWeight: 400,
                    lineHeight: 1.25,
                    color: 'var(--white)',
                    marginBottom: '12px',
                  }}>{post.title}</h3>

                  <p style={{
                    fontSize: '13px',
                    lineHeight: 1.7,
                    color: 'var(--muted)',
                    marginBottom: '28px',
                    flex: 1,
                  }}>{post.excerpt}</p>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderTop: '1px solid var(--border)',
                    paddingTop: '20px',
                  }}>
                    <time style={{
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '9px',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: 'var(--muted)',
                    }}>
                      {new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </time>
                    <Link href={`/blog/${post.slug}`} className="read-link">Read article →</Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── ALL POSTS ── */}
      <section style={{
        padding: '72px 60px 100px',
        background: 'var(--black)',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

          {/* Category tabs */}
          <div className="cat-tabs" style={{ display: 'flex', gap: '4px', marginBottom: '40px', flexWrap: 'wrap' }}>
            {categories.map(cat => (
              <button
                key={cat.id}
                className={`cat-tab${selectedCategory === cat.id ? ' active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.label}
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '9px',
                  color: 'var(--muted)',
                  borderLeft: '1px solid var(--border)',
                  paddingLeft: '8px',
                }}>{cat.count}</span>
              </button>
            ))}
          </div>

          {/* Results count */}
          <div style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '10px',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--muted)',
            marginBottom: '24px',
          }}>
            {filteredPosts.length} article{filteredPosts.length !== 1 ? 's' : ''}
            {searchQuery && ` matching "${searchQuery}"`}
          </div>

          {/* Grid */}
          {filteredPosts.length > 0 ? (
            <div className="blog-grid" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '2px',
            }}>
              {filteredPosts.map(post => (
                <article
                  key={post.id}
                  className="blog-card"
                  onClick={() => router.push(`/blog/${post.slug}`)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <span className="cat-badge">{categoryLabel[post.category] ?? post.category}</span>
                    <span style={{
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '9px',
                      letterSpacing: '0.1em',
                      color: 'var(--muted)',
                      textTransform: 'uppercase',
                    }}>{post.readTime} min read</span>
                  </div>

                  <h3 style={{
                    fontFamily: 'Cormorant Garamond, serif',
                    fontSize: '20px',
                    fontWeight: 400,
                    lineHeight: 1.3,
                    color: 'var(--white)',
                    marginBottom: '10px',
                  }}>
                    <Link href={`/blog/${post.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {post.title}
                    </Link>
                  </h3>

                  <p style={{
                    fontSize: '13px',
                    lineHeight: 1.7,
                    color: 'var(--muted)',
                    marginBottom: '20px',
                    flex: 1,
                  }}>{post.excerpt}</p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
                    {post.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="post-tag">#{tag}</span>
                    ))}
                  </div>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderTop: '1px solid var(--border)',
                    paddingTop: '16px',
                    marginTop: 'auto',
                  }}>
                    <time style={{
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '9px',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: 'var(--muted)',
                    }}>
                      {new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </time>
                    <Link href={`/blog/${post.slug}`} className="read-link">Read more →</Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '100px 20px' }}>
              <div style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '48px',
                fontWeight: 300,
                color: 'var(--border)',
                marginBottom: '20px',
              }}>∅</div>
              <h3 style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '28px',
                fontWeight: 300,
                color: 'var(--white)',
                marginBottom: '12px',
              }}>No articles found</h3>
              <p style={{ fontSize: '14px', color: 'var(--muted)', marginBottom: '32px' }}>
                Try adjusting your search or category filter
              </p>
              <button
                className="reset-btn"
                onClick={() => { setSearchQuery(''); setSelectedCategory('all') }}
              >Reset filters</button>
            </div>
          )}
        </div>
      </section>

      {/* ── NEWSLETTER ── */}
      <section style={{
        padding: '100px 60px',
        background: 'var(--surface)',
        borderTop: '1px solid var(--border)',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.012) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.012) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }} />
        <div style={{ maxWidth: '560px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '10px',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: 'var(--gold)',
            marginBottom: '20px',
          }}>Stay updated</div>

          <h2 style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '48px',
            fontWeight: 300,
            color: 'var(--white)',
            lineHeight: 1.1,
            marginBottom: '16px',
          }}>Never miss an update</h2>

          <p style={{
            fontSize: '14px',
            color: 'var(--muted)',
            lineHeight: 1.7,
            marginBottom: '36px',
          }}>
            Get new tutorials, guides, and product updates delivered to your inbox.
          </p>

          <div className="newsletter-row" style={{ display: 'flex', gap: '2px', marginBottom: '16px' }}>
            <input
              type="email"
              placeholder="Enter your email"
              className="newsletter-input"
            />
            <button className="newsletter-btn">Subscribe</button>
          </div>

          <p style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '9px',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--muted)',
          }}>No spam · Unsubscribe anytime · 2–3× per month</p>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{
        padding: '56px 60px 32px',
        background: 'var(--surface)',
        borderTop: '1px solid var(--border)',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div className="footer-inner" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '40px',
          }}>
            <div>
              <div style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '20px',
                fontWeight: 400,
                color: 'var(--white)',
                marginBottom: '6px',
              }}>iClarus</div>
              <p style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '10px',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
              }}>Contextual help for modern products</p>
            </div>

            <div style={{ display: 'flex', gap: '32px' }}>
              {[
                { label: 'Home', href: '/' },
                { label: 'Blog', href: '/blog' },
                { label: 'Documentation', href: '#' },
                { label: 'Privacy', href: '#' },
              ].map(link => (
                <a key={link.label} href={link.href} className="footer-link">{link.label}</a>
              ))}
            </div>
          </div>

          <div style={{
            borderTop: '1px solid var(--border)',
            paddingTop: '24px',
            fontFamily: 'DM Mono, monospace',
            fontSize: '10px',
            letterSpacing: '0.08em',
            color: 'var(--muted)',
            textAlign: 'center',
          }}>
            © 2026 iClarus. All rights reserved.
          </div>
        </div>
      </footer>
    </>
  )
}