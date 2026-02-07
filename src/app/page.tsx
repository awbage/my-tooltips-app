'use client'

import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import Header from './components/header'
import AuthButton from './components/AuthButton'
import { colors } from './styles/shared'
import { createClient } from './lib/supabase'

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null)
  const [loadingUser, setLoadingUser] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoadingUser(false)
    }

    checkUser()
  }, [supabase])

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
          .screenshot-grid {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
          
          .feature-grid {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }

          .stats-grid {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }

          .reviews-grid {
            grid-template-columns: 1fr !important;
          }

          .problem-grid {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
          }

          .social-proof {
            flex-direction: column !important;
            gap: 24px !important;
            padding: 24px !important;
          }

          .stat-divider {
            display: none !important;
          }

          .footer-content {
            flex-direction: column !important;
            gap: 32px !important;
            text-align: center !important;
          }

          .footer-links {
            flex-direction: column !important;
            gap: 16px !important;
          }

          .step-card {
            flex-direction: column !important;
            padding: 24px !important;
            gap: 20px !important;
          }

          .demo-grid-mobile {
            padding: 0 !important;
          }
        }

        @media (max-width: 480px) {
          h1 {
            font-size: 32px !important;
            line-height: 1.2 !important;
          }

          h2 {
            font-size: 24px !important;
            line-height: 1.3 !important;
          }

          .hero-subtitle-mobile {
            font-size: 16px !important;
          }

          .hero-cta {
            width: 100% !important;
          }
        }
      `}</style>

      <Header />

      {/* HERO SECTION */}
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <div style={styles.badge}>
            ✨ Ship contextual help in minutes
          </div>
          
          <h1 style={styles.heroTitle}>
            Enterprise-quality onboarding at startup-friendly prices.
          </h1>

          <p style={{...styles.heroSubtitle}} className="hero-subtitle-mobile">
            Add guided explanations exactly where users need them. No code changes, no engineering tickets. Just better onboarding and fewer support questions.
          </p>

          {!loadingUser && !user && (
            <div style={styles.heroCTA} className="hero-cta">
              <AuthButton />
              <a href="#demo" style={styles.secondaryButton}>
                See how it works →
              </a>
            </div>
          )}

          <div style={styles.socialProof} className="social-proof">
            <div style={styles.statItem}>
              <div style={styles.statNumber}>80%</div>
              <div style={styles.statLabel}>Less support tickets</div>
            </div>
            <div style={styles.statDivider} className="stat-divider"></div>
            <div style={styles.statItem}>
              <div style={styles.statNumber}>5 min</div>
              <div style={styles.statLabel}>To first tooltip</div>
            </div>
            <div style={styles.statDivider} className="stat-divider"></div>
            <div style={styles.statItem}>
              <div style={styles.statNumber}>Zero</div>
              <div style={styles.statLabel}>Code changes needed</div>
            </div>
          </div>
        </div>
      </section>

      {/* DEMO SECTION */}
      <section style={styles.demoSection} id="demo">
        <div style={styles.container} className="demo-grid-mobile">
          <p style={styles.demoSectionLabel}>This is how it looks to your users:</p>
          <div style={styles.demoGrid} className="screenshot-grid">
            <div style={styles.screenshot}>
              <img src="/ssleft.png" alt="Tooltip example" style={styles.screenshotImg} />
            </div>
            <div style={styles.screenshotMain}>
              <img src="/ssright.png" alt="Main demo" style={styles.screenshotImg} />
            </div>
            <div style={styles.screenshot}>
              <img src="/ssmid.png" alt="Configuration" style={styles.screenshotImg} />
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM → SOLUTION */}
      <section style={styles.problemSection}>
        <div style={styles.container}>
          <div style={styles.problemGrid} className="problem-grid">
            <div style={styles.problemSide}>
              <div style={styles.problemLabel}>The Problem</div>
              <h2 style={styles.problemTitle}>
                Users get stuck. You send them docs.
              </h2>
              <ul style={styles.problemList}>
                <li>Support tickets pile up asking "How do I...?"</li>
                <li>Onboarding videos go unwatched</li>
                <li>Users abandon features they don't understand</li>
                <li>Documentation sits in another tab, unused</li>
              </ul>
            </div>

            <div style={styles.solutionSide}>
              <div style={styles.solutionLabel}>The Solution</div>
              <h2 style={styles.solutionTitle}>
                Explain it right where they need it.
              </h2>
              <ul style={styles.solutionList}>
                <li>✓ Tooltips appear on hover, right in context</li>
                <li>✓ Update explanations without touching code</li>
                <li>✓ Works on any page, any element</li>
                <li>✓ Users learn by doing, not by reading docs</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES → OUTCOMES */}
      <section style={styles.featuresSection}>
        <div style={styles.container}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Everything you need to guide users</h2>
            <p style={styles.sectionSubtitle}>
              Tooltips, onboarding tours, and announcements — all in one place
            </p>
          </div>

          <div style={styles.featureGrid} className="feature-grid">
            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>💬</div>
              <h3 style={styles.featureTitle}>Tooltips</h3>
              <p style={styles.featureDescription}>
                Contextual hints on hover or click. Explain buttons, icons, form fields - right where users look.
              </p>
              <div style={styles.featureOutcome}>
                → Instant answers, fewer &quot;how do I…?&quot; tickets
              </div>
            </div>

            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>🧭</div>
              <h3 style={styles.featureTitle}>Onboarding tours</h3>
              <p style={styles.featureDescription}>
                Step-by-step tours that guide users through your product. Trigger on load, when elements appear, or manually.
              </p>
              <div style={styles.featureOutcome}>
                → New users productive same day
              </div>
            </div>

            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>📢</div>
              <h3 style={styles.featureTitle}>Announcements</h3>
              <p style={styles.featureDescription}>
                Banners for new features, updates, and announcements.
              </p>
              <div style={styles.featureOutcome}>
                → Reach users without cluttering the UI
              </div>
            </div>

            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>🎯</div>
              <h3 style={styles.featureTitle}>Point & click editor</h3>
              <p style={styles.featureDescription}>
                Create tooltips, flows, and banners in the Chrome extension. Click any element - no code, no selectors.
              </p>
              <div style={styles.featureOutcome}>
                → Launch in 5 minutes, not 5 days
              </div>
            </div>

            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>⚡</div>
              <h3 style={styles.featureTitle}>Instant updates</h3>
              <p style={styles.featureDescription}>
                Change text, steps, or triggers and see it live. No deployments, no engineering tickets.
              </p>
              <div style={styles.featureOutcome}>
                → Fix unclear help in seconds
              </div>
            </div>

            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>📱</div>
              <h3 style={styles.featureTitle}>Works everywhere</h3>
              <p style={styles.featureDescription}>
                One line of code. WordPress, Webflow, custom apps, internal tools. Lightweight SDK.
              </p>
              <div style={styles.featureOutcome}>
                → Add guidance to any page you own
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={styles.howSection}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>Get started in 3 simple steps</h2>

          <div style={styles.stepsContainer}>
            <div style={styles.stepCard} className="step-card">
              <div style={styles.stepNumber}>1</div>
              <div style={styles.stepContent}>
                <h3 style={styles.stepTitle}>Add one line of code</h3>
                <p style={styles.stepText}>
                  Copy-paste our script tag into your site. Takes 30 seconds.
                </p>
                <div style={styles.codePreview}>
                  <code style={styles.code}>
                    {`<script src="https://sdk-seven.vercel.app/sdk.js?id={YOUR_ID}"></script>`}
                  </code>
                </div>
              </div>
            </div>

            <div style={styles.stepCard} className="step-card">
              <div style={styles.stepNumber}>2</div>
              <div style={styles.stepContent}>
                <h3 style={styles.stepTitle}>Click elements & add tooltips</h3>
                <p style={styles.stepText}>
                  Use our Chrome extension to click any element and write helpful explanations or use our admin panel (advanced).
                </p>
                <div style={styles.stepVisual}>
                  <img src="/ssbotleft.png" alt="Extension demo" style={styles.stepImg} />
                </div>
              </div>
            </div>

            <div style={styles.stepCard} className="step-card">
              <div style={styles.stepNumber}>3</div>
              <div style={styles.stepContent}>
                <h3 style={styles.stepTitle}>Users see help instantly</h3>
                <p style={styles.stepText}>
                  Tooltips appear automatically. Update them anytime without touching code.
                </p>
                <div style={styles.stepVisual}>
                  <img src="/ssbotright.png" alt="Live tooltip" style={styles.stepImg} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS & SOCIAL PROOF */}
      <section style={styles.testimonialSection}>
        <div style={styles.container}>
          <div style={styles.statsGrid} className="stats-grid">
            <div style={styles.statCard}>
              <div style={styles.statBig}>15 min</div>
              <div style={styles.statText}>Average setup time</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statBig}>Zero</div>
              <div style={styles.statText}>Engineering resources needed</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statBig}>4.9★</div>
              <div style={styles.statText}>Average user rating</div>
            </div>
          </div>

          <h3 style={styles.reviewsTitle}>What people say</h3>
          <div style={styles.reviewsGrid} className="reviews-grid">
            <div style={styles.reviewCard}>
              <p style={styles.reviewText}>We added tooltips to our billing section last month. Support tickets for &quot;how do I cancel&quot; dropped from 15/week to like 2. Worth every penny.</p>
              <div style={styles.reviewAuthor}><strong>Jamie M.</strong> · Strand</div>
            </div>
            <div style={styles.reviewCard}>
              <p style={styles.reviewText}>Setup was quick, maybe 20 min. Our dev didn&apos;t have to touch anything which is a win. Only thing I wish there was a dark mode for the editor but honestly it&apos;s fine. Does the job.</p>
              <div style={styles.reviewAuthor}><strong>Chris B.</strong> · FlowForge</div>
            </div>
            <div style={styles.reviewCard}>
              <p style={styles.reviewText}>Tried building docs, nobody read them. Users just figure things out now.</p>
              <div style={styles.reviewAuthor}><strong>Nina R.</strong> · Cove Systems</div>
            </div>
            <div style={styles.reviewCard}>
              <p style={styles.reviewText}>Using it for our internal dashboard. Way easier to onboard new hires now.</p>
              <div style={styles.reviewAuthor}><strong>Derek K.</strong> · Mercato Labs</div>
            </div>
            <div style={styles.reviewCard}>
              <p style={styles.reviewText}>I was skeptical but we needed something our PM could edit without calling engineering. This actually works. She updates tooltips herself, no tickets.</p>
              <div style={styles.reviewAuthor}><strong>Tom W.</strong> · VeloxHQ</div>
            </div>
            <div style={styles.reviewCard}>
              <p style={styles.reviewText}>The Chrome extension is the killer feature. I literally point at an element, write a tooltip, done. No selectors, no messing with code. Our old solution took hours.</p>
              <div style={styles.reviewAuthor}><strong>Priya S.</strong> · PineStack</div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      {!loadingUser && !user && (
        <section style={styles.ctaSection}>
          <div style={styles.ctaContent}>
            <h2 style={styles.ctaTitle}>
              Stop sending users to documentation
            </h2>
            <p style={styles.ctaSubtitle}>
              Give them answers exactly where they're working. Start for free today.
            </p>
            <div style={styles.ctaButtons}>
              <AuthButton />
            </div>
            <p style={styles.ctaNote}>
              No credit card required · 5 minute setup · Works with any website
            </p>
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer style={styles.footer}>
        <div style={styles.container}>
          <div style={styles.footerContent} className="footer-content">
            <div style={styles.footerBrand}>
              <strong>iClarus</strong>
              <p style={styles.footerTagline}>Contextual help for modern products</p>
            </div>
            <div style={styles.footerLinks} className="footer-links">
              <a href="#" style={styles.footerLink}>Documentation</a>
              <a href="#" style={styles.footerLink}>Privacy</a>
              <a href="#" style={styles.footerLink}>Terms</a>
            </div>
          </div>
          <div style={styles.footerCopyright}>
            © 2026 iClarus. All rights reserved.
          </div>
        </div>
      </footer>
    </>
  )
}

const styles = {
  // HERO
  hero: {
    background: 'linear-gradient(180deg, #f8f9ff 0%, #ffffff 100%)',
    padding: '80px 20px 60px',
    textAlign: 'center' as const,
  },
  heroContent: {
    maxWidth: '900px',
    margin: '0 auto',
  },
  badge: {
    display: 'inline-block',
    background: '#f0f4ff',
    border: '1px solid #e0e7ff',
    borderRadius: '100px',
    padding: '8px 20px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#4f46e5',
    marginBottom: '24px',
  },
  heroTitle: {
    fontSize: '48px',
    fontWeight: 700,
    lineHeight: 1.15,
    marginBottom: '20px',
    color: '#0f172a',
    letterSpacing: '-0.02em',
  },
  heroSubtitle: {
    fontSize: '18px',
    lineHeight: 1.6,
    color: '#64748b',
    marginBottom: '32px',
    maxWidth: '700px',
    margin: '0 auto 32px',
    padding: '0 16px',
  },
  heroCTA: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
    justifyContent: 'center',
    alignItems: 'stretch',
    maxWidth: '420px',
    margin: '0 auto 48px',
    padding: '0 20px',
  },
  secondaryButton: {
    padding: '14px 28px',
    fontSize: '16px',
    fontWeight: 600,
    color: '#4f46e5',
    background: 'white',
    border: '2px solid #e0e7ff',
    borderRadius: '12px',
    textDecoration: 'none',
    transition: 'all 0.2s',
    cursor: 'pointer',
    textAlign: 'center' as const,
    display: 'block',
  },
  socialProof: {
    display: 'flex',
    justifyContent: 'center',
    gap: '32px',
    alignItems: 'center',
    padding: '24px 20px',
    background: 'white',
    borderRadius: '16px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
    maxWidth: '700px',
    margin: '0 auto',
  },
  statItem: {
    textAlign: 'center' as const,
    flex: 1,
  },
  statNumber: {
    fontSize: '28px',
    fontWeight: 700,
    color: '#0f172a',
    marginBottom: '4px',
  },
  statLabel: {
    fontSize: '12px',
    color: '#64748b',
  },
  statDivider: {
    width: '1px',
    height: '40px',
    background: '#e2e8f0',
  },

  // DEMO
  demoSection: {
    padding: '60px 20px',
    background: 'white',
  },
  demoSectionLabel: {
    textAlign: 'center' as const,
    fontSize: '18px',
    fontWeight: 600,
    color: colors.textLight,
    margin: '0 auto 24px',
    maxWidth: '1400px',
  },
  demoGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1.5fr 1fr',
    gap: '24px',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  screenshot: {
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
    transition: 'transform 0.3s, box-shadow 0.3s',
  },
  screenshotMain: {
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 12px 48px rgba(0,0,0,0.12)',
    transition: 'transform 0.3s, box-shadow 0.3s',
  },
  screenshotImg: {
    width: '100%',
    height: 'auto',
    display: 'block',
  },

  // PROBLEM → SOLUTION
  problemSection: {
    padding: '80px 20px',
    background: '#f8f9ff',
  },
  problemGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '40px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  problemSide: {
    padding: '32px 28px',
    background: '#fff5f5',
    borderRadius: '16px',
    border: '1px solid #fee',
  },
  solutionSide: {
    padding: '32px 28px',
    background: '#f0fdf4',
    borderRadius: '16px',
    border: '1px solid #dcfce7',
  },
  problemLabel: {
    fontSize: '11px',
    fontWeight: 700,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.1em',
    color: '#dc2626',
    marginBottom: '12px',
  },
  solutionLabel: {
    fontSize: '11px',
    fontWeight: 700,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.1em',
    color: '#16a34a',
    marginBottom: '12px',
  },
  problemTitle: {
    fontSize: '28px',
    fontWeight: 700,
    lineHeight: 1.2,
    marginBottom: '20px',
    color: '#0f172a',
  },
  solutionTitle: {
    fontSize: '28px',
    fontWeight: 700,
    lineHeight: 1.2,
    marginBottom: '20px',
    color: '#0f172a',
  },
  problemList: {
    listStyle: 'none',
    padding: 0,
    fontSize: '15px',
    lineHeight: 1.8,
    color: '#475569',
  },
  solutionList: {
    listStyle: 'none',
    padding: 0,
    fontSize: '15px',
    lineHeight: 1.8,
    color: '#475569',
  },

  // FEATURES
  featuresSection: {
    padding: '80px 20px',
    background: 'white',
  },
  sectionHeader: {
    textAlign: 'center' as const,
    marginBottom: '48px',
    maxWidth: '700px',
    margin: '0 auto 48px',
  },
  sectionTitle: {
    fontSize: '36px',
    fontWeight: 700,
    marginBottom: '12px',
    color: '#0f172a',
    textAlign: 'center' as const,
    lineHeight: 1.2,
  },
  sectionSubtitle: {
    fontSize: '17px',
    color: '#64748b',
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '24px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  featureCard: {
    padding: '32px 24px',
    background: '#f8fafc',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  featureIcon: {
    fontSize: '32px',
    marginBottom: '16px',
  },
  featureTitle: {
    fontSize: '18px',
    fontWeight: 700,
    marginBottom: '10px',
    color: '#0f172a',
  },
  featureDescription: {
    fontSize: '14px',
    lineHeight: 1.6,
    color: '#64748b',
    marginBottom: '12px',
  },
  featureOutcome: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#4f46e5',
    paddingTop: '12px',
    borderTop: '1px solid #e2e8f0',
  },

  // HOW IT WORKS
  howSection: {
    padding: '80px 20px',
    background: '#f8f9ff',
  },
  stepsContainer: {
    maxWidth: '1000px',
    margin: '48px auto 0',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '24px',
  },
  stepCard: {
    display: 'flex',
    gap: '24px',
    padding: '32px 28px',
    background: 'white',
    borderRadius: '16px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
  },
  stepNumber: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '22px',
    fontWeight: 700,
    flexShrink: 0,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: '20px',
    fontWeight: 700,
    marginBottom: '10px',
    color: '#0f172a',
  },
  stepText: {
    fontSize: '15px',
    lineHeight: 1.6,
    color: '#64748b',
    marginBottom: '16px',
  },
  codePreview: {
    background: '#0f172a',
    borderRadius: '10px',
    padding: '16px',
    overflow: 'auto',
  },
  code: {
    fontFamily: 'monospace',
    fontSize: '12px',
    color: '#7dd3fc',
    wordBreak: 'break-all' as const,
  },
  stepVisual: {
    borderRadius: '10px',
    overflow: 'hidden',
    boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
  },
  stepImg: {
    width: '100%',
    height: 'auto',
    display: 'block',
  },

  // TESTIMONIALS
  testimonialSection: {
    padding: '80px 20px',
    background: 'white',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '20px',
    maxWidth: '900px',
    margin: '0 auto 48px',
  },
  statCard: {
    textAlign: 'center' as const,
    padding: '24px 20px',
    background: '#f8fafc',
    borderRadius: '12px',
  },
  statBig: {
    fontSize: '40px',
    fontWeight: 700,
    color: '#4f46e5',
    marginBottom: '6px',
  },
  statText: {
    fontSize: '13px',
    color: '#64748b',
  },
  reviewsTitle: {
    fontSize: '22px',
    fontWeight: 600,
    color: '#0f172a',
    marginBottom: '24px',
    textAlign: 'center' as const,
  },
  reviewsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '20px',
    maxWidth: '1100px',
    margin: '0 auto',
  },
  reviewCard: {
    padding: '24px 20px',
    background: '#f8f9ff',
    borderRadius: '12px',
    border: '1px solid #e0e7ff',
  },
  reviewText: {
    fontSize: '15px',
    lineHeight: 1.6,
    color: '#0f172a',
    marginBottom: '16px',
  },
  reviewAuthor: {
    fontSize: '13px',
    color: '#64748b',
  },

  // FINAL CTA
  ctaSection: {
    padding: '80px 20px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    textAlign: 'center' as const,
  },
  ctaContent: {
    maxWidth: '700px',
    margin: '0 auto',
  },
  ctaTitle: {
    fontSize: '36px',
    fontWeight: 700,
    color: 'white',
    marginBottom: '16px',
    lineHeight: 1.2,
  },
  ctaSubtitle: {
    fontSize: '18px',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: '32px',
    lineHeight: 1.6,
  },
  ctaButtons: {
    marginBottom: '20px',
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
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 20px',
  },
}