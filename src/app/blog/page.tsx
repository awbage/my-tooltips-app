'use client'

import { useEffect, useState } from 'react'
import Header from '../components/header'
import { createClient } from '../lib/supabase'

// Типы для статей блога
interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  category: 'guide' | 'tutorial' | 'update' | 'seo'
  readTime: number
  publishedAt: string
  updatedAt?: string
  tags: string[]
  featured: boolean
}

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const supabase = createClient()

  // Демо-данные для блога (в реальности это будет из базы данных)
  const blogPosts: BlogPost[] = [
    {
      id: '1',
      title: 'Getting Started with iClarus: Complete Setup Guide',
      slug: 'getting-started-complete-guide',
      excerpt: 'Learn how to add tooltips to your website in under 5 minutes. Step-by-step guide from installation to your first tooltip.',
      content: '',
      category: 'guide',
      readTime: 5,
      publishedAt: '2025-01-15',
      tags: ['setup', 'beginner', 'getting-started'],
      featured: true,
    },
    {
      id: '2',
      title: 'Advanced Tooltip Positioning: Tips & Best Practices',
      slug: 'advanced-tooltip-positioning',
      excerpt: 'Master tooltip placement with smart positioning strategies. Learn when to use top, bottom, left, or right placement for optimal UX.',
      content: '',
      category: 'tutorial',
      readTime: 8,
      publishedAt: '2025-01-12',
      tags: ['advanced', 'ux', 'positioning'],
      featured: true,
    },
    {
      id: '3',
      title: 'How to Reduce Support Tickets with Contextual Help',
      slug: 'reduce-support-tickets-contextual-help',
      excerpt: 'Real-world case study: How companies cut support requests by 80% using in-app tooltips instead of external documentation.',
      content: '',
      category: 'guide',
      readTime: 6,
      publishedAt: '2025-01-10',
      tags: ['support', 'case-study', 'roi'],
      featured: false,
    },
    {
      id: '4',
      title: 'Using the Chrome Extension: Point & Click Setup',
      slug: 'chrome-extension-guide',
      excerpt: 'Complete walkthrough of the iClarus Chrome extension. Add tooltips without touching code using our visual editor.',
      content: '',
      category: 'tutorial',
      readTime: 7,
      publishedAt: '2025-01-08',
      tags: ['chrome-extension', 'tutorial', 'no-code'],
      featured: true,
    },
    {
      id: '5',
      title: 'What\'s New: January 2025 Product Updates',
      slug: 'january-2025-updates',
      excerpt: 'New features released this month: Smart positioning improvements, mobile optimization, and faster SDK loading.',
      content: '',
      category: 'update',
      readTime: 3,
      publishedAt: '2025-01-05',
      tags: ['updates', 'features', 'changelog'],
      featured: false,
    },
    {
      id: '6',
      title: 'SEO Guide: Improving User Engagement with Tooltips',
      slug: 'seo-user-engagement-tooltips',
      excerpt: 'How contextual help improves time-on-page, reduces bounce rate, and signals quality to search engines.',
      content: '',
      category: 'seo',
      readTime: 10,
      publishedAt: '2025-01-03',
      tags: ['seo', 'engagement', 'analytics'],
      featured: false,
    },
    {
      id: '7',
      title: 'Tooltip Writing Best Practices: Clear & Concise Help',
      slug: 'tooltip-writing-best-practices',
      excerpt: 'Write tooltips that users actually read. Learn the art of concise, helpful microcopy that guides without overwhelming.',
      content: '',
      category: 'guide',
      readTime: 6,
      publishedAt: '2024-12-28',
      tags: ['copywriting', 'ux-writing', 'best-practices'],
      featured: false,
    },
    {
      id: '8',
      title: 'Integrating iClarus with WordPress & Webflow',
      slug: 'wordpress-webflow-integration',
      excerpt: 'Platform-specific integration guides for WordPress, Webflow, and other popular website builders.',
      content: '',
      category: 'tutorial',
      readTime: 9,
      publishedAt: '2024-12-25',
      tags: ['wordpress', 'webflow', 'integration'],
      featured: false,
    },
  ]

  const categories = [
    { id: 'all', label: 'All Articles', count: blogPosts.length },
    { id: 'guide', label: 'Guides', count: blogPosts.filter(p => p.category === 'guide').length },
    { id: 'tutorial', label: 'Tutorials', count: blogPosts.filter(p => p.category === 'tutorial').length },
    { id: 'update', label: 'Updates', count: blogPosts.filter(p => p.category === 'update').length },
    { id: 'seo', label: 'SEO', count: blogPosts.filter(p => p.category === 'seo').length },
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

  const getCategoryBadgeStyle = (category: string) => {
    const baseStyle = {
      padding: '4px 12px',
      borderRadius: '6px',
      fontSize: '12px',
      fontWeight: '600' as const,
      textTransform: 'uppercase' as const,
      letterSpacing: '0.05em',
    }

    switch(category) {
      case 'guide':
        return { ...baseStyle, background: '#dbeafe', color: '#1e40af' }
      case 'tutorial':
        return { ...baseStyle, background: '#fce7f3', color: '#be185d' }
      case 'update':
        return { ...baseStyle, background: '#d1fae5', color: '#065f46' }
      case 'seo':
        return { ...baseStyle, background: '#fef3c7', color: '#92400e' }
      default:
        return { ...baseStyle, background: '#f3f4f6', color: '#374151' }
    }
  }

  return (
    <>
      <style jsx global>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        html, body {
          overflow-x: hidden;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        @media (max-width: 768px) {
          .blog-grid {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }

          .featured-grid {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }

          .blog-header-content {
            padding: 60px 20px 40px !important;
          }

          .category-tabs {
            flex-wrap: wrap !important;
            gap: 8px !important;
          }

          .search-bar {
            width: 100% !important;
          }
        }
      `}</style>

      <Header />

      {/* HERO / HEADER */}
      <section style={s.blogHeader}>
        <div style={s.blogHeaderContent} className="blog-header-content">
          <div style={s.blogBadge}>📚 Knowledge Base</div>
          <h1 style={s.blogTitle}>Blog & Documentation</h1>
          <p style={s.blogSubtitle}>
            Guides, tutorials, and best practices for getting the most out of iClarus
          </p>

          {/* SEARCH */}
          <div style={s.searchContainer}>
            <input
              type="text"
              placeholder="Search articles, guides, tutorials..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={s.searchInput}
              className="search-bar"
            />
            <span style={s.searchIcon}>🔍</span>
          </div>
        </div>
      </section>

      {/* FEATURED POSTS */}
      {searchQuery === '' && selectedCategory === 'all' && (
        <section style={s.featuredSection}>
          <div style={s.container}>
            <h2 style={s.sectionTitle}>Featured Articles</h2>
            <div style={s.featuredGrid} className="featured-grid">
              {featuredPosts.map(post => (
                <article key={post.id} style={s.featuredCard}>
                  <div style={s.featuredCardHeader}>
                    <span style={getCategoryBadgeStyle(post.category)}>
                      {post.category}
                    </span>
                    <span style={s.readTime}>{post.readTime} min read</span>
                  </div>
                  <h3 style={s.featuredCardTitle}>{post.title}</h3>
                  <p style={s.featuredCardExcerpt}>{post.excerpt}</p>
                  <div style={s.featuredCardFooter}>
                    <time style={s.publishDate}>
                      {new Date(post.publishedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </time>
                    <a href={`/blog/${post.slug}`} style={s.readMoreLink}>
                      Read article →
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* MAIN CONTENT */}
      <section style={s.mainSection}>
        <div style={s.container}>
          {/* CATEGORY TABS */}
          <div style={s.categoryTabs} className="category-tabs">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                style={{
                  ...s.categoryTab,
                  ...(selectedCategory === cat.id ? s.categoryTabActive : {})
                }}
              >
                {cat.label}
                <span style={s.categoryCount}>{cat.count}</span>
              </button>
            ))}
          </div>

          {/* RESULTS COUNT */}
          <div style={s.resultsHeader}>
            <p style={s.resultsCount}>
              {filteredPosts.length} article{filteredPosts.length !== 1 ? 's' : ''}
              {searchQuery && ` matching "${searchQuery}"`}
            </p>
          </div>

          {/* BLOG GRID */}
          {filteredPosts.length > 0 ? (
            <div style={s.blogGrid} className="blog-grid">
              {filteredPosts.map(post => (
                <article key={post.id} style={s.blogCard}>
                  <div style={s.blogCardHeader}>
                    <span style={getCategoryBadgeStyle(post.category)}>
                      {post.category}
                    </span>
                    <span style={s.readTime}>{post.readTime} min read</span>
                  </div>

                  <h3 style={s.blogCardTitle}>
                    <a href={`/blog/${post.slug}`} style={s.blogCardTitleLink}>
                      {post.title}
                    </a>
                  </h3>

                  <p style={s.blogCardExcerpt}>{post.excerpt}</p>

                  <div style={s.blogCardTags}>
                    {post.tags.slice(0, 3).map(tag => (
                      <span key={tag} style={s.tag}>#{tag}</span>
                    ))}
                  </div>

                  <div style={s.blogCardFooter}>
                    <time style={s.publishDate}>
                      {new Date(post.publishedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </time>
                    <a href={`/blog/${post.slug}`} style={s.readMoreLink}>
                      Read more →
                    </a>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div style={s.emptyState}>
              <div style={s.emptyIcon}>🔍</div>
              <h3 style={s.emptyTitle}>No articles found</h3>
              <p style={s.emptyText}>
                Try adjusting your search or category filter
              </p>
              <button 
                onClick={() => {
                  setSearchQuery('')
                  setSelectedCategory('all')
                }}
                style={s.resetButton}
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* NEWSLETTER / CTA */}
      <section style={s.ctaSection}>
        <div style={s.ctaContent}>
          <h2 style={s.ctaTitle}>Stay updated</h2>
          <p style={s.ctaSubtitle}>
            Get new tutorials, guides, and product updates delivered to your inbox
          </p>
          <div style={s.newsletterForm}>
            <input
              type="email"
              placeholder="Enter your email"
              style={s.newsletterInput}
            />
            <button style={s.newsletterButton}>Subscribe</button>
          </div>
          <p style={s.ctaNote}>
            No spam. Unsubscribe anytime. Updates 2-3x per month.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={s.footer}>
        <div style={s.container}>
          <div style={s.footerContent}>
            <div style={s.footerBrand}>
              <strong>iClarus</strong>
              <p style={s.footerTagline}>Contextual help for modern products</p>
            </div>
            <div style={s.footerLinks}>
              <a href="/" style={s.footerLink}>Home</a>
              <a href="/blog" style={s.footerLink}>Blog</a>
              <a href="#" style={s.footerLink}>Documentation</a>
              <a href="#" style={s.footerLink}>Privacy</a>
            </div>
          </div>
          <div style={s.footerCopyright}>
            © 2025 iClarus. All rights reserved.
          </div>
        </div>
      </footer>
    </>
  )
}

const s = {
  // BLOG HEADER
  blogHeader: {
    background: 'linear-gradient(180deg, #f8f9ff 0%, #ffffff 100%)',
    borderBottom: '1px solid #e5e7eb',
  },
  blogHeaderContent: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '100px 20px 60px',
    textAlign: 'center' as const,
  },
  blogBadge: {
    display: 'inline-block',
    background: '#f0f4ff',
    border: '1px solid #e0e7ff',
    borderRadius: '100px',
    padding: '6px 16px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#4f46e5',
    marginBottom: '20px',
  },
  blogTitle: {
    fontSize: '48px',
    fontWeight: 700,
    lineHeight: 1.2,
    marginBottom: '16px',
    color: '#0f172a',
    letterSpacing: '-0.02em',
  },
  blogSubtitle: {
    fontSize: '18px',
    lineHeight: 1.6,
    color: '#64748b',
    marginBottom: '40px',
  },

  // SEARCH
  searchContainer: {
    position: 'relative' as const,
    maxWidth: '600px',
    margin: '0 auto',
  },
  searchInput: {
    width: '100%',
    padding: '16px 48px 16px 20px',
    fontSize: '15px',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    outline: 'none',
    transition: 'border-color 0.2s',
    background: 'white',
  },
  searchIcon: {
    position: 'absolute' as const,
    right: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '18px',
    pointerEvents: 'none' as const,
  },

  // FEATURED SECTION
  featuredSection: {
    padding: '80px 20px',
    background: 'white',
  },
  sectionTitle: {
    fontSize: '28px',
    fontWeight: 700,
    marginBottom: '32px',
    color: '#0f172a',
  },
  featuredGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '24px',
  },
  featuredCard: {
    padding: '28px',
    background: '#f8fafc',
    borderRadius: '12px',
    border: '2px solid #e5e7eb',
    transition: 'all 0.2s',
    cursor: 'pointer',
  },
  featuredCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  readTime: {
    fontSize: '13px',
    color: '#94a3b8',
  },
  featuredCardTitle: {
    fontSize: '20px',
    fontWeight: 700,
    lineHeight: 1.3,
    marginBottom: '12px',
    color: '#0f172a',
  },
  featuredCardExcerpt: {
    fontSize: '14px',
    lineHeight: 1.6,
    color: '#64748b',
    marginBottom: '20px',
  },
  featuredCardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '16px',
    borderTop: '1px solid #e5e7eb',
  },
  publishDate: {
    fontSize: '13px',
    color: '#94a3b8',
  },
  readMoreLink: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#6366f1',
    textDecoration: 'none',
    transition: 'color 0.2s',
  },

  // MAIN SECTION
  mainSection: {
    padding: '60px 20px 80px',
    background: 'white',
  },

  // CATEGORY TABS
  categoryTabs: {
    display: 'flex',
    gap: '12px',
    marginBottom: '32px',
    overflowX: 'auto' as const,
    paddingBottom: '4px',
  },
  categoryTab: {
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: 600,
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    background: 'white',
    color: '#64748b',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    whiteSpace: 'nowrap' as const,
  },
  categoryTabActive: {
    borderColor: '#6366f1',
    background: '#eef2ff',
    color: '#4f46e5',
  },
  categoryCount: {
    fontSize: '12px',
    padding: '2px 8px',
    borderRadius: '10px',
    background: '#f1f5f9',
    color: '#64748b',
  },

  // RESULTS
  resultsHeader: {
    marginBottom: '24px',
  },
  resultsCount: {
    fontSize: '14px',
    color: '#64748b',
  },

  // BLOG GRID
  blogGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '28px',
  },
  blogCard: {
    padding: '24px',
    background: 'white',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    transition: 'all 0.2s',
  },
  blogCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  blogCardTitle: {
    fontSize: '18px',
    fontWeight: 700,
    lineHeight: 1.4,
    marginBottom: '12px',
    color: '#0f172a',
  },
  blogCardTitleLink: {
    color: 'inherit',
    textDecoration: 'none',
    transition: 'color 0.2s',
  },
  blogCardExcerpt: {
    fontSize: '14px',
    lineHeight: 1.6,
    color: '#64748b',
    marginBottom: '16px',
  },
  blogCardTags: {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: '8px',
    marginBottom: '16px',
  },
  tag: {
    fontSize: '12px',
    color: '#6366f1',
    background: '#eef2ff',
    padding: '4px 10px',
    borderRadius: '6px',
    fontWeight: 500,
  },
  blogCardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '16px',
    borderTop: '1px solid #f1f5f9',
  },

  // EMPTY STATE
  emptyState: {
    textAlign: 'center' as const,
    padding: '80px 20px',
  },
  emptyIcon: {
    fontSize: '64px',
    marginBottom: '20px',
  },
  emptyTitle: {
    fontSize: '24px',
    fontWeight: 700,
    marginBottom: '12px',
    color: '#0f172a',
  },
  emptyText: {
    fontSize: '16px',
    color: '#64748b',
    marginBottom: '24px',
  },
  resetButton: {
    padding: '12px 24px',
    fontSize: '14px',
    fontWeight: 600,
    background: '#6366f1',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'background 0.2s',
  },

  // CTA / NEWSLETTER
  ctaSection: {
    padding: '80px 20px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    textAlign: 'center' as const,
  },
  ctaContent: {
    maxWidth: '600px',
    margin: '0 auto',
  },
  ctaTitle: {
    fontSize: '36px',
    fontWeight: 700,
    color: 'white',
    marginBottom: '12px',
  },
  ctaSubtitle: {
    fontSize: '18px',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: '32px',
  },
  newsletterForm: {
    display: 'flex',
    gap: '12px',
    maxWidth: '500px',
    margin: '0 auto 16px',
  },
  newsletterInput: {
    flex: 1,
    padding: '14px 20px',
    fontSize: '15px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderRadius: '10px',
    outline: 'none',
    background: 'rgba(255,255,255,0.1)',
    color: 'white',
  },
  newsletterButton: {
    padding: '14px 28px',
    fontSize: '15px',
    fontWeight: 600,
    background: 'white',
    color: '#6366f1',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
  ctaNote: {
    fontSize: '13px',
    color: 'rgba(255,255,255,0.8)',
  },

  // FOOTER
  footer: {
    padding: '48px 20px 24px',
    background: '#0f172a',
    color: 'white',
  },
  footerContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    maxWidth: '1200px',
    margin: '0 auto 24px',
  },
  footerBrand: {},
  footerTagline: {
    fontSize: '13px',
    color: '#94a3b8',
    marginTop: '6px',
  },
  footerLinks: {
    display: 'flex',
    gap: '24px',
  },
  footerLink: {
    color: '#cbd5e1',
    textDecoration: 'none',
    fontSize: '13px',
    transition: 'color 0.2s',
  },
  footerCopyright: {
    textAlign: 'center' as const,
    fontSize: '12px',
    color: '#64748b',
    paddingTop: '24px',
    borderTop: '1px solid #1e293b',
    maxWidth: '1200px',
    margin: '0 auto',
  },

  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 20px',
  },
}