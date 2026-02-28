'use client'

import { useState, useEffect } from 'react'
import type { User } from '@supabase/supabase-js'
import Header from '../components/header'
import { colors } from '../styles/shared'
import { createClient } from '../lib/supabase'

// ── PayPal config ──────────────────────────────────────────────────────────────

// SDK for subscription plans (Basic / Pro)
const SUBSCRIPTION_SDK_URL =
  `https://www.paypal.com/sdk/js?client-id=AXxeL6s0siJRUbhBdHzrZn92jIpb1S_EPfTwzE0sGbp81haHgi4AEqQfZ7R6hVe_0p5s-Ms1SXzkP0aw&vault=true&intent=subscription`

// SDK for one-time Lifetime purchase (hosted button, separate PayPal account/config)
const LIFETIME_SDK_URL =
  `https://www.paypal.com/sdk/js?client-id=BAARBTBVbsej0IidHNVr86TVIfED9A2lKF89aJ7VFypXR8743upOiN1-oXKLIiAg2eTcpXPy2sVuh-iQsU&components=hosted-buttons&disable-funding=venmo&currency=USD`

const LIFETIME_BUTTON_ID = 'FT2V78GMX3RPL'

const PLAN_IDS = {
  basicMonthly: 'P-9DS82622VG365411ANGQ4RAY',
  basicYearly: 'P-7D9989014S1295647NGQ4S5Q',
  proMonthly: 'P-5XK628524M187803VNGQ4RUY',
  proYearly: 'P-41J10110YV345071ANGQ4SOY',
}

function getSubscriptionPlanId(plan: 'basic' | 'pro', isYearly: boolean) {
  if (plan === 'basic') return isYearly ? PLAN_IDS.basicYearly : PLAN_IDS.basicMonthly
  return isYearly ? PLAN_IDS.proYearly : PLAN_IDS.proMonthly
}

/**
 * Loads a PayPal SDK script by URL.
 * If a DIFFERENT PayPal SDK is already in the DOM it is removed first —
 * the two SDKs use different client-ids and cannot coexist on window.paypal.
 */
function loadPaypalScript(sdkUrl: string, onLoad: () => void) {
  const existing = document.querySelector('script[src*="paypal.com/sdk"]') as HTMLScriptElement | null

  if (existing) {
    if (existing.src === sdkUrl) {
      // Same SDK — reuse it
      if ((window as any).paypal) { onLoad(); return }
      existing.addEventListener('load', onLoad)
      return
    }
    // Different SDK — tear down the old one cleanly
    existing.remove()
    delete (window as any).paypal
  }

  const script = document.createElement('script')
  script.src = sdkUrl
  script.setAttribute('data-sdk-integration-source', 'button-factory')
  script.crossOrigin = 'anonymous'
  script.onload = onLoad
  document.body.appendChild(script)
}

