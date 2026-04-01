'use client'

import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import Header from './components/header'
import AuthButton from './components/AuthButton'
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
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400;1,600&family=DM+Mono:wght@300;400;500&family=Instrument+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        :root {
          --black: #0a0a08;
          --surface: #111110;
          --surface-2: #181815;
          --border: rgba(255,255,255,0.07);
          --gold: #c9a84c;
          --gold-light: #e8c97a;
          --gold-dim: rgba(201,168,76,0.15);
          --white: #f5f4ef;
          --muted: #6b6a62;
          --text: #d4d2c8;
        }

        html, body {
          overflow-x: hidden;
          background: var(--black);
          color: var(--text);
          font-family: 'Instrument Sans', sans-serif;
          -webkit-font-smoothing: antialiased;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(32px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }

        .animate-fade-up {
          animation: fadeUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .animate-fade-up-2 { animation-delay: 0.15s; }
        .animate-fade-up-3 { animation-delay: 0.3s; }
        .animate-fade-up-4 { animation-delay: 0.45s; }
        .animate-fade-up-5 { animation-delay: 0.6s; }

        .gold-shimmer {
          background: linear-gradient(90deg, var(--gold) 0%, var(--gold-light) 40%, var(--gold) 60%, var(--gold-light) 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 6s linear infinite;
        }

        .card-hover {
          transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s;
        }
        .card-hover:hover {
          border-color: rgba(201,168,76,0.25) !important;
          transform: translateY(-2px);
          box-shadow: 0 16px 48px rgba(0,0,0,0.4);
        }

        .btn-primary {
          display: inline-block;
          padding: 14px 32px;
          background: var(--gold);
          color: var(--black);
          font-family: 'Instrument Sans', sans-serif;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          border: none;
          cursor: pointer;
          text-decoration: none;
          transition: background 0.2s, transform 0.2s;
        }
        .btn-primary:hover {
          background: var(--gold-light);
          transform: translateY(-1px);
        }

        .btn-ghost {
          display: inline-block;
          padding: 13px 32px;
          background: transparent;
          color: var(--white);
          font-family: 'Instrument Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          border: 1px solid var(--border);
          cursor: pointer;
          text-decoration: none;
          transition: border-color 0.2s, color 0.2s;
        }
        .btn-ghost:hover {
          border-color: var(--gold);
          color: var(--gold);
        }

        .section-eyebrow {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--gold);
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .section-eyebrow::after {
          content: '';
          display: block;
          width: 40px;
          height: 1px;
          background: var(--gold);
          opacity: 0.5;
        }

        /* ── Stats bar: stack vertically on mobile ── */
        .stats-bar {
          display: flex;
          gap: 0;
          margin-top: 80px;
          border-top: 1px solid var(--border);
          padding-top: 40px;
          max-width: 700px;
        }
        .stats-bar-item {
          flex: 1;
          padding-right: 32px;
          border-right: 1px solid var(--border);
          padding-left: 32px;
        }
        .stats-bar-item:first-child {
          padding-left: 0;
        }
        .stats-bar-item:last-child {
          border-right: none;
          padding-right: 0;
        }

        /* ── How it works steps: stack number above text on mobile ── */
        .step-card {
          display: grid;
          grid-template-columns: 120px 1fr;
          gap: 40px;
          background: var(--surface);
          border: 1px solid var(--border);
          padding: 48px;
          align-items: start;
        }

        @media (max-width: 900px) {
          .hero-title { font-size: 52px !important; }
          .feature-grid-inner { grid-template-columns: 1fr !important; }
          .problem-grid-inner { grid-template-columns: 1fr !important; }
          .stats-row { grid-template-columns: 1fr 1fr !important; }
          .reviews-grid-inner { grid-template-columns: 1fr !important; }
          .steps-inner { gap: 24px !important; }
          .footer-inner { flex-direction: column !important; gap: 32px !important; }
        }

        @media (max-width: 600px) {
          .hero-title { font-size: 36px !important; }
          .hero-italic { font-size: 42px !important; }
          .cta-row { flex-direction: column !important; }
          .stats-row { grid-template-columns: 1fr !important; }

          /* Fix 1: stats bar wraps to vertical on small screens */
          .stats-bar {
            flex-direction: column;
            gap: 24px;
            max-width: 100%;
          }
          .stats-bar-item {
            padding-left: 0 !important;
            padding-right: 0 !important;
            border-right: none !important;
            border-bottom: 1px solid var(--border);
            padding-bottom: 24px;
          }
          .stats-bar-item:last-child {
            border-bottom: none;
            padding-bottom: 0;
          }

          /* Fix 2: step cards stack number above content */
          .step-card {
            grid-template-columns: 1fr !important;
            gap: 8px !important;
            padding: 32px 24px !important;
          }
          .step-number {
            font-size: 40px !important;
          }
        }

        @keyframes floatGlow {
          0%   { transform: translate(0, 0) scale(1); opacity: 0.4; }
          50%  { transform: translate(40px, -60px) scale(1.2); opacity: 0.7; }
          100% { transform: translate(-30px, 40px) scale(1); opacity: 0.4; }
        }

        .bg-animated {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
          z-index: 0;
        }

        .bg-glow {
          position: absolute;
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(201,168,76,0.15) 0%, transparent 70%);
          filter: blur(80px);
          animation: floatGlow 12s ease-in-out infinite;
        }

        .bg-glow:nth-child(2) {
          top: 60%;
          left: 60%;
          animation-delay: 4s;
        }

        .bg-glow:nth-child(3) {
          top: 30%;
          left: 80%;
          animation-delay: 8s;
        }
      `}</style>

      <Header />

      {/* ─── HERO ─────────────────────────────────────── */}
      <section style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at 20% 20%, #1a1a16 0%, #0a0a08 60%)',
        display: 'block',
        position: 'relative',
        overflow: 'hidden',
        padding: '120px 60px 80px 80px',
      }}>

        {/* Animated background */}
        <div className="bg-animated">
          <div className="bg-glow" style={{ top: '10%', left: '10%' }} />
          <div className="bg-glow" />
          <div className="bg-glow" />
        </div>

        {/* Grid texture */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
          pointerEvents: 'none',
          zIndex: 0,
        }} />

        <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', position: 'relative', zIndex: 1 }}>

          <div className="animate-fade-up" style={{ marginBottom: '12px', paddingLeft: '8px' }}>
            <span style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: '10px',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'var(--gold)',
            }}>Refining the user journey</span>
          </div>

          <h1 className="animate-fade-up animate-fade-up-2 hero-title" style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '80px',
            fontWeight: 300,
            lineHeight: 1.05,
            color: 'var(--white)',
            marginBottom: '8px',
            letterSpacing: '-0.01em',
            paddingLeft: '8px',
          }}>
            Stop letting users
          </h1>
          <h1 className="animate-fade-up animate-fade-up-2 gold-shimmer hero-italic" style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '88px',
            fontWeight: 300,
            fontStyle: 'italic',
            lineHeight: 1.15,
            marginBottom: '40px',
            letterSpacing: '-0.01em',
            display: 'block',
            paddingBottom: '8px',
            paddingLeft: '8px',
            overflow: 'visible',
          }}>
            get lost in your UI
          </h1>

          <p className="animate-fade-up animate-fade-up-3" style={{
            fontSize: '15px',
            lineHeight: 1.7,
            color: 'var(--muted)',
            maxWidth: '480px',
            marginBottom: '48px',
            paddingLeft: '8px',
          }}>
            Enterprise-quality onboarding at startup-friendly prices. iClarus provides the architectural precision required for high-conversion product experiences.
          </p>

          {!loadingUser && !user && (
            <div className="animate-fade-up animate-fade-up-4 cta-row" style={{
              display: 'flex',
              flexDirection: 'row',
              gap: '16px',
              alignItems: 'center',
              justifyContent: 'flex-start',
              flexWrap: 'nowrap',
              paddingLeft: '8px',
            }}>
              <div style={{ flexShrink: 0 }}>
                <AuthButton />
              </div>
              <a href="#demo" className="btn-ghost" style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>View Interactive Demo</a>
            </div>
          )}

          {/* Fix 1: Stats bar now uses className for mobile override */}
          <div className="animate-fade-up animate-fade-up-5 stats-bar">
            {[
              { num: '80%', label: 'Less support tickets' },
              { num: '5 min', label: 'To first tooltip' },
              { num: 'Zero', label: 'Code changes needed' },
            ].map((s, i) => (
              <div key={i} className="stats-bar-item">
                <div style={{
                  fontFamily: 'Cormorant Garamond, serif',
                  fontSize: '36px',
                  fontWeight: 400,
                  color: 'var(--gold)',
                  lineHeight: 1,
                  marginBottom: '6px',
                }}>{s.num}</div>
                <div style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '10px',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--muted)',
                }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* ─── MASTERY / FEATURES INTRO ─────────────────── */}
      <section style={{
        padding: '100px 60px 60px',
        background: 'var(--black)',
        borderTop: '1px solid var(--border)',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '56px',
            fontWeight: 300,
            lineHeight: 1.1,
            color: 'var(--white)',
            maxWidth: '500px',
            marginBottom: '20px',
          }}>
            Mastery of the<br />User Interface
          </h2>
          <p style={{
            fontSize: '14px',
            color: 'var(--muted)',
            maxWidth: '460px',
            lineHeight: 1.7,
            marginBottom: '64px',
          }}>
            Our suite of precision tools empowers product teams to guide without friction. Every interaction is a curated milestone in the customer lifecycle.
          </p>

          {/* Feature grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gridTemplateRows: '1fr 1fr',
            gap: '2px',
          }} className="feature-grid-inner">

            <div className="card-hover" style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              padding: '48px 40px',
            }}>
              <div style={{ width: '32px', height: '32px', marginBottom: '32px', opacity: 0.6 }}>
                <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--gold)' }}>
                  <rect x="4" y="4" width="24" height="24" rx="2" />
                  <path d="M9 16h14M16 9v14" />
                </svg>
              </div>
              <h3 style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '28px',
                fontWeight: 400,
                color: 'var(--white)',
                marginBottom: '16px',
              }}>Point &amp; click editor</h3>
              <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: 1.7, maxWidth: '320px' }}>
                Build sophisticated onboarding flows without writing a single line of code. Manipulate elements with visual intuition and surgical precision directly on your live site.
              </p>
            </div>

            <div className="card-hover" style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              padding: '48px 40px',
            }}>
              <div style={{ width: '28px', height: '28px', marginBottom: '32px', opacity: 0.6 }}>
                <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--gold)' }}>
                  <path d="M16 4l4 8h8l-6.5 5 2.5 8L16 20l-8 5 2.5-8L4 12h8z" />
                </svg>
              </div>
              <h3 style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '28px',
                fontWeight: 400,
                color: 'var(--white)',
                marginBottom: '16px',
              }}>Onboarding tours</h3>
              <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: 1.7, maxWidth: '320px' }}>
                Guide your users through complex workflows with curated step-by-step journeys that ensure value discovery.
              </p>
            </div>

            <div className="card-hover" style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              padding: '48px 40px',
            }}>
              <div style={{ width: '28px', height: '28px', marginBottom: '32px', opacity: 0.6 }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--gold)' }}>
                  <path d="M3 8h18M3 12h18M3 16h12" />
                </svg>
              </div>
              <h3 style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '28px',
                fontWeight: 400,
                color: 'var(--white)',
                marginBottom: '16px',
              }}>Banners &amp; Announcements</h3>
              <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: 1.7, maxWidth: '320px' }}>
                Broadcast new features, maintenance windows, or urgent updates as site-wide banners. Fully customisable, dismissible, and live in seconds — no deployment needed.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px' }}>
              <div className="card-hover" style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                padding: '40px 28px',
              }}>
                <div style={{ width: '24px', height: '24px', marginBottom: '24px', opacity: 0.6 }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--gold)' }}>
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4M12 16h.01" />
                  </svg>
                </div>
                <h3 style={{
                  fontFamily: 'Cormorant Garamond, serif',
                  fontSize: '22px',
                  fontWeight: 400,
                  color: 'var(--white)',
                  marginBottom: '12px',
                }}>Smart Tooltips</h3>
                <p style={{ fontSize: '12px', color: 'var(--muted)', lineHeight: 1.7 }}>
                  Context-aware micro-copy that appears exactly when your users need it, reducing support tickets and churn.
                </p>
              </div>

              <div className="card-hover" style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                padding: '40px 28px',
              }}>
                <div style={{ width: '24px', height: '24px', marginBottom: '24px', opacity: 0.6 }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--gold)' }}>
                    <path d="M3 3v18h18" />
                    <path d="M18 9l-5 5-4-4-3 3" />
                  </svg>
                </div>
                <h3 style={{
                  fontFamily: 'Cormorant Garamond, serif',
                  fontSize: '22px',
                  fontWeight: 400,
                  color: 'var(--white)',
                  marginBottom: '12px',
                }}>Deep Analytics (Coming Soon)</h3>
                <p style={{ fontSize: '12px', color: 'var(--muted)', lineHeight: 1.7 }}>
                  Quantify the user experience. Track completion rates and identify friction points with our proprietary engine.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─── PROBLEM → SOLUTION ───────────────────────── */}
      <section style={{
        padding: '100px 60px',
        background: 'var(--surface)',
        borderTop: '1px solid var(--border)',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div className="problem-grid-inner" style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '2px',
          }}>
            <div style={{
              padding: '56px 48px',
              background: 'var(--black)',
              border: '1px solid var(--border)',
            }}>
              <div className="section-eyebrow" style={{ color: '#c0392b' }}>The Problem</div>
              <h2 style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '40px',
                fontWeight: 300,
                color: 'var(--white)',
                lineHeight: 1.15,
                marginBottom: '32px',
              }}>Users get stuck.<br />You send them docs.</h2>
              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {[
                  'Support tickets pile up asking "How do I...?"',
                  'Onboarding videos go unwatched',
                  'Users abandon features they don\'t understand',
                  'Documentation sits in another tab, unused',
                ].map((item, i) => (
                  <li key={i} style={{
                    fontSize: '14px',
                    color: 'var(--muted)',
                    lineHeight: 1.6,
                    paddingLeft: '20px',
                    borderLeft: '2px solid rgba(192,57,43,0.4)',
                  }}>{item}</li>
                ))}
              </ul>
            </div>

            <div style={{
              padding: '56px 48px',
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
            }}>
              <div className="section-eyebrow">The Solution</div>
              <h2 style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '40px',
                fontWeight: 300,
                color: 'var(--white)',
                lineHeight: 1.15,
                marginBottom: '32px',
              }}>Explain it right<br />where they need it.</h2>
              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {[
                  'Tooltips appear on hover, right in context',
                  'Update explanations without touching code',
                  'Works on any page, any element',
                  'Users learn by doing, not by reading docs',
                ].map((item, i) => (
                  <li key={i} style={{
                    fontSize: '14px',
                    color: 'var(--muted)',
                    lineHeight: 1.6,
                    paddingLeft: '20px',
                    borderLeft: '2px solid var(--gold)',
                  }}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─────────────────────────────── */}
      <section style={{
        padding: '100px 60px',
        background: 'var(--black)',
        borderTop: '1px solid var(--border)',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div className="section-eyebrow">Get started</div>
          <h2 style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '52px',
            fontWeight: 300,
            color: 'var(--white)',
            marginBottom: '64px',
            lineHeight: 1.1,
          }}>Three steps to<br />better onboarding</h2>

          <div className="steps-inner" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {[
              {
                n: '01',
                title: 'Add one line of code',
                desc: 'Copy-paste our script tag into your site. Takes 30 seconds. Works with any framework, any stack.',
                extra: (
                  <div style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '4px',
                    padding: '20px 24px',
                    marginTop: '24px',
                  }}>
                    <code style={{
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '12px',
                      color: 'var(--gold)',
                      wordBreak: 'break-all',
                    }}>
                      {`<script src="https://sdk-seven.vercel.app/sdk.js?id={YOUR_ID}"></script>`}
                    </code>
                  </div>
                ),
              },
              {
                n: '02',
                title: 'Click elements & add tooltips',
                desc: 'Use our Chrome extension to click any element and write helpful explanations or use our admin panel for advanced configuration.',
                extra: (
                  <div style={{
                    marginTop: '24px',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    border: '1px solid var(--border)',
                  }}>
                    <img src="/ssbotleft.png" alt="Extension demo" style={{ width: '100%', height: 'auto', display: 'block' }} />
                  </div>
                ),
              },
              {
                n: '03',
                title: 'Users see help instantly',
                desc: 'Tooltips appear automatically on your live site. Update them anytime without touching code or deploying.',
                extra: (
                  <div style={{
                    marginTop: '24px',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    border: '1px solid var(--border)',
                  }}>
                    <img src="/ssbotright.png" alt="Live tooltip" style={{ width: '100%', height: 'auto', display: 'block' }} />
                  </div>
                ),
              },
            ].map((step, i) => (
              /* Fix 2: step-card class lets CSS override to single column on mobile */
              <div key={i} className="card-hover step-card">
                <div className="step-number" style={{
                  fontFamily: 'Cormorant Garamond, serif',
                  fontSize: '64px',
                  fontWeight: 300,
                  color: 'var(--border)',
                  lineHeight: 1,
                  userSelect: 'none',
                }}>{step.n}</div>
                <div>
                  <h3 style={{
                    fontFamily: 'Cormorant Garamond, serif',
                    fontSize: '28px',
                    fontWeight: 400,
                    color: 'var(--white)',
                    marginBottom: '12px',
                  }}>{step.title}</h3>
                  <p style={{ fontSize: '14px', color: 'var(--muted)', lineHeight: 1.7 }}>{step.desc}</p>
                  {step.extra}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SOCIAL PROOF / INNER CIRCLE ──────────────── */}
      <section style={{
        padding: '100px 60px',
        background: 'var(--surface)',
        borderTop: '1px solid var(--border)',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <div style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: '10px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: 'var(--gold)',
              marginBottom: '16px',
            }}>Trusted by SaaS leaders</div>
            <h2 style={{
              fontFamily: 'Cormorant Garamond, serif',
              fontSize: '52px',
              fontWeight: 300,
              color: 'var(--white)',
              lineHeight: 1.1,
            }}>The Inner Circle</h2>
          </div>

          <div className="stats-row" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '2px',
            marginBottom: '64px',
          }}>
            {[
              { num: '15 min', label: 'Average setup time' },
              { num: 'Zero', label: 'Engineering resources needed' },
              { num: '4.7★', label: 'Average user rating' },
            ].map((s, i) => (
              <div key={i} style={{
                textAlign: 'center',
                padding: '40px 24px',
                background: 'var(--black)',
                border: '1px solid var(--border)',
              }}>
                <div style={{
                  fontFamily: 'Cormorant Garamond, serif',
                  fontSize: '48px',
                  fontWeight: 300,
                  color: 'var(--gold)',
                  marginBottom: '8px',
                }}>{s.num}</div>
                <div style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '10px',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--muted)',
                }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div className="reviews-grid-inner" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '2px',
          }}>
            {[
              { text: 'We added tooltips to our billing section last month. Support tickets for "how do I cancel" dropped from 15/week to like 2. Worth every penny.', name: 'Jamie M.', role: 'Strand' },
              { text: 'Setup was quick, maybe 20 min. Our dev didn\'t have to touch anything which is a win. Does the job perfectly.', name: 'Chris B.', role: 'FlowForge' },
              { text: 'Tried building docs, nobody read them. Users just figure things out now. It\'s a completely different experience.', name: 'Nina R.', role: 'Cove Systems' },
              { text: 'Using it for our internal dashboard. Way easier to onboard new hires now.', name: 'Derek K.', role: 'Mercato Labs' },
              { text: 'We needed something our PM could edit without calling engineering. She updates tooltips herself, no tickets. Game changer.', name: 'Tom W.', role: 'VeloxHQ' },
              { text: 'The Chrome extension is the killer feature. I literally point at an element, write a tooltip, done. Our old solution took hours.', name: 'Priya S.', role: 'PineStack' },
            ].map((r, i) => (
              <div key={i} className="card-hover" style={{
                padding: '36px 32px',
                background: 'var(--black)',
                border: '1px solid var(--border)',
              }}>
                <p style={{
                  fontSize: '14px',
                  lineHeight: 1.7,
                  color: 'var(--text)',
                  marginBottom: '24px',
                  fontStyle: 'italic',
                }}>"{r.text}"</p>
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
                  <div style={{
                    fontFamily: 'Instrument Sans, sans-serif',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--white)',
                    marginBottom: '2px',
                  }}>{r.name}</div>
                  <div style={{
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '10px',
                    letterSpacing: '0.1em',
                    color: 'var(--muted)',
                    textTransform: 'uppercase',
                  }}>{r.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FINAL CTA ────────────────────────────────── */}
      {!loadingUser && !user && (
        <section style={{
          padding: '120px 60px',
          background: 'var(--black)',
          borderTop: '1px solid var(--border)',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
            pointerEvents: 'none',
          }} />
          <div style={{ position: 'relative', zIndex: 1, maxWidth: '700px', margin: '0 auto' }}>
            <p style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: '10px',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'var(--gold)',
              marginBottom: '24px',
            }}>Ready for deployment?</p>
            <h2 style={{
              fontFamily: 'Cormorant Garamond, serif',
              fontSize: '60px',
              fontWeight: 300,
              color: 'var(--white)',
              lineHeight: 1.1,
              marginBottom: '20px',
            }}>
              Stop sending users<br />to documentation
            </h2>
            <p style={{
              fontSize: '15px',
              color: 'var(--muted)',
              lineHeight: 1.7,
              marginBottom: '48px',
            }}>
              Join the world's most sophisticated product teams. Orchestrate your onboarding with architectural precision.
            </p>
            <AuthButton />
            <p style={{
              marginTop: '20px',
              fontFamily: 'DM Mono, monospace',
              fontSize: '10px',
              letterSpacing: '0.1em',
              color: 'var(--muted)',
              textTransform: 'uppercase',
            }}>No credit card required · 5 minute setup · Works with any website</p>
          </div>
        </section>
      )}

      {/* ─── FOOTER ───────────────────────────────────── */}
      <footer style={{
        padding: '60px 60px 40px',
        background: 'var(--surface)',
        borderTop: '1px solid var(--border)',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div className="footer-inner" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '48px',
            gap: '40px',
          }}>
            <div>
              <div style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '24px',
                fontWeight: 400,
                color: 'var(--white)',
                marginBottom: '8px',
              }}>iClarus</div>
              <p style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '10px',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
                maxWidth: '220px',
                lineHeight: 1.8,
              }}>Cutting the invisible infrastructure of the world's most premium digital products.</p>
            </div>

            <div style={{ display: 'flex', gap: '80px', flexWrap: 'wrap' }}>
              {[
                { heading: 'Platform', links: ['Product Tools', 'Color Studio', 'Security'] },
                { heading: 'Company', links: ['Privacy', 'Terms', 'Press'] },
                { heading: 'Contact', links: ['hello@iclarus.global'] },
              ].map((col, i) => (
                <div key={i}>
                  <div style={{
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '9px',
                    letterSpacing: '0.18em',
                    textTransform: 'uppercase',
                    color: 'var(--gold)',
                    marginBottom: '20px',
                  }}>{col.heading}</div>
                  <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {col.links.map((link, j) => (
                      <li key={j}>
                        <a href="#" style={{
                          fontSize: '13px',
                          color: 'var(--muted)',
                          textDecoration: 'none',
                          transition: 'color 0.2s',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.color = 'var(--white)')}
                        onMouseLeave={e => (e.currentTarget.style.color = 'var(--muted)')}
                        >{link}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div style={{
            borderTop: '1px solid var(--border)',
            paddingTop: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <p style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: '10px',
              letterSpacing: '0.08em',
              color: 'var(--muted)',
            }}>© 2026 iClarus Studio. Architectural Precision in Software Design.</p>
          </div>
        </div>
      </footer>
    </>
  )
}