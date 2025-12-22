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
      <Header />

      {/* HERO */}
      <section style={styles.hero}>
        <div style={styles.heroInner}>
          <h1 style={styles.heroTitle}>
            Explain Your Product<br />Right Inside It
          </h1>

          <p style={styles.heroSubtitle}>
            Add contextual tooltips to your websites and internal tools.
            No redesigns. No redeploys. Just clarity.
          </p>

          {!loadingUser && !user && (
            <div style={styles.heroCTA}>
              <AuthButton />
            </div>
          )}

          {/* 3 screenshots */}
          <div style={styles.heroScreenshots}>
            <div
              style={styles.heroShot}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.03)'
                e.currentTarget.style.boxShadow = '0 18px 40px rgba(0,0,0,0.35)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              <img
                src="/ssmid.png"
                alt="Screenshot"
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '14px',
                  objectFit: 'cover',
                }}
              />
            </div>

            <div
              style={styles.heroShotMain}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.03)'
                e.currentTarget.style.boxShadow = '0 24px 50px rgba(0,0,0,0.45)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
                e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.35)'
              }}
            >
              <img
                src="/ssright.png"
                alt="Screenshot"
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '14px',
                  objectFit: 'cover',
                }}
              />
            </div>

            <div
              style={styles.heroShot}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.03)'
                e.currentTarget.style.boxShadow = '0 18px 40px rgba(0,0,0,0.35)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              <img
                src="/ssleft.png"
                alt="Screenshot"
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '14px',
                  objectFit: 'cover',
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* VALUE PROPS */}
      <section style={styles.value}>
        <div style={styles.container}>
          <div style={styles.valueGrid}>
            <div
              style={styles.valueCard}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'
                e.currentTarget.style.boxShadow = '0 14px 30px rgba(0,0,0,0.12)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none'
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.06)'
              }}
            >
              <h3>Reduce onboarding time</h3>
              <p>
                Show people what to do exactly where they get stuck —
                instead of sending docs and videos.
              </p>
            </div>

            <div
              style={styles.valueCard}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'
                e.currentTarget.style.boxShadow = '0 14px 30px rgba(0,0,0,0.12)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none'
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.06)'
              }}
            >
              <h3>No code changes</h3>
              <p>
                Add or update tooltips without touching your product code.
                Changes appear instantly.
              </p>
            </div>

            <div
              style={styles.valueCard}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'
                e.currentTarget.style.boxShadow = '0 14px 30px rgba(0,0,0,0.12)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none'
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.06)'
              }}
            >
              <h3>Built for internal tools</h3>
              <p>
                Perfect for admin panels, back-offices, CRMs,
                dashboards and custom systems.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={styles.how}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>How it works</h2>

          <div style={styles.steps}>
            <div style={styles.step}>
              <span style={styles.stepNumber}>1</span>
              <p>Add one script to your website</p>
            </div>

            <div style={styles.step}>
              <span style={styles.stepNumber}>2</span>
              <p>Describe elements and tooltips in the dashboard</p>
            </div>

            <div style={styles.step}>
              <span style={styles.stepNumber}>3</span>
              <p>Tooltips appear automatically on the right pages</p>
            </div>
          </div>

          <div style={styles.howVisuals}>
            <div
              style={styles.placeholderSmall}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.03)'
                e.currentTarget.style.boxShadow = '0 18px 40px rgba(0,0,0,0.25)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              <img
                src="/ssbotleft.png"
                alt="Screenshot"
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '14px',
                  objectFit: 'cover',
                }}
              />
            </div>

            <div
              style={styles.placeholderSmall}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.03)'
                e.currentTarget.style.boxShadow = '0 18px 40px rgba(0,0,0,0.25)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              <img
                src="/ssbotright.png"
                alt="Screenshot"
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '14px',
                  objectFit: 'cover',
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* CODE */}
      <section style={styles.codeSection}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>One-line installation</h2>

          <div style={styles.codeBlock}>
            <pre style={styles.code}>{`<script src="https://sdk-seven.vercel.app/sdk.js?id={YOUR_ID}"></script>`}</pre>
          </div>

          <p style={styles.codeNote}>
            Works with any website: HTML, WordPress, Webflow, internal tools.
          </p>
        </div>
      </section>

      {/* CTA */}
      {!loadingUser && !user && (
        <section style={styles.cta}>
          <div style={styles.ctaInner}>
            <h2>Make your product easier to use</h2>
            <p>Start adding explanations where users actually need them.</p>
            <AuthButton />
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer style={styles.footer}>
        <p style={styles.footerText}>
          © 2024 TooltipHub — contextual help for internal tools
        </p>
      </footer>
    </>
  )
}