// ── Component ──────────────────────────────────────────────────────────────────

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
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      })
      return
    }
    window.location.href = '/dashboard'
  }

  async function handlePaidPlanClick(plan: 'basic' | 'pro' | 'lifetime') {
    if (!user) {
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      })
      return
    }
    setSelectedPlan(plan)
    setShowModal(true)
  }

  // ── Render the correct PayPal button whenever modal state changes ─────────────
  useEffect(() => {
    if (!showModal || !selectedPlan) return

    const timeout = setTimeout(() => {
      if (selectedPlan === 'lifetime') {
        // ── Hosted button (one-time payment) ──────────────────────────────────
        const containerId = `paypal-container-${LIFETIME_BUTTON_ID}`
        const container = document.getElementById(containerId)
        if (!container) return
        container.innerHTML = ''

        loadPaypalScript(LIFETIME_SDK_URL, () => {
          const paypal = (window as any).paypal
          if (!paypal?.HostedButtons) return
          paypal
            .HostedButtons({ hostedButtonId: LIFETIME_BUTTON_ID })
            .render(`#${containerId}`)
        })
      } else {
        // ── Subscription button (Basic / Pro) ─────────────────────────────────
        const planId = getSubscriptionPlanId(selectedPlan, isYearly)
        const containerId = `paypal-button-container-${planId}`
        const container = document.getElementById(containerId)
        if (!container) return
        container.innerHTML = ''

        loadPaypalScript(SUBSCRIPTION_SDK_URL, () => {
          const paypal = (window as any).paypal
          if (!paypal?.Buttons) return
          paypal
            .Buttons({
              style: { shape: 'rect', color: 'gold', layout: 'vertical', label: 'subscribe' },
              createSubscription: (_data: any, actions: any) =>
                actions.subscription.create({ plan_id: planId }),
              onApprove: (data: any) => { alert(data.subscriptionID) },
            })
            .render(`#${containerId}`)
        })
      }
    }, 50)

    return () => clearTimeout(timeout)
  }, [showModal, selectedPlan, isYearly])

  const subscriptionContainerId =
    selectedPlan && selectedPlan !== 'lifetime'
      ? `paypal-button-container-${getSubscriptionPlanId(selectedPlan as 'basic' | 'pro', isYearly)}`
      : null

  return (
    <>
      <style jsx global>{`
        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 20px;
          align-items: stretch;
        }
        @media (max-width: 1100px) { .pricing-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 640px)  { .pricing-grid { grid-template-columns: 1fr; } }
      `}</style>

      <Header />

      <main style={styles.main}>
        <header style={styles.header}>
          <h1 style={styles.title}>Pricing</h1>
          <p style={styles.subtitle}>7-day free trial. No credit card required.</p>

          <div style={styles.toggleRow}>
            <span style={{ ...styles.toggleLabel, ...(billingPeriod === 'monthly' ? styles.toggleLabelActive : {}) }}>
              Monthly
            </span>
            <button
              type="button"
              onClick={() => setBillingPeriod((prev) => (prev === 'monthly' ? 'yearly' : 'monthly'))}
              style={{ ...styles.toggle, ...(isYearly ? styles.toggleOn : {}) }}
            >
              <span style={{ ...styles.toggleKnob, ...(isYearly ? styles.toggleKnobOn : {}) }} />
            </button>
            <span style={{ ...styles.toggleLabel, ...(billingPeriod === 'yearly' ? styles.toggleLabelActive : {}) }}>
              Yearly
              <span style={styles.yearlyBadge}>Save up to 50%</span>
            </span>
          </div>
        </header>

        <section style={styles.grid} className="pricing-grid">
          {/* Free */}
          <div style={styles.card}>
            <h2 style={styles.planName}>Free</h2>
            <p style={styles.planPrice}>$0<span style={styles.per}>/ month</span></p>
            <p style={styles.billingNote}>Free forever for small projects</p>
            <ul style={styles.features}>
              <li>✓ 1 website</li>
              <li>✓ Up to 50 MAU</li>
              <li>✓ 2 tooltips</li>
              <li>✓ 1 onboarding tour</li>
            </ul>
            <button type="button" onClick={handleFreeClick} style={{ ...styles.button, ...styles.buttonSecondary }}>
              Get started for free
            </button>
          </div>

          {/* Basic */}
          <div style={styles.card}>
            <div style={styles.cardBadge}>Most popular</div>
            <h2 style={styles.planName}>Basic</h2>
            <p style={styles.planPrice}>
              {isYearly ? '$15' : '$29'}<span style={styles.per}>/ month</span>
            </p>
            <p style={styles.billingNote}>
              {isYearly ? 'Billed yearly · $180 (save ~48%)' : 'Billed monthly · $29 / month'}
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
            <button type="button" onClick={() => handlePaidPlanClick('basic')} style={{ ...styles.button, ...styles.buttonPrimary }}>
              Start 7-day free trial
            </button>
          </div>

          {/* Pro */}
          <div style={styles.card}>
            <h2 style={styles.planName}>Pro</h2>
            <p style={styles.planPrice}>
              {isYearly ? '$24' : '$49'}<span style={styles.per}>/ month</span>
            </p>
            <p style={styles.billingNote}>
              {isYearly ? 'Billed yearly · $290 (save ~51%)' : 'Billed monthly · $49 / month'}
            </p>
            <ul style={styles.features}>
              <li>✓ Everything in Basic</li>
              <li>✓ Up to 5,000 MAU</li>
              <li>✓ Unlimited websites</li>
              <li>✓ Priority support</li>
              {isYearly && <li>✓ Personal onboarding consultation and setup guidance</li>}
            </ul>
            <button type="button" onClick={() => handlePaidPlanClick('pro')} style={{ ...styles.button, ...styles.buttonSecondary }}>
              Start 7-day free trial
            </button>
          </div>

          {/* Lifetime */}
          <div style={styles.card}>
            <h2 style={styles.planName}>Lifetime</h2>
            <p style={styles.planPrice}>$490 <span style={styles.per}>one-time</span></p>
            <p style={styles.billingNote}>Forever access to iClarus</p>
            <ul style={styles.features}>
              <li>✓ All future updates included</li>
              <li>✓ No recurring subscription</li>
              <li>✓ Best value over time</li>
              <li>✓ Personal onboarding consultation and setup guidance</li>
            </ul>
            <button type="button" onClick={() => handlePaidPlanClick('lifetime')} style={{ ...styles.button, ...styles.buttonSecondary }}>
              Get lifetime access
            </button>
          </div>
        </section>

        {/* Modal */}
        {showModal && selectedPlan && (
          <div style={styles.modalBackdrop} onClick={() => setShowModal(false)}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
              <button type="button" style={styles.modalClose} onClick={() => setShowModal(false)}>×</button>

              <h2 style={styles.modalTitle}>
                {selectedPlan === 'basic' && 'Basic plan'}
                {selectedPlan === 'pro' && 'Pro plan'}
                {selectedPlan === 'lifetime' && 'Lifetime access'}
              </h2>

              {selectedPlan !== 'lifetime' && (
                <p style={styles.modalText}>7-day free trial. You will not be charged today.</p>
              )}

              {/* Subscription plans — Basic / Pro */}
              {selectedPlan !== 'lifetime' && subscriptionContainerId && (
                <div id={subscriptionContainerId} />
              )}

              {/* Lifetime — hosted button (different SDK, different client-id) */}
              {selectedPlan === 'lifetime' && (
                <div id={`paypal-container-${LIFETIME_BUTTON_ID}`} />
              )}
            </div>
          </div>
        )}
      </main>
    </>
  )
}

