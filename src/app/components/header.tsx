'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '../lib/supabase'
import { User } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'

export default function Header() {
  const [user, setUser] = useState<User | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const menuRef = useRef<HTMLDivElement | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    checkUser()
    handleResize()
    window.addEventListener('resize', handleResize)
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('scroll', handleScroll)

    return () => {
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  function handleScroll() {
    setScrolled(window.scrollY > 20)
  }

  function handleResize() {
    setIsMobile(window.innerWidth <= 768)
  }

  function handleClickOutside(e: MouseEvent) {
    if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
      setMenuOpen(false)
    }
  }

  async function checkUser() {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
  }

  async function signInWithGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  async function signOut() {
    await supabase.auth.signOut()
    setUser(null)
    setMenuOpen(false)
    router.push('/')
  }

  // Desktop: horizontal nav with underline-hover links
  function DesktopNav() {
    return (
      <>
        <button onClick={() => router.push('/contact')} className="hdr-nav-link">Contact Us</button>
        <button onClick={() => router.push('/privacy')} className="hdr-nav-link">Privacy</button>
        <button onClick={() => router.push('/pricing')} className="hdr-nav-link">Pricing</button>
        <button onClick={() => router.push('/blog')} className="hdr-nav-link">Blog</button>
        {user ? (
          <>
            <button onClick={() => router.push('/dashboard')} className="hdr-nav-link">Dashboard</button>
            <span className="hdr-email">{user.email}</span>
            <button onClick={signOut} className="hdr-ghost-btn">Sign Out</button>
          </>
        ) : (
          <button onClick={signInWithGoogle} className="hdr-primary-btn">Sign In</button>
        )}
      </>
    )
  }

  // Mobile: vertical stacked list with full-width tap targets
  function MobileMenu() {
    return (
      <div style={{
        position: 'absolute',
        top: 'calc(100% + 12px)',
        right: 0,
        background: '#111110',
        border: '1px solid rgba(255,255,255,0.07)',
        padding: '8px 24px 20px',
        minWidth: '220px',
        boxShadow: '0 24px 48px rgba(0,0,0,0.5)',
        display: 'flex',
        flexDirection: 'column',
      }}>
        <button onClick={() => { router.push('/contact'); setMenuOpen(false) }} className="hdr-mobile-item">Contact Us</button>
        <button onClick={() => { router.push('/privacy'); setMenuOpen(false) }} className="hdr-mobile-item">Privacy</button>
        <button onClick={() => { router.push('/pricing'); setMenuOpen(false) }} className="hdr-mobile-item">Pricing</button>
        <button onClick={() => { router.push('/blog'); setMenuOpen(false) }} className="hdr-mobile-item">Blog</button>
        {user ? (
          <>
            <button onClick={() => { router.push('/dashboard'); setMenuOpen(false) }} className="hdr-mobile-item">Dashboard</button>
            <span className="hdr-email" style={{ padding: '12px 0 4px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              {user.email}
            </span>
            <button onClick={signOut} className="hdr-ghost-btn" style={{ marginTop: '16px', width: '100%' }}>
              Sign Out
            </button>
          </>
        ) : (
          <button
            onClick={async () => { await signInWithGoogle(); setMenuOpen(false) }}
            className="hdr-primary-btn"
            style={{ marginTop: '16px', width: '100%' }}
          >
            Sign In
          </button>
        )}
      </div>
    )
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400&family=DM+Mono:wght@400&family=Instrument+Sans:wght@400;500;600&display=swap');

        .hdr-nav-link {
          background: none;
          border: none;
          font-family: 'Instrument Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.04em;
          color: #6b6a62;
          cursor: pointer;
          padding: 6px 0;
          position: relative;
          transition: color 0.2s;
        }
        .hdr-nav-link::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0;
          width: 0; height: 1px;
          background: #c9a84c;
          transition: width 0.25s;
        }
        .hdr-nav-link:hover { color: #f5f4ef; }
        .hdr-nav-link:hover::after { width: 100%; }

        .hdr-email {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.08em;
          color: #6b6a62;
        }

        .hdr-ghost-btn {
          font-family: 'Instrument Sans', sans-serif;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #6b6a62;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.07);
          padding: 9px 18px;
          cursor: pointer;
          transition: border-color 0.2s, color 0.2s;
        }
        .hdr-ghost-btn:hover {
          border-color: #c9a84c;
          color: #c9a84c;
        }

        .hdr-primary-btn {
          font-family: 'Instrument Sans', sans-serif;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #0a0a08;
          background: #c9a84c;
          border: none;
          padding: 10px 22px;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s;
        }
        .hdr-primary-btn:hover {
          background: #e8c97a;
          transform: translateY(-1px);
        }

        .hdr-burger {
          background: none;
          border: 1px solid rgba(255,255,255,0.07);
          color: #6b6a62;
          font-size: 16px;
          line-height: 1;
          padding: 6px 10px;
          cursor: pointer;
          transition: border-color 0.2s, color 0.2s;
        }
        .hdr-burger:hover {
          border-color: #c9a84c;
          color: #c9a84c;
        }

        .hdr-mobile-item {
          background: none;
          border: none;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          font-family: 'Instrument Sans', sans-serif;
          font-size: 15px;
          font-weight: 400;
          color: #d4d2c8;
          cursor: pointer;
          padding: 13px 0;
          text-align: left;
          width: 100%;
          transition: color 0.2s;
          letter-spacing: 0.02em;
        }
        .hdr-mobile-item:hover { color: #c9a84c; }
      `}</style>

      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        background: scrolled ? 'rgba(10,10,8,0.97)' : 'rgba(10,10,8,0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        transition: 'background 0.3s',
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 60px',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
        }}>

          {/* Logo */}
          <div
            onClick={() => router.push('/')}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
          >
            <img src="/icon128.png" alt="iClarus" style={{ width: '22px', height: '22px', objectFit: 'contain', opacity: 0.9 }} />
            <span style={{
              fontFamily: 'Cormorant Garamond, serif',
              fontSize: '20px',
              fontWeight: 400,
              color: '#f5f4ef',
              letterSpacing: '0.02em',
            }}>iClarus.dev</span>
          </div>

          {/* Desktop nav */}
          {!isMobile && (
            <nav style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
              <DesktopNav />
            </nav>
          )}

          {/* Mobile burger + dropdown */}
          {isMobile && (
            <div ref={menuRef} style={{ position: 'relative' }}>
              <button
                className="hdr-burger"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                {menuOpen ? '✕' : '☰'}
              </button>

              {menuOpen && <MobileMenu />}
            </div>
          )}
        </div>
      </header>
    </>
  )
}