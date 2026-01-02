'use client'

import { useEffect, useState } from 'react'
import { createClient } from '../lib/supabase'
import { User } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import { colors } from '../styles/shared'

export default function Header() {
  const [user, setUser] = useState<User | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isDesktop, setIsDesktop] = useState(false)

  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    checkUser()
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  function handleResize() {
    setIsDesktop(window.innerWidth >= 768)
  }

  async function checkUser() {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
  }

  async function signOut() {
    await supabase.auth.signOut()
    setUser(null)
    setMobileMenuOpen(false)
    router.push('/')
  }

  return (
    <>
      <header style={styles.header}>
        <div style={styles.container}>
          <div style={styles.logo} onClick={() => router.push('/')}>
            <span style={styles.logoIcon}>⚡</span>
            <span style={styles.logoText}>iClarus.dev</span>
          </div>

          {/* DESKTOP */}
          {isDesktop && (
            <nav style={styles.desktopNav}>
              {user ? (
                <>
                  <button
                    onClick={() => router.push('/dashboard')}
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
                  onClick={() => router.push('/#login')}
                  style={styles.loginButton}
                >
                  Sign In
                </button>
              )}
            </nav>
          )}

          {/* MOBILE BURGER */}
          {!isDesktop && (
            <button
              style={styles.mobileMenuButton}
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Toggle menu"
            >
              <span style={styles.hamburgerLine} />
              <span style={styles.hamburgerLine} />
              <span style={styles.hamburgerLine} />
            </button>
          )}
        </div>
      </header>

      {/* MOBILE MENU */}
      {!isDesktop && mobileMenuOpen && (
        <div style={styles.mobileOverlay} onClick={() => setMobileMenuOpen(false)}>
          <div style={styles.mobileMenu} onClick={(e) => e.stopPropagation()}>
            {user ? (
              <>
                <div style={styles.mobileUserSection}>
                  <span style={styles.mobileUserEmail}>{user.email}</span>
                </div>

                <button
                  onClick={() => {
                    router.push('/dashboard')
                    setMobileMenuOpen(false)
                  }}
                  style={styles.mobileNavLink}
                >
                  Dashboard
                </button>

                <button onClick={signOut} style={styles.mobileSignOutButton}>
                  Sign Out
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  router.push('/#login')
                  setMobileMenuOpen(false)
                }}
                style={styles.mobileLoginButton}
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </>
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
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '16px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    cursor: 'pointer',
  },
  logoIcon: { fontSize: '32px' },
  logoText: {
    fontSize: '22px',
    fontWeight: 'bold' as const,
    color: colors.text,
  },

  desktopNav: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
  },
  navLink: {
    background: 'none',
    border: 'none',
    fontSize: '16px',
    cursor: 'pointer',
    color: colors.text,
  },
  userEmail: {
    fontSize: '14px',
    color: colors.textLight,
    maxWidth: '200px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  signOutButton: {
    padding: '8px 16px',
    borderRadius: '8px',
    border: `1px solid ${colors.border}`,
    background: 'transparent',
    cursor: 'pointer',
  },
  loginButton: {
    padding: '10px 24px',
    borderRadius: '10px',
    border: 'none',
    fontWeight: '600' as const,
    color: colors.white,
    background: `linear-gradient(135deg, ${colors.primary}, ${colors.primaryDark})`,
    cursor: 'pointer',
  },

  mobileMenuButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
  },
  hamburgerLine: {
    width: '24px',
    height: '3px',
    background: colors.text,
    margin: '5px 0',
    borderRadius: '2px',
  },

  mobileOverlay: {
    position: 'fixed' as const,
    inset: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'flex-end',
    zIndex: 2000,
  },
  mobileMenu: {
    width: '280px',
    height: '100vh',
    background: colors.white,
    padding: '24px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '24px',
  },
  mobileUserSection: {
    borderBottom: `1px solid ${colors.border}`,
    paddingBottom: '16px',
  },
  mobileUserEmail: {
    wordBreak: 'break-all' as const,
    color: colors.textLight,
  },
  mobileNavLink: {
    background: 'none',
    border: 'none',
    fontSize: '18px',
    textAlign: 'left' as const,
    cursor: 'pointer',
  },
  mobileSignOutButton: {
    marginTop: 'auto',
    padding: '14px',
    borderRadius: '12px',
    border: `2px solid ${colors.border}`,
    background: 'transparent',
  },
  mobileLoginButton: {
    padding: '16px',
    borderRadius: '12px',
    border: 'none',
    fontSize: '18px',
    fontWeight: '600' as const,
    color: colors.white,
    background: `linear-gradient(135deg, ${colors.primary}, ${colors.primaryDark})`,
  },
}
