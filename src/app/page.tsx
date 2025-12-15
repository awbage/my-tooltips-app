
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
      
      {/* Hero Section */}
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>
            Manage Tooltips<br/>Across Your Apps
          </h1>
          <p style={styles.heroSubtitle}>
            Create, edit, and deploy interactive tooltips for your web applications.
            No code changes needed. Update in real-time via API.
          </p>
          {!loadingUser && !user && (
            <div style={styles.heroButtons}>
              <AuthButton />
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section style={styles.features}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>How It Works</h2>
          
          <div style={styles.featuresGrid}>
            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>🚀</div>
              <h3 style={styles.featureTitle}>1. Create Projects</h3>
              <p style={styles.featureText}>
                Sign in and create projects for each of your applications or websites.
              </p>
            </div>

            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>✏️</div>
              <h3 style={styles.featureTitle}>2. Configure Tooltips</h3>
              <p style={styles.featureText}>
                Define tooltips with CSS selectors, text content, and placement options.
              </p>
            </div>

            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>⚡</div>
              <h3 style={styles.featureTitle}>3. Integrate API</h3>
              <p style={styles.featureText}>
                Use our simple API to fetch and display tooltips in your application.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Code Example Section */}
      <section style={styles.codeSection}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>Simple Integration</h2>
          <div style={styles.codeBlock}>
            <pre style={styles.code}>{`// Fetch tooltips for your project
const response = await fetch(
  'https://your-app.vercel.app/api/project?id=YOUR_PROJECT_ID'
);
const { tooltips } = await response.json();

// Apply tooltips to your app
tooltips.forEach(tooltip => {
  const element = document.querySelector(tooltip.selector);
  // Show tooltip with tooltip.text and tooltip.placement
});`}</pre>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!loadingUser && !user && (
        <section style={styles.cta} id="login">
          <div style={styles.ctaContent}>
            <h2 style={styles.ctaTitle}>Ready to Get Started?</h2>
            <p style={styles.ctaSubtitle}>
              Sign up now and start managing your tooltips in minutes.
            </p>
            <AuthButton />
          </div>
        </section>
      )}

      {/* Footer */}
      <footer style={styles.footer}>
        <div style={styles.container}>
          <p style={styles.footerText}>
            © 2024 TooltipHub. Built with Supabase & Next.js
          </p>
        </div>
      </footer>
    </>
  )
}

const styles = {
  hero: {
    minHeight: '80vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    color: colors.white,
    padding: '60px 20px',
    textAlign: 'center' as const,
  },
  heroContent: {
    maxWidth: '800px',
  },
  heroTitle: {
    fontSize: '56px',
    fontWeight: 'bold',
    margin: '0 0 24px 0',
    lineHeight: '1.2',
  },
  heroSubtitle: {
    fontSize: '20px',
    lineHeight: '1.6',
    margin: '0 0 40px 0',
    opacity: 0.9,
  },
  heroButtons: {
    display: 'flex',
    justifyContent: 'center',
  },
  features: {
    padding: '80px 20px',
    background: colors.white,
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  sectionTitle: {
    fontSize: '40px',
    fontWeight: 'bold',
    textAlign: 'center' as const,
    marginBottom: '60px',
    color: colors.text,
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '40px',
  },
  featureCard: {
    textAlign: 'center' as const,
    padding: '40px 30px',
    borderRadius: '16px',
    background: colors.background,
    transition: 'transform 0.3s',
  },
  featureIcon: {
    fontSize: '48px',
    marginBottom: '20px',
  },
  featureTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: '0 0 16px 0',
    color: colors.text,
  },
  featureText: {
    fontSize: '16px',
    lineHeight: '1.6',
    color: colors.textLight,
    margin: 0,
  },
  codeSection: {
    padding: '80px 20px',
    background: colors.background,
  },
  codeBlock: {
    background: '#1a202c',
    borderRadius: '12px',
    padding: '30px',
    overflow: 'auto',
  },
  code: {
    color: colors.success,
    fontFamily: 'monospace',
    fontSize: '14px',
    margin: 0,
    lineHeight: '1.6',
  },
  cta: {
    padding: '100px 20px',
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    color: colors.white,
    textAlign: 'center' as const,
  },
  ctaContent: {
    maxWidth: '600px',
    margin: '0 auto',
  },
  ctaTitle: {
    fontSize: '40px',
    fontWeight: 'bold',
    margin: '0 0 20px 0',
  },
  ctaSubtitle: {
    fontSize: '18px',
    margin: '0 0 40px 0',
    opacity: 0.9,
  },
  footer: {
    padding: '40px 20px',
    background: colors.text,
    color: colors.white,
    textAlign: 'center' as const,
  },
  footerText: {
    margin: 0,
    fontSize: '14px',
    opacity: 0.8,
  }
}