const styles: Record<string, React.CSSProperties> = {
  main: { maxWidth: '1200px', margin: '0 auto 64px', padding: '80px 24px 48px' },
  header: { textAlign: 'center' as const, marginBottom: '32px' },
  title: { fontSize: '32px', fontWeight: 700, marginBottom: '8px', color: colors.text },
  subtitle: { fontSize: '15px', color: colors.textLight, margin: 0 },
  toggleRow: { marginTop: '20px', display: 'inline-flex', alignItems: 'center', gap: '12px', padding: '6px 10px', borderRadius: '999px', background: '#f3f4f6' },
  toggleLabel: { fontSize: '13px', fontWeight: 500, color: colors.textLight, display: 'flex', alignItems: 'center', gap: '6px' },
  toggleLabelActive: { color: colors.text },
  yearlyBadge: { fontSize: '11px', textTransform: 'uppercase' as const, letterSpacing: '0.08em', padding: '2px 6px', borderRadius: '999px', background: 'rgba(34,197,94,0.08)', color: '#16a34a' },
  toggle: { width: '44px', height: '24px', borderRadius: '999px', border: 'none', padding: 0, background: '#d1d5db', position: 'relative' as const, cursor: 'pointer' },
  toggleOn: { background: colors.primary },
  toggleKnob: { position: 'absolute' as const, top: '3px', left: '3px', width: '18px', height: '18px', borderRadius: '999px', background: '#ffffff', boxShadow: '0 1px 3px rgba(15,23,42,0.3)', transition: 'transform 0.18s ease-out' },
  toggleKnobOn: { transform: 'translateX(20px)' },
  grid: { width: '100%' },
  card: { background: '#ffffff', borderRadius: '16px', padding: '24px 24px 20px', border: `1px solid ${colors.border}`, boxShadow: '0 10px 30px rgba(15,23,42,0.06)', position: 'relative' as const, display: 'flex', flexDirection: 'column' as const },
  cardBadge: { position: 'absolute' as const, top: '20px', right: '20px', fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' as const, padding: '4px 8px', borderRadius: '999px', background: 'rgba(99,102,241,0.08)', color: colors.primary },
  planName: { fontSize: '20px', fontWeight: 600, marginBottom: '8px', color: colors.text },
  planPrice: { fontSize: '28px', fontWeight: 700, margin: '0 0 4px 0', color: colors.text },
  per: { fontSize: '14px', fontWeight: 400, color: colors.textLight, marginLeft: '4px' },
  billingNote: { fontSize: '13px', color: colors.textLight, marginBottom: '16px' },
  features: { listStyle: 'none', padding: 0, margin: '0 0 24px 0', fontSize: '14px', color: colors.text },
  button: { marginTop: 'auto', width: '100%', padding: '12px 16px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600, transition: 'background 0.2s, transform 0.1s' },
  buttonPrimary: { background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`, color: '#ffffff' },
  buttonSecondary: { background: '#f3f4f6', color: colors.text },
  modalBackdrop: { position: 'fixed' as const, inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: '#ffffff', borderRadius: '16px', padding: '24px 24px 28px', width: '100%', maxWidth: '420px', boxShadow: '0 20px 60px rgba(15,23,42,0.35)', position: 'relative' as const },
  modalClose: { position: 'absolute' as const, top: '12px', right: '12px', border: 'none', background: 'transparent', fontSize: '20px', cursor: 'pointer', color: colors.textLight },
  modalTitle: { fontSize: '20px', fontWeight: 600, marginBottom: '8px', color: colors.text },
  modalText: { fontSize: '14px', color: colors.textLight, marginBottom: '16px' },
}