const styles = {
  hero: {
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    color: colors.white,
    padding: '100px 20px',
  },
  heroInner: {
    maxWidth: '1000px',
    margin: '0 auto',
    textAlign: 'center' as const,
  },
  heroTitle: {
    fontSize: '52px',
    fontWeight: 700,
    marginBottom: '24px',
    lineHeight: 1.15,
  },
  heroSubtitle: {
    fontSize: '20px',
    opacity: 0.9,
    marginBottom: '32px',
  },
  heroCTA: {
    marginBottom: '48px',
  },

  heroScreenshots: {
    display: 'flex',
    justifyContent: 'center',
    gap: '24px',
    marginTop: '40px',
    alignItems: 'center',
  },
  heroShot: {
    width: '620px',
    height: '200px',
    borderRadius: '12px',
    background: 'transparent',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 1,
    overflow: 'hidden',
    transition: 'transform 0.2s ease-out, box-shadow 0.2s ease-out',
  },
  heroShotMain: {
    width: '800px',
    height: '250px',
    borderRadius: '14px',
    background: 'transparent',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 20px 40px rgba(0,0,0,0.35)',
    overflow: 'hidden',
    transition: 'transform 0.2s ease-out, box-shadow 0.2s ease-out',
  },

  value: {
    padding: '90px 20px',
    background: colors.white,
  },
  valueGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '32px',
  },
  valueCard: {
    background: colors.background,
    borderRadius: '16px',
    padding: '28px 26px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.06)',
    border: '1px solid rgba(0,0,0,0.05)',
    transition: 'transform 0.18s ease-out, box-shadow 0.18s ease-out',
  },

  how: {
    padding: '80px 20px',
    background: colors.background,
  },
  steps: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '30px',
    marginBottom: '50px',
  },
  step: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    fontSize: '16px',
  },
  stepNumber: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    background: colors.primary,
    color: colors.white,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 600,
    flexShrink: 0,
  },

  howVisuals: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
  },

  codeSection: {
    padding: '80px 20px',
    background: colors.white,
  },
  codeBlock: {
    background: '#111',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '16px',
  },
  code: {
    color: '#7CFF9E',
    fontFamily: 'monospace',
    fontSize: '14px',
    margin: 0,
  },
  codeNote: {
    textAlign: 'center' as const,
    fontSize: '14px',
    opacity: 0.7,
  },

  cta: {
    padding: '100px 20px',
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    color: colors.white,
    textAlign: 'center' as const,
  },
  ctaInner: {
    maxWidth: '600px',
    margin: '0 auto',
  },

  footer: {
    padding: '30px 20px',
    background: colors.text,
    textAlign: 'center' as const,
  },
  footerText: {
    fontSize: '13px',
    opacity: 0.7,
    color: colors.white,
  },

  container: {
    maxWidth: '1100px',
    margin: '0 auto',
  },

  sectionTitle: {
    fontSize: '36px',
    textAlign: 'center' as const,
    marginBottom: '50px',
  },

  placeholderSmall: {
    height: '200px',
    borderRadius: '12px',
    background: '#ddd',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 1,
    overflow: 'hidden',
    transition: 'transform 0.2s ease-out, box-shadow 0.2s ease-out',
  },
}
