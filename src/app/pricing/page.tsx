'use client'

import { useState, useEffect } from 'react'
import type { User } from '@supabase/supabase-js'
import Header from '../components/header'
import { colors } from '../styles/shared'
import { createClient } from '../lib/supabase'

export default function PricingPage() {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('yearly')
  const [user, setUser] = useState<User | null>(null)
  const [selectedPlan, setSelectedPlan] = useState<'basic' | 'pro' | 'lifetime' | null>(null)
  const [showModal, setShowModal] = useState(false)
  const supabase = createClient()

  const isYearly = billingPeriod === 'yearly'

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }
    checkUser()
  }, [supabase])

  async function handleFreeClick() {
    if (!user) {
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      return
    }
    window.location.href = '/dashboard'
  }

  async function handlePaidPlanClick(plan: 'basic' | 'pro' | 'lifetime') {
    if (!user) {
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      return
    }
    setSelectedPlan(plan)
    setShowModal(true)
  }

  useEffect(() => {
    if (!showModal || selectedPlan !== 'basic' || isYearly) return

    const containerId = 'paypal-button-container-basic-monthly'
    const container = document.getElementById(containerId)
    if (!container) return
    container.innerHTML = ''

    const renderButtons = () => {
      const paypal = (window as any).paypal
      if (!paypal) return
      paypal
        .Buttons({
          style: {
            shape: 'pill',
            color: 'silver',
            layout: 'vertical',
            label: 'subscribe',
          },
          createSubscription: function (data: any, actions: any) {
            return actions.subscription.create({
              plan_id: 'P-9DS82622VG365411ANGQ4RAY',
            })
          },
          onApprove: function (data: any) {
            alert(data.subscriptionID)
          },
        })
        .render(`#${containerId}`)
    }

    if (!(window as any).paypal) {
      const script = document.createElement('script')
      script.src =
        'https://www.paypal.com/sdk/js?client-id=AXxeL6s0siJRUbhBdHzrZn92jIpb1S_EPfTwzE0sGbp81haHgi4AEqQfZ7R6hVe_0p5s-Ms1SXzkP0aw&vault=true&intent=subscription'
    
      script.setAttribute('data-sdk-integration-source', 'button-factory')
    
      script.onload = renderButtons
      document.body.appendChild(script)
    } else {
      renderButtons()
    }
  }, [showModal, selectedPlan, isYearly])

  return (
    <>
      <style jsx global>{`
        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 20px;
          align-items: stretch;
        }

        @media (max-width: 1100px) {
          .pricing-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 640px) {
          .pricing-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <Header />

      <main style={styles.main}>
        <header style={styles.header}>
          <h1 style={styles.title}>Pricing</h1>
          <p style={styles.subtitle}>
            7-day free trial. No credit card required.
          </p>

          <div style={styles.toggleRow}>
            <span
              style={{
                ...styles.toggleLabel,
                ...(billingPeriod === 'monthly' ? styles.toggleLabelActive : {}),
              }}
            >
              Monthly
            </span>
            <button
              type="button"
              onClick={() =>
                setBillingPeriod((prev) => (prev === 'monthly' ? 'yearly' : 'monthly'))
              }
              style={{
                ...styles.toggle,
                ...(isYearly ? styles.toggleOn : {}),
              }}
            >
              <span
                style={{
                  ...styles.toggleKnob,
                  ...(isYearly ? styles.toggleKnobOn : {}),
                }}
              />
            </button>
            <span
              style={{
                ...styles.toggleLabel,
                ...(billingPeriod === 'yearly' ? styles.toggleLabelActive : {}),
              }}
            >
              Yearly
              <span style={styles.yearlyBadge}>Save up to 50%</span>
            </span>
          </div>
        </header>

        <section style={styles.grid} className="pricing-grid">
          {/* Free plan */}
          <div style={styles.card}>
            <h2 style={styles.planName}>Free</h2>
            <p style={styles.planPrice}>
              $0<span style={styles.per}>/ month</span>
            </p>
            <p style={styles.billingNote}>Free forever for small projects</p>
            <ul style={styles.features}>
              <li>✓ 1 website</li>
              <li>✓ Up to 50 MAU</li>
              <li>✓ 2 tooltips</li>
              <li>✓ 1 onboarding tour</li>
            </ul>
            <button
              type="button"
              onClick={handleFreeClick}
              style={{ ...styles.button, ...styles.buttonSecondary }}
            >
              Get started for free
            </button>
          </div>

          {/* Basic – default yearly subscription */}
          <div style={styles.card}>
            <div style={styles.cardBadge}>Most popular</div>
            <h2 style={styles.planName}>Basic</h2>
            <p style={styles.planPrice}>
              {isYearly ? '$15' : '$29'}
              <span style={styles.per}>/ month</span>
            </p>
            <p style={styles.billingNote}>
              {isYearly
                ? 'Billed yearly · $180 (save ~48%)'
                : 'Billed monthly · $29 / month'}
            </p>
            <ul style={styles.features}>
              <li>✓ Unlimited onboarding tours</li>
              <li>✓ Unlimited tooltips</li>
              <li>✓ Unlimited announcements</li>
              <li>✓ Admin dashboard</li>
              <li>✓ 1 website</li>
              <li>✓ Email support</li>
              <li>✓ Up to 1,500 MAU</li>
            </ul>
            <button
              type="button"
              onClick={() => handlePaidPlanClick('basic')}
              style={{ ...styles.button, ...styles.buttonPrimary }}
            >
              Start 7-day free trial
            </button>
          </div>

          {/* Pro – yearly subscription */}
          <div style={styles.card}>
            <h2 style={styles.planName}>Pro</h2>
            <p style={styles.planPrice}>
              {isYearly ? '$24' : '$49'}
              <span style={styles.per}>/ month</span>
            </p>
            <p style={styles.billingNote}>
              {isYearly
                ? 'Billed yearly · $290 (save ~51%)'
                : 'Billed monthly · $49 / month'}
            </p>
            <ul style={styles.features}>
              <li>✓ Everything in Basic</li>
              <li>✓ Up to 5,000 MAU</li>
              <li>✓ Unlimited websites</li>
              <li>✓ Priority support</li>
              {isYearly && (
                <li>✓ Personal onboarding consultation and setup guidance</li>
              )}
            </ul>
            <button
              type="button"
              onClick={() => handlePaidPlanClick('pro')}
              style={{ ...styles.button, ...styles.buttonSecondary }}
            >
              Start 7-day free trial
            </button>
          </div>

          {/* Lifetime – one-time purchase */}
          <div style={styles.card}>
            <h2 style={styles.planName}>Lifetime</h2>
            <p style={styles.planPrice}>
              $490 <span style={styles.per}>one-time</span>
            </p>
            <p style={styles.billingNote}>Forever access to iClarus</p>
            <ul style={styles.features}>
              <li>✓ All future updates included</li>
              <li>✓ No recurring subscription</li>
              <li>✓ Best value over time</li>
              <li>✓ Personal onboarding consultation and setup guidance</li>
            </ul>
            <button
              type="button"
              onClick={() => handlePaidPlanClick('lifetime')}
              style={{ ...styles.button, ...styles.buttonSecondary }}
            >
              Get lifetime access
            </button>
          </div>
        </section>

        {showModal && selectedPlan && (
          <div style={styles.modalBackdrop} onClick={() => setShowModal(false)}>
            <div
              style={styles.modal}
              onClick={(e) => {
                e.stopPropagation()
              }}
            >
              <button
                type="button"
                style={styles.modalClose}
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
              <h2 style={styles.modalTitle}>
                {selectedPlan === 'basic' && 'Basic plan'}
                {selectedPlan === 'pro' && 'Pro plan'}
                {selectedPlan === 'lifetime' && 'Lifetime access'}
              </h2>
              {selectedPlan !== 'lifetime' && (
                <p style={styles.modalText}>7-day free trial. You will not be charged today.</p>
              )}
              {selectedPlan === 'basic' && !isYearly ? (
                <div id="paypal-button-container-basic-monthly" />
              ) : (
                <p style={styles.modalNote}>
                  Online checkout for this plan is coming soon. Please contact us to upgrade.
                </p>
              )}
            </div>
          </div>
        )}
      </main>
    </>
  )
}

const styles: Record<string, React.CSSProperties> = {
  main: {
    maxWidth: '1200px',
    margin: '0 auto 64px',
    padding: '80px 24px 48px',
  },
  header: {
    textAlign: 'center' as const,
    marginBottom: '32px',
  },
  title: {
    fontSize: '32px',
    fontWeight: 700,
    marginBottom: '8px',
    color: colors.text,
  },
  subtitle: {
    fontSize: '15px',
    color: colors.textLight,
    margin: 0,
  },
  toggleRow: {
    marginTop: '20px',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '12px',
    padding: '6px 10px',
    borderRadius: '999px',
    background: '#f3f4f6',
  },
  toggleLabel: {
    fontSize: '13px',
    fontWeight: 500,
    color: colors.textLight,
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  toggleLabelActive: {
    color: colors.text,
  },
  yearlyBadge: {
    fontSize: '11px',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.08em',
    padding: '2px 6px',
    borderRadius: '999px',
    background: 'rgba(34,197,94,0.08)',
    color: '#16a34a',
  },
  toggle: {
    width: '44px',
    height: '24px',
    borderRadius: '999px',
    border: 'none',
    padding: 0,
    background: '#d1d5db',
    position: 'relative' as const,
    cursor: 'pointer',
  },
  toggleOn: {
    background: colors.primary,
  },
  toggleKnob: {
    position: 'absolute' as const,
    top: '3px',
    left: '3px',
    width: '18px',
    height: '18px',
    borderRadius: '999px',
    background: '#ffffff',
    boxShadow: '0 1px 3px rgba(15,23,42,0.3)',
    transition: 'transform 0.18s ease-out',
  },
  toggleKnobOn: {
    transform: 'translateX(20px)',
  },
  grid: {
    width: '100%',
  },
  card: {
    background: '#ffffff',
    borderRadius: '16px',
    padding: '24px 24px 20px',
    border: `1px solid ${colors.border}`,
    boxShadow: '0 10px 30px rgba(15,23,42,0.06)',
    position: 'relative' as const,
    display: 'flex',
    flexDirection: 'column' as const,
  },
  cardBadge: {
    position: 'absolute' as const,
    top: '20px',
    right: '20px',
    fontSize: '11px',
    fontWeight: 600,
    letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
    padding: '4px 8px',
    borderRadius: '999px',
    background: 'rgba(99,102,241,0.08)',
    color: colors.primary,
  },
  planName: {
    fontSize: '20px',
    fontWeight: 600,
    marginBottom: '8px',
    color: colors.text,
  },
  planPrice: {
    fontSize: '28px',
    fontWeight: 700,
    margin: '0 0 4px 0',
    color: colors.text,
  },
  per: {
    fontSize: '14px',
    fontWeight: 400,
    color: colors.textLight,
    marginLeft: '4px',
  },
  billingNote: {
    fontSize: '13px',
    color: colors.textLight,
    marginBottom: '16px',
  },
  features: {
    listStyle: 'none',
    padding: 0,
    margin: '0 0 24px 0',
    fontSize: '14px',
    color: colors.text,
  },
  button: {
    marginTop: 'auto',
    width: '100%',
    padding: '12px 16px',
    borderRadius: '10px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 600,
    transition: 'background 0.2s, transform 0.1s',
  },
  buttonPrimary: {
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    color: '#ffffff',
  },
  buttonSecondary: {
    background: '#f3f4f6',
    color: colors.text,
  },
  modalBackdrop: {
    position: 'fixed' as const,
    inset: 0,
    background: 'rgba(15,23,42,0.55)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    background: '#ffffff',
    borderRadius: '16px',
    padding: '24px 24px 28px',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 20px 60px rgba(15,23,42,0.35)',
    position: 'relative' as const,
  },
  modalClose: {
    position: 'absolute' as const,
    top: '12px',
    right: '12px',
    border: 'none',
    background: 'transparent',
    fontSize: '20px',
    cursor: 'pointer',
    color: colors.textLight,
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: 600,
    marginBottom: '8px',
    color: colors.text,
  },
  modalText: {
    fontSize: '14px',
    color: colors.textLight,
    marginBottom: '16px',
  },
  modalNote: {
    fontSize: '13px',
    color: colors.textLight,
  },
}

