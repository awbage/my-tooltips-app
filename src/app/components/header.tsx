'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '../lib/supabase'
import { User } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import { colors } from '../styles/shared'

export default function Header() {
  const [user, setUser] = useState<User | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const menuRef = useRef<HTMLDivElement | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    checkUser()
    handleResize()
    window.addEventListener('resize', handleResize)
    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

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
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  async function signOut() {
    await supabase.auth.signOut()
    setUser(null)
    setMenuOpen(false)
    router.push('/')
  }

  function NavContent() {
    return (
      <>
        {/* Contact Us, Privacy, Pricing, Blog доступны всем */}
        <button
          onClick={() => {
            router.push('/contact')
            setMenuOpen(false)
          }}
          style={styles.navLink}
        >
          Contact Us
        </button>
        <button
          onClick={() => {
            router.push('/privacy')
            setMenuOpen(false)
          }}
          style={styles.navLink}
        >
          Privacy
        </button>
        <button
          onClick={() => {
            router.push('/pricing')
            setMenuOpen(false)
          }}
          style={styles.navLink}
        >
          Pricing
        </button>
        <button
          onClick={() => {
            router.push('/blog')
            setMenuOpen(false)
          }}
          style={styles.navLink}
        >
          Blog
        </button>

        {user ? (
          <>
            <button
              onClick={() => {
                router.push('/dashboard')
                setMenuOpen(false)
              }}
              style={styles.navLink}
            >
              Dashboard
            </button>

            <span style={styles.userEmail}>{user.email}</span>
            <button onClick={signOut} style={styles.signOutButton}>
              Sign Out
            </button>
          </>
        ) : (
          <button
            onClick={async () => {
              await signInWithGoogle()
              setMenuOpen(false)
            }}
            style={styles.loginButton}
          >
            Sign In
          </button>
        )}
      </>
    )
  }

  return (
    <header style={styles.header}>
      <div style={styles.container}>
        <div style={styles.logo} onClick={() => router.push('/')}>
          <img src="/icon128.png" alt="iClarus" style={styles.logoIcon} />
          <span style={styles.logoText}>iClarus.dev</span>
        </div>

        {!isMobile && (
          <nav style={styles.nav}>
            <NavContent />
          </nav>
        )}

        {isMobile && (
          <div ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              style={styles.burger}
            >
              ☰
            </button>

            {menuOpen && (
              <div style={styles.mobileMenu}>
                <NavContent />
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}

const styles = {
  header: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderBottom: `1px solid ${colors.border}`,
    position: 'sticky' as const,
    top: 0,
    zIndex: 1000,
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '16px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative' as const,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer',
  },
  logoIcon: {
    width: '32px',
    height: '32px',
    display: 'block',
    objectFit: 'contain' as const,
  },
  logoText: {
    fontSize: '22px',
    fontWeight: 'bold',
    color: colors.text,
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  navLink: {
    background: 'none',
    border: 'none',
    color: colors.text,
    fontSize: '16px',
    cursor: 'pointer',
    fontWeight: '500',
  },
  userEmail: {
    fontSize: '14px',
    color: colors.textLight,
  },
  signOutButton: {
    padding: '8px 16px',
    fontSize: '14px',
    color: colors.textLight,
    background: 'transparent',
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    cursor: 'pointer',
  },
  loginButton: {
    padding: '10px 24px',
    fontSize: '16px',
    fontWeight: '600',
    color: colors.white,
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  burger: {
    fontSize: '26px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
  },
  mobileMenu: {
    position: 'absolute' as const,
    top: '100%',
    right: 0,
    background: colors.white,
    border: `1px solid ${colors.border}`,
    borderRadius: '12px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
    minWidth: '200px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
  },
}
