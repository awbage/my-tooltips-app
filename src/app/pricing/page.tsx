'use client'

import { useState, useEffect } from 'react'
import type { User } from '@supabase/supabase-js'
import Header from '../components/header'
import { createClient } from '../lib/supabase'

// ── PayPal config ──────────────────────────────────────────────────────────────

const SUBSCRIPTION_SDK_URL =
  `https://www.paypal.com/sdk/js?client-id=AXxeL6s0siJRUbhBdHzrZn92jIpb1S_EPfTwzE0sGbp81haHgi4AEqQfZ7R6hVe_0p5s-Ms1SXzkP0aw&vault=true&intent=subscription`

const LIFETIME_SDK_URL =
  `https://www.paypal.com/sdk/js?client-id=BAARBTBVbsej0IidHNVr86TVIfED9A2lKF89aJ7VFypXR8743upOiN1-oXKLIiAg2eTcpXPy2sVuh-iQsU&components=hosted-buttons&disable-funding=venmo&currency=USD`

const LIFETIME_BUTTON_ID = 'FT2V78GMX3RPL'

// Single AppSumo redemption code. Anyone who enters this gets lifetime access.
const APPSUMO_CODE = 'ICLARUS-LIFETIME-2025'

const PLAN_IDS = {
  basicMonthly: 'P-9DS82622VG365411ANGQ4RAY',
  basicYearly:  'P-7D9989014S1295647NGQ4S5Q',
  proMonthly:   'P-5XK628524M187803VNGQ4RUY',
  proYearly:    'P-41J10110YV345071ANGQ4SOY',
}

function getSubscriptionPlanId(plan: 'basic' | 'pro', isYearly: boolean) {
  if (plan === 'basic') return isYearly ? PLAN_IDS.basicYearly : PLAN_IDS.basicMonthly
  return isYearly ? PLAN_IDS.proYearly : PLAN_IDS.proMonthly
}

function loadPaypalScript(sdkUrl: string, onLoad: () => void) {
  const existing = document.querySelector('script[src*="paypal.com/sdk"]') as HTMLScriptElement | null
  if (existing) {
    if (existing.src === sdkUrl) {
      if ((window as any).paypal) { onLoad(); return }
      existing.addEventListener('load', onLoad)
      return
    }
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
  const [appsumoCode, setAppsumoCode] = useState('')
  const [redeemState, setRedeemState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [redeemMessage, setRedeemMessage] = useState('')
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
      await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/auth/callback` } })
      return
    }
    window.location.href = '/dashboard'
  }

  async function handleRedeemCode(e: React.FormEvent) {
    e.preventDefault()
    if (!appsumoCode.trim()) return

    if (!user) {
      await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/auth/callback` } })
      return
    }

    if (appsumoCode.trim().toUpperCase() !== APPSUMO_CODE) {
      setRedeemState('error')
      setRedeemMessage('Invalid code.')
      return
    }

    setRedeemState('loading')
    setRedeemMessage('')

    // Mark the plan on the user's own profile (stored in Supabase auth user_metadata).
    const { error } = await supabase.auth.updateUser({ data: { plan: 'lifetime' } })

    if (error) {
      setRedeemState('error')
      setRedeemMessage('Something went wrong. Please try again.')
      return
    }

    setRedeemState('success')
    setRedeemMessage('Code redeemed — you now have lifetime access!')
    setAppsumoCode('')
  }

  async function handlePaidPlanClick(plan: 'basic' | 'pro' | 'lifetime') {
    if (!user) {
      await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/auth/callback` } })
      return
    }
    setSelectedPlan(plan)
    setShowModal(true)
  }

  useEffect(() => {
    if (!showModal || !selectedPlan) return
    const timeout = setTimeout(() => {
      if (selectedPlan === 'lifetime') {
        const containerId = `paypal-container-${LIFETIME_BUTTON_ID}`
        const container = document.getElementById(containerId)
        if (!container) return
        container.innerHTML = ''
        loadPaypalScript(LIFETIME_SDK_URL, () => {
          const paypal = (window as any).paypal
          if (!paypal?.HostedButtons) return
          paypal.HostedButtons({ hostedButtonId: LIFETIME_BUTTON_ID }).render(`#${containerId}`)
        })
      } else {
        const planId = getSubscriptionPlanId(selectedPlan, isYearly)
        const containerId = `paypal-button-container-${planId}`
        const container = document.getElementById(containerId)
        if (!container) return
        container.innerHTML = ''
        loadPaypalScript(SUBSCRIPTION_SDK_URL, () => {
          const paypal = (window as any).paypal
          if (!paypal?.Buttons) return
          paypal.Buttons({
            style: { shape: 'rect', color: 'gold', layout: 'vertical', label: 'subscribe' },
            createSubscription: (_data: any, actions: any) => actions.subscription.create({ plan_id: planId }),
            onApprove: (data: any) => { alert(data.subscriptionID) },
          }).render(`#${containerId}`)
        })
      }
    }, 50)
    return () => clearTimeout(timeout)
  }, [showModal, selectedPlan, isYearly])

  const subscriptionContainerId =
    selectedPlan && selectedPlan !== 'lifetime'
      ? `paypal-button-container-${getSubscriptionPlanId(selectedPlan as 'basic' | 'pro', isYearly)}`
      : null

  const plans = [
    {
      key: 'free' as const,
      name: 'Free',
      price: '$0',
      priceSub: '/ month',
      note: 'Free forever for small projects',
      features: ['1 website', 'Up to 50 MAU', '2 tooltips', '1 onboarding tour'],
      cta: 'Get started for free',
      highlight: false,
    },
    {
      key: 'basic' as const,
      name: 'Basic',
      price: isYearly ? '$15' : '$29',
      priceSub: '/ month',
      note: isYearly ? 'Billed yearly · $180 (save ~48%)' : 'Billed monthly · $29 / month',
      features: ['Unlimited onboarding tours', 'Unlimited tooltips', 'Unlimited announcements', 'Admin dashboard', '1 website', 'Email support', 'Up to 1,500 MAU'],
      cta: 'Start 7-day free trial',
      highlight: true,
      badge: 'Most popular',
    },
    {
      key: 'pro' as const,
      name: 'Pro',
      price: isYearly ? '$24' : '$49',
      priceSub: '/ month',
      note: isYearly ? 'Billed yearly · $290 (save ~51%)' : 'Billed monthly · $49 / month',
      features: [
        'Everything in Basic',
        'Up to 5,000 MAU',
        'Unlimited websites',
        'Priority support',
        ...(isYearly ? ['Personal onboarding consultation'] : []),
      ],
      cta: 'Start 7-day free trial',
      highlight: false,
    },
    {
      key: 'lifetime' as const,
      name: 'Lifetime',
      price: '$490',
      priceSub: 'one-time',
      note: 'Forever access to iClarus',
      features: ['All future updates included', 'No recurring subscription', 'Best value over time', 'Personal onboarding consultation'],
      cta: 'Get lifetime access',
      highlight: false,
    },
  ]

  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400;1,600&family=DM+Mono:wght@300;400;500&family=Instrument+Sans:wght@400;500;600&display=swap');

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
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .pu { animation: fadeUp 0.8s cubic-bezier(0.16,1,0.3,1) both; }
        .pu-1 { animation-delay: 0.05s; }
        .pu-2 { animation-delay: 0.15s; }
        .pu-3 { animation-delay: 0.25s; }

        .plan-card {
          background: var(--surface);
          border: 1px solid var(--border);
          padding: 40px 32px;
          display: flex;
          flex-direction: column;
          position: relative;
          transition: border-color 0.3s, transform 0.3s;
        }
        .plan-card:hover {
          border-color: rgba(201,168,76,0.2);
          transform: translateY(-3px);
        }
        .plan-card.highlighted {
          background: var(--surface-2);
          border-color: rgba(201,168,76,0.35);
        }

        .plan-feature {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          font-size: 13px;
          color: var(--muted);
          line-height: 1.5;
          padding: 8px 0;
          border-bottom: 1px solid var(--border);
        }
        .plan-feature:last-child { border-bottom: none; }
        .plan-feature-check { color: var(--gold); flex-shrink: 0; margin-top: 1px; }

        .btn-gold {
          font-family: 'Instrument Sans', sans-serif;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #0a0a08;
          background: var(--gold);
          border: none;
          padding: 14px 24px;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s;
          width: 100%;
        }
        .btn-gold:hover { background: var(--gold-light); transform: translateY(-1px); }

        .btn-outline {
          font-family: 'Instrument Sans', sans-serif;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--muted);
          background: transparent;
          border: 1px solid var(--border);
          padding: 13px 24px;
          cursor: pointer;
          transition: border-color 0.2s, color 0.2s;
          width: 100%;
        }
        .btn-outline:hover { border-color: var(--gold); color: var(--gold); }

        .toggle-pill {
          display: inline-flex;
          align-items: center;
          gap: 0;
          border: 1px solid var(--border);
          padding: 4px;
        }
        .toggle-option {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          padding: 8px 20px;
          cursor: pointer;
          border: none;
          background: transparent;
          color: var(--muted);
          transition: background 0.2s, color 0.2s;
        }
        .toggle-option.active {
          background: var(--surface-2);
          color: var(--white);
        }

        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 2px;
        }
        @media (max-width: 1100px) { .pricing-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 600px)  { .pricing-grid { grid-template-columns: 1fr; } }

        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.75);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2000;
          backdrop-filter: blur(4px);
        }
        .modal-box {
          background: var(--surface);
          border: 1px solid rgba(201,168,76,0.2);
          padding: 40px 36px;
          width: 100%;
          max-width: 420px;
          position: relative;
          box-shadow: 0 32px 80px rgba(0,0,0,0.6);
        }
      `}</style>

      <Header />

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '80px 60px 100px' }}>

        {/* Page header */}
        <div className="pu pu-1" style={{ marginBottom: '60px' }}>
          <div style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '10px',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: 'var(--gold)',
            marginBottom: '20px',
          }}>Transparent pricing</div>

          <h1 style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '64px',
            fontWeight: 300,
            lineHeight: 1.05,
            color: 'var(--white)',
            marginBottom: '16px',
            letterSpacing: '-0.01em',
          }}>Simple, honest pricing.</h1>

          <p style={{
            fontSize: '15px',
            color: 'var(--muted)',
            lineHeight: 1.7,
            maxWidth: '420px',
            marginBottom: '36px',
          }}>7-day free trial. No credit card required.</p>

          {/* Billing toggle */}
          <div className="toggle-pill">
            <button
              className={`toggle-option${billingPeriod === 'monthly' ? ' active' : ''}`}
              onClick={() => setBillingPeriod('monthly')}
            >Monthly</button>
            <button
              className={`toggle-option${billingPeriod === 'yearly' ? ' active' : ''}`}
              onClick={() => setBillingPeriod('yearly')}
            >
              Yearly
              <span style={{
                marginLeft: '8px',
                fontFamily: 'DM Mono, monospace',
                fontSize: '9px',
                letterSpacing: '0.1em',
                color: '#4ade80',
                background: 'rgba(74,222,128,0.08)',
                padding: '2px 6px',
              }}>Save 50%</span>
            </button>
          </div>
        </div>

        {/* Cards */}
        <div className="pu pu-2 pricing-grid">
          {plans.map((plan) => (
            <div key={plan.key} className={`plan-card${plan.highlight ? ' highlighted' : ''}`}>

              {plan.badge && (
                <div style={{
                  position: 'absolute',
                  top: '24px',
                  right: '24px',
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '9px',
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: 'var(--gold)',
                  border: '1px solid rgba(201,168,76,0.35)',
                  padding: '4px 10px',
                }}>
                  {plan.badge}
                </div>
              )}

              {/* Plan name */}
              <div style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '10px',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
                marginBottom: '20px',
              }}>{plan.name}</div>

              {/* Price */}
              <div style={{ marginBottom: '6px' }}>
                <span style={{
                  fontFamily: 'Cormorant Garamond, serif',
                  fontSize: '52px',
                  fontWeight: 300,
                  color: 'var(--white)',
                  lineHeight: 1,
                }}>{plan.price}</span>
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '11px',
                  letterSpacing: '0.08em',
                  color: 'var(--muted)',
                  marginLeft: '6px',
                }}>{plan.priceSub}</span>
              </div>

              {/* Billing note */}
              <div style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '10px',
                letterSpacing: '0.06em',
                color: 'var(--muted)',
                marginBottom: '32px',
                lineHeight: 1.6,
              }}>{plan.note}</div>

              {/* Divider */}
              <div style={{ height: '1px', background: 'var(--border)', marginBottom: '24px' }} />

              {/* Features */}
              <ul style={{ listStyle: 'none', padding: 0, marginBottom: '32px', flex: 1 }}>
                {plan.features.map((f, i) => (
                  <li key={i} className="plan-feature">
                    <span className="plan-feature-check">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              {/* CTA */}
              {plan.key === 'free' ? (
                <button type="button" className="btn-outline" onClick={handleFreeClick}>
                  {plan.cta}
                </button>
              ) : plan.highlight ? (
                <button type="button" className="btn-gold" onClick={() => handlePaidPlanClick(plan.key)}>
                  {plan.cta}
                </button>
              ) : (
                <button type="button" className="btn-outline" onClick={() => handlePaidPlanClick(plan.key)}>
                  {plan.cta}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* AppSumo code redemption */}
        <div className="pu pu-3" style={{
          marginTop: '56px',
          maxWidth: '420px',
          marginLeft: 'auto',
          marginRight: 'auto',
          textAlign: 'center',
        }}>
          <div style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '10px',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'var(--muted)',
            marginBottom: '14px',
          }}>Have an AppSumo code?</div>

          <form onSubmit={handleRedeemCode} style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={appsumoCode}
              onChange={(e) => { setAppsumoCode(e.target.value); if (redeemState !== 'idle') setRedeemState('idle') }}
              placeholder="ICLARUS-XXXX-XXXX-XXXX"
              style={{
                flex: 1,
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--text)',
                padding: '12px 14px',
                fontFamily: 'DM Mono, monospace',
                fontSize: '12px',
                letterSpacing: '0.04em',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={redeemState === 'loading' || !appsumoCode.trim()}
              className="btn-outline"
              style={{ width: 'auto', padding: '13px 20px', opacity: redeemState === 'loading' ? 0.6 : 1 }}
            >
              {redeemState === 'loading' ? 'Redeeming…' : 'Redeem'}
            </button>
          </form>

          {redeemMessage && (
            <div style={{
              marginTop: '12px',
              fontFamily: 'DM Mono, monospace',
              fontSize: '10px',
              letterSpacing: '0.06em',
              color: redeemState === 'success' ? '#4ade80' : '#e08a8a',
            }}>{redeemMessage}</div>
          )}
        </div>

        {/* Fine print */}
        <div className="pu pu-3" style={{
          marginTop: '32px',
          textAlign: 'center',
          fontFamily: 'DM Mono, monospace',
          fontSize: '10px',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--muted)',
        }}>
          Cancel anytime · Secure payments via PayPal · All prices in USD
        </div>
      </main>

      {/* Modal */}
      {showModal && selectedPlan && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>

            <button
              type="button"
              onClick={() => setShowModal(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '20px',
                background: 'none',
                border: 'none',
                fontSize: '20px',
                cursor: 'pointer',
                color: 'var(--muted)',
                lineHeight: 1,
              }}
            >×</button>

            <div style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: '9px',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: 'var(--gold)',
              marginBottom: '12px',
            }}>
              {selectedPlan === 'basic' && 'Basic plan'}
              {selectedPlan === 'pro'   && 'Pro plan'}
              {selectedPlan === 'lifetime' && 'Lifetime access'}
            </div>

            <h2 style={{
              fontFamily: 'Cormorant Garamond, serif',
              fontSize: '32px',
              fontWeight: 300,
              color: 'var(--white)',
              marginBottom: '8px',
            }}>
              {selectedPlan === 'lifetime' ? 'One-time payment' : 'Start your free trial'}
            </h2>

            {selectedPlan !== 'lifetime' && (
              <p style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '10px',
                letterSpacing: '0.08em',
                color: 'var(--muted)',
                marginBottom: '28px',
              }}>7 days free. You will not be charged today.</p>
            )}

            <div style={{ marginTop: selectedPlan === 'lifetime' ? '28px' : '0' }}>
              {selectedPlan !== 'lifetime' && subscriptionContainerId && (
                <div id={subscriptionContainerId} />
              )}
              {selectedPlan === 'lifetime' && (
                <div id={`paypal-container-${LIFETIME_BUTTON_ID}`} />